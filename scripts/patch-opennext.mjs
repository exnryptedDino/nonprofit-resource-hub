#!/usr/bin/env node
/**
 * OpenNext 1.20.12 refuses Next.js 15.5.29 because it is outside the current
 * support window. This project is pinned to Next 15.5.29 and has not been
 * upgraded to Next 16, so the Sites build needs the same escape hatch exposed
 * by `opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion`.
 *
 * This is a deployment-only workaround. Remove it when the app is upgraded to
 * a Next.js major supported by OpenNext.
 */
import { readFileSync, writeFileSync } from "node:fs";

const file = "node_modules/@opennextjs/cloudflare/dist/cli/build/build.js";
const before =
  "buildHelper.checkNextVersionSupport(options.nextVersion, allowUnsupportedNextVersions, `--dangerouslyUseUnsupportedNextVersion`);";
const after =
  "buildHelper.checkNextVersionSupport(options.nextVersion, true, `--dangerouslyUseUnsupportedNextVersion`);";

const source = readFileSync(file, "utf8");
if (source.includes(after)) {
  console.log("OpenNext unsupported-Next guard already patched.");
  process.exit(0);
}
if (!source.includes(before)) {
  console.error("OpenNext version check changed; update scripts/patch-opennext.mjs.");
  process.exit(1);
}
writeFileSync(file, source.replace(before, after));
console.log("Patched OpenNext unsupported-Next guard for Next 15.5.29.");
