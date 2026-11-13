import "server-only";
import { prisma } from "@/lib/prisma";
import { ValidationError } from "@/server/errors";

/**
 * Best-effort per-account write throttle for low-risk, high-volume actions.
 *
 * The bucket lives in the same database as authentication rate limits so it is
 * shared across application instances. This is deliberately a simple
 * read/update path rather than a security boundary: authorization and record
 * validation remain the primary controls.
 */
export async function enforceRateLimit(
  key: string,
  options: { limit: number; windowSeconds: number },
): Promise<void> {
  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const row = await prisma.rateLimit.findUnique({ where: { key } });

  if (!row || now - row.lastRequest >= windowMs) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, lastRequest: now },
      update: { count: 1, lastRequest: now },
    });
    return;
  }

  if (row.count >= options.limit) {
    throw new ValidationError(
      "You are making changes too quickly. Wait a moment and try again.",
    );
  }

  await prisma.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 }, lastRequest: now },
  });
}

export async function enforceAccountWriteLimit(
  accountId: string,
  action: string,
  options: { limit: number; windowSeconds: number },
): Promise<void> {
  await enforceRateLimit(`write:${action}:${accountId}`, options);
}
