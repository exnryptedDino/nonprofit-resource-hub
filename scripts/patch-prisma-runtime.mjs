import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const runtimePath = require.resolve("@prisma/client/runtime/wasm-compiler-edge.js");
const loaderPath = path.join(
  path.dirname(require.resolve("@prisma/client/package.json")),
  "..",
  "..",
  ".prisma",
  "client",
  "wasm-worker-loader.mjs",
);

if (!existsSync(loaderPath)) {
  console.log("Prisma generated loader not found; skipping patch.");
  process.exit(0);
}

const runtimeSource = readFileSync(runtimePath, "utf8");
const oldInstantiate =
  'let s={"./query_compiler_bg.js":i},a=new WebAssembly.Instance(o,s),f=a.exports.__wbindgen_start;return i.__wbg_set_wasm(a.exports),f(),i.QueryCompiler';
const newInstantiate =
  'let s={"./query_compiler_bg.js":i},a=o instanceof WebAssembly.Module?new WebAssembly.Instance(o,s):{exports:o},f=a.exports.__wbindgen_start;return i.__wbg_set_wasm(a.exports),f(),i.QueryCompiler';

if (runtimeSource.includes(oldInstantiate)) {
  writeFileSync(runtimePath, runtimeSource.replace(oldInstantiate, newInstantiate));
  console.log("Patched Prisma query compiler for pre-instantiated WebAssembly.");
} else if (!runtimeSource.includes("o instanceof WebAssembly.Module")) {
  throw new Error("Could not find the Prisma query compiler instantiation code.");
}

const loaderSource = `/* Patched for Webpack/OpenNext: normalize the pre-instantiated WebAssembly exports. */
export default import('./query_compiler_bg.wasm').then((module) => ({
  default: module.default ?? module,
}));
`;
writeFileSync(loaderPath, loaderSource);
console.log("Patched Prisma wasm loader.");
