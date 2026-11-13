import { rmSync, readFileSync, writeFileSync } from "node:fs";

const buildDirectory = "freebuff-sites-build";
const manifestPath = `${buildDirectory}/manifest.json`;

rmSync(`${buildDirectory}/cache`, { recursive: true, force: true });

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.cache = [];
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

for (const entry of manifest.modules ?? []) {
  rmSync(`${buildDirectory}/${entry.path}.map`, { force: true });
}

console.log("Trimmed Sites build cache and source maps.");
