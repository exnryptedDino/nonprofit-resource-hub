import "server-only";
import { prisma } from "@/lib/prisma";
import { requireCapability } from "@/server/authorization";
import type { Actor } from "@/server/authorization";
import { writeAudit } from "@/server/audit";
import { NotFoundError } from "@/server/errors";
import type { contactSubmissionSchema } from "@/lib/launch/schemas";
import type { z } from "zod";

export async function createContactSubmission(
  input: z.infer<typeof contactSubmissionSchema>,
) {
  return prisma.contactSubmission.create({
    data: {
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
    },
  });
}

export async function listContactSubmissions(actor: Actor) {
  await requireCapability(actor, "users.manage");
  return prisma.contactSubmission.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
  });
}

export async function markContactSubmissionHandled(actor: Actor, id: string) {
  await requireCapability(actor, "users.manage");
  const submission = await prisma.contactSubmission.findUnique({ where: { id } });
  if (!submission) throw new NotFoundError("Contact submission not found.");

  const updated = await prisma.contactSubmission.update({
    where: { id },
    data: { status: "HANDLED", handledAt: new Date() },
  });
  await writeAudit({
    actor,
    action: "contact.handle",
    entityType: "ContactSubmission",
    entityId: id,
    summary: `Marked contact inquiry from ${submission.email} as handled.`,
  });
  return updated;
}
