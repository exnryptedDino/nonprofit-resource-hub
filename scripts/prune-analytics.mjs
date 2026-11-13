#!/usr/bin/env node
/**
 * Delete first-party analytics beyond the documented retention period.
 *
 *   npm run analytics:prune
 *   ANALYTICS_RETENTION_DAYS=365 npm run analytics:prune
 *
 * Run this from a scheduled job in production. It never deletes account,
 * contact, newsletter, or content records.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const days = Number(process.env.ANALYTICS_RETENTION_DAYS ?? "365");

if (!Number.isInteger(days) || days < 30 || days > 3650) {
  console.error("ANALYTICS_RETENTION_DAYS must be an integer between 30 and 3650.");
  process.exit(1);
}

const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

try {
  const events = await prisma.analyticsEvent.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
  const visitors = await prisma.analyticsVisitor.deleteMany({
    where: { lastSeenAt: { lt: cutoff } },
  });
  console.log(
    `Analytics retention complete: deleted ${events.count} event(s) and ${visitors.count} visitor record(s) older than ${days} days.`,
  );
} catch (error) {
  console.error("Analytics retention failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
