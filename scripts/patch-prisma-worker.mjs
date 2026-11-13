import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const handlerPath = path.join(".open-next", "server-functions", "default", "handler.mjs");
const wasmSource = path.join("node_modules", ".prisma", "client", "query_compiler_bg.wasm");
const wasmTarget = path.join(".open-next", "server-functions", "default", "query_compiler_bg.wasm");

if (!existsSync(handlerPath)) {
  console.log("OpenNext handler not found; skipping Prisma wasm worker patch.");
  process.exit(0);
}

let source = readFileSync(handlerPath, "utf8");
const dynamicImport =
  /import\("([^"]*\.prisma[^"]*query_compiler_bg\.wasm)"\)\.then\(module2=>\(\{default:module2\.default\?\?module2\}\)\)/;

const match = source.match(dynamicImport);
if (!match) {
  if (source.includes("__PRISMA_QUERY_COMPILER_WASM__")) {
    console.log("Prisma worker wasm patch already applied.");
    process.exit(0);
  }
  throw new Error("Could not find the Prisma wasm import in the OpenNext handler.");
}

copyFileSync(wasmSource, wasmTarget);
source = source.replace(
  match[0],
  "Promise.resolve({ default: __PRISMA_QUERY_COMPILER_WASM__ })",
);
source = `import __PRISMA_QUERY_COMPILER_WASM__ from "./query_compiler_bg.wasm";\n${source}`;
writeFileSync(handlerPath, source);
console.log("Patched OpenNext handler to import the Prisma wasm module statically.");
