import "server-only";
import { prisma } from "@/lib/prisma";
type AuditActor = { id: string; name: string; email: string };

type AuditInput = {
  actor?: AuditActor | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
};

export async function writeAudit(input: AuditInput): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorId: input.actor?.id ?? null,
      actorName: input.actor?.name ?? "System",
      actorEmail: input.actor?.email ?? "system",
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      summary: input.summary,
    },
  });
}
