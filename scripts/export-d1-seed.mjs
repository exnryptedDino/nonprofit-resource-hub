#!/usr/bin/env node
/**
 * Exports the local SQLite database and the public phase-4 documents into the
 * payload used by the one-time Sites bootstrap endpoint.
 *
 * This is intentionally a local migration tool, not an application runtime
 * dependency. It reads only the tables needed by the public site and excludes
 * sessions, rate-limit buckets, outbox bodies, and analytics identifiers.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath = process.argv[2] ?? "prisma/dev.db";
const mediaRoot = path.resolve(process.env.MEDIA_STORAGE_DIR ?? "./storage/uploads");
const outPath = "src/generated/bootstrap-data.json";
const schemaPath = "prisma/d1-schema.sql";

const db = new DatabaseSync(dbPath, { readOnly: true });
const excluded = new Set([
  "_prisma_migrations",
  "session",
  "rateLimit",
  "EmailMessage",
  "AnalyticsVisitor",
  "AnalyticsEvent",
  "sqlite_sequence",
]);

const tableNames = db
  .prepare(
    "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' order by rowid",
  )
  .all()
  .map((row) => row.name)
  .filter((name) => !excluded.has(name));

const dependencies = new Map();
for (const table of tableNames) {
  const parents = db
    .prepare(`pragma foreign_key_list("${table.replaceAll('"', '""')}")`)
    .all()
    .map((row) => row.table)
    .filter((parent) => tableNames.includes(parent) && parent !== table);
  dependencies.set(table, new Set(parents));
}

// Stable topological order. Tables in a dependency cycle are appended after
// their parents; the current schema has no cycle, but the fallback keeps the
// exporter useful if one is added later.
const ordered = [];
const remaining = new Set(tableNames);
while (remaining.size > 0) {
  let progressed = false;
  for (const table of tableNames) {
    if (!remaining.has(table)) continue;
    const parents = [...dependencies.get(table)].filter((parent) => remaining.has(parent));
    if (parents.length === 0) {
      ordered.push(table);
      remaining.delete(table);
      progressed = true;
    }
  }
  if (!progressed) {
    ordered.push(...remaining);
    break;
  }
}

const tables = ordered.map((name) => {
  const escaped = name.replaceAll('"', '""');
  const columns = db
    .prepare(`pragma table_info("${escaped}")`)
    .all()
    .map((column) => column.name);
  const rows = db
    .prepare(`select * from "${escaped}"`)
    .all()
    .map((row) => columns.map((column) => normalize(row[column])));
  return { name, columns, rows };
});

function normalize(value) {
  if (typeof value === "bigint") return Number(value);
  if (value instanceof Uint8Array) return Buffer.from(value).toString("base64");
  return value;
}

const media = db
  .prepare('select "storageKey", "filename", "mimeType" from "MediaAsset" order by "createdAt"')
  .all()
  .flatMap((row) => {
    const filePath = path.resolve(mediaRoot, row.storageKey);
    if (!filePath.startsWith(`${mediaRoot}${path.sep}`) || !existsSync(filePath)) return [];
    return [
      {
        storageKey: row.storageKey,
        filename: row.filename,
        mimeType: row.mimeType,
        base64: readFileSync(filePath).toString("base64"),
      },
    ];
  });

// D1's exec() treats each line as a separate statement. Flatten the generated
// multi-line DDL into one statement per line before exporting it.
const schemaSql = readFileSync(schemaPath, "utf8")
  .split("\n")
  .filter((line) => !line.trimStart().startsWith("--"))
  .join("\n")
  .split(/;\s*\n/)
  .map((statement) => statement.replace(/\s*\n\s*/g, " ").trim())
  .filter(Boolean)
  .map((statement) => `${statement};`)
  .join("\n");
mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(
  outPath,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      tables,
      media,
      schemaSql,
    },
    null,
    0,
  ),
);

const rowCount = tables.reduce((sum, table) => sum + table.rows.length, 0);
console.log(`Exported ${rowCount} rows across ${tables.length} tables and ${media.length} media files.`);
