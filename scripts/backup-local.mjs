#!/usr/bin/env node
/**
 * Create a consistent local snapshot of the SQLite database and uploaded files.
 *
 * This is a development/small-installation safeguard, not a substitute for
 * encrypted off-host backups. Run it with the app idle when possible:
 *
 *   npm run backup:local
 *
 * Restore into a stopped application:
 *   1. Copy the snapshot database over the live database file.
 *   2. Copy the snapshot uploads/ directory over MEDIA_STORAGE_DIR.
 *   3. Start the app and run `npx prisma migrate status`.
 *
 * Never restore a snapshot over a running instance or while it is accepting
 * writes. Keep backups outside the public web root and protect them as
 * sensitive data because they contain account and organization records.
 */
import { cp, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

try {
  const rows = await prisma.$queryRawUnsafe("PRAGMA database_list");
  const databaseFile = rows.find((row) => row.name === "main")?.file;
  if (!databaseFile) {
    throw new Error("Could not resolve the SQLite database file.");
  }

  const destination = path.resolve("backups", timestamp());
  await mkdir(destination, { recursive: true });

  const databaseTarget = path.join(destination, path.basename(databaseFile));
  await prisma.$executeRawUnsafe(
    `VACUUM INTO '${databaseTarget.replace(/'/g, "''")}'`,
  );

  const uploadsSource = path.resolve(
    process.env.MEDIA_STORAGE_DIR ?? "./storage/uploads",
  );
  const uploadsTarget = path.join(destination, "uploads");
  try {
    await cp(uploadsSource, uploadsTarget, { recursive: true });
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  await writeFile(
    path.join(destination, "MANIFEST.json"),
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        database: path.basename(databaseTarget),
        uploads: "uploads/",
        note: "Local SQLite and upload snapshot. Contains sensitive account data; store off-host and encrypt it.",
      },
      null,
      2,
    ),
  );

  console.log(`Backup written to ${destination}`);
} catch (error) {
  console.error("Backup failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
