import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { Prisma } = require("@prisma/client");

const models = Object.fromEntries(
  Prisma.dmmf.datamodel.models.map((model) => [model.name, model]),
);

const output = path.join("src", "generated", "prisma-runtime-model.json");
mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify({ models }));
console.log(`Wrote ${Object.keys(models).length} models to ${output}`);
