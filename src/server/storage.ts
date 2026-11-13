import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type R2Object = {
  arrayBuffer(): Promise<ArrayBuffer>;
};

type R2Bucket = {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>;
  get(key: string): Promise<R2Object | null>;
  delete(key: string): Promise<void>;
};

const storageRoot = path.resolve(
  process.env.MEDIA_STORAGE_DIR ?? "./storage/uploads",
);

function getBucket(): R2Bucket | null {
  try {
    const { env } = getCloudflareContext();
    return ((env as { FILES?: R2Bucket }).FILES ?? null);
  } catch {
    return null;
  }
}

function localPath(storageKey: string): string {
  const resolved = path.resolve(storageRoot, storageKey);
  if (!resolved.startsWith(`${storageRoot}${path.sep}`)) {
    throw new Error("Invalid media path.");
  }
  return resolved;
}

export function isRemoteStorage(): boolean {
  return getBucket() !== null;
}

export async function putStoredFile(
  storageKey: string,
  data: Buffer,
  contentType: string,
): Promise<void> {
  const bucket = getBucket();
  if (bucket) {
    await bucket.put(storageKey, data, {
      httpMetadata: { contentType },
    });
    return;
  }
  await mkdir(storageRoot, { recursive: true });
  await writeFile(localPath(storageKey), data, { flag: "wx" });
}

export async function readStoredFile(storageKey: string): Promise<Buffer | null> {
  const bucket = getBucket();
  if (bucket) {
    const object = await bucket.get(storageKey);
    return object ? Buffer.from(await object.arrayBuffer()) : null;
  }
  return readFile(localPath(storageKey)).catch(() => null);
}

export async function deleteStoredFile(storageKey: string): Promise<void> {
  const bucket = getBucket();
  if (bucket) {
    await bucket.delete(storageKey);
    return;
  }
  await unlink(localPath(storageKey)).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
}
