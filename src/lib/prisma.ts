import { createRequire } from "node:module";
import path from "node:path";
import { PrismaClient } from "@prisma/client/wasm";
import runtimeModelJson from "@/generated/prisma-runtime-model.json";
import { PrismaD1 } from "@prisma/adapter-d1";
import type { D1Database } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Prisma's generated runtime data model is read by Better Auth while modules
 * are initialized. Keep that metadata available without opening a database
 * connection, because the D1 binding only exists while a request is running.
 * The JSON is generated from the same schema as the client by
 * `scripts/prisma-runtime-model.mjs`, so it can be bundled for Workers where
 * `Prisma.dmmf` is unavailable.
 */
const runtimeDataModel = runtimeModelJson;

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function isWorkerRuntime(): boolean {
  return (
    typeof (globalThis as { WebSocketPair?: unknown }).WebSocketPair !==
      "undefined" ||
    (typeof navigator !== "undefined" &&
      navigator.userAgent === "Cloudflare-Workers")
  );
}

/**
 * The local SQLite adapter is only used outside Workers. Load it through a
 * computed require so the native better-sqlite3 binary is never bundled into
 * the Worker, where the D1 adapter is used instead.
 */
function createLocalClient(options: {
  log: ("warn" | "error")[];
}): PrismaClient {
  // Keep the native adapter out of the Webpack dependency graph. During
  // `next build` the server chunk still runs as CommonJS, so its real
  // `require` can load the package from node_modules; Vitest falls back to
  // createRequire because it evaluates this module as ESM.
  // eslint-disable-next-line no-eval
  const runtimeRequire = eval(
    "typeof require === 'function' ? require : null",
  ) as NodeRequire | null;
  const localRequire = runtimeRequire ?? createRequire(import.meta.url);
  const adapterPackage = "@prisma/adapter-better-sqlite3";
  const { PrismaBetterSQLite3 } = localRequire(adapterPackage) as {
    PrismaBetterSQLite3: new (config: { url: string }) => never;
  };
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required for local database access.");
  }
  // Prisma resolves a relative SQLite URL from the schema directory
  // (`prisma/`); better-sqlite3 resolves it from the process directory.
  const rawPath = url.startsWith("file:") ? url.slice("file:".length) : url;
  const sqlitePath =
    rawPath === ":memory:" || path.isAbsolute(rawPath)
      ? rawPath
      : path.join(process.cwd(), "prisma", rawPath);
  return new PrismaClient({
    ...options,
    adapter: new PrismaBetterSQLite3({ url: sqlitePath }),
  }) as PrismaClient;
}

function createClient(): { client: PrismaClient; remote: boolean } {
  const options = {
    log: (process.env.NODE_ENV === "development"
      ? ["warn", "error"]
      : ["error"]) as ("warn" | "error")[],
  };

  try {
    const { env } = getCloudflareContext();
    const binding = (env as { DB?: D1Database }).DB;
    if (binding) {
      return {
        client: new PrismaClient({
          ...options,
          adapter: new PrismaD1(binding),
        }) as unknown as PrismaClient,
        remote: true,
      };
    }
  } catch {
    // Local dev, tests, and `next build` do not have a Cloudflare context.
  }

  return { client: createLocalClient(options), remote: false };
}

/**
 * D1 does not support Prisma's interactive (callback) transactions. The app
 * and Better Auth both use them, so run callback work against the same client
 * in order rather than letting the D1 adapter throw. Array transactions still
 * use Prisma's batched `$transaction([...])` path.
 */
function withD1TransactionFallback(client: PrismaClient): PrismaClient {
  return new Proxy(client, {
    get(target, property, receiver) {
      if (property === "$transaction") {
        return (operation: unknown, options?: unknown) => {
          if (typeof operation === "function") {
            return (operation as (tx: PrismaClient) => unknown)(receiver);
          }
          return target.$transaction(operation as never, options as never);
        };
      }
      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

function getClient(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const { client, remote } = createClient();
  if (!remote && isWorkerRuntime()) {
    throw new Error(
      "The Cloudflare D1 binding is unavailable outside a Worker request.",
    );
  }
  const resolved = remote ? withD1TransactionFallback(client) : client;

  if (remote || !isWorkerRuntime()) {
    globalForPrisma.prisma = resolved;
  }
  return resolved;
}

/**
 * A lazy proxy keeps Prisma out of module evaluation. This matters on Workers:
 * Better Auth reads `_runtimeDataModel` at import time, before `env.DB` exists,
 * and would otherwise force a local Prisma engine into the Worker bundle.
 */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    if (property === "_runtimeDataModel") return runtimeDataModel;
    if (property === "then") return undefined;
    const client = getClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
