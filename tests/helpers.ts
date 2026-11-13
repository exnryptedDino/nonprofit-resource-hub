import { randomUUID } from "node:crypto";
import type { AdminRole, User } from "@prisma/client";
import type { ContentInput } from "@/lib/cms-schemas";
import { prisma } from "@/lib/prisma";
import type { Actor } from "@/server/authorization";

export async function resetDatabase(): Promise<void> {
  await prisma.analyticsEvent.deleteMany();
  await prisma.analyticsVisitor.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.contactSubmission.deleteMany();
  await prisma.rateLimit.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.emailMessage.deleteMany();
  await prisma.grantApplication.deleteMany();
  await prisma.grantSave.deleteMany();
  await prisma.grantEligibleState.deleteMany();
  await prisma.grantEligibleOrganization.deleteMany();
  await prisma.grantOpportunity.deleteMany();
  await prisma.communityReport.deleteMany();
  await prisma.communityReplyReaction.deleteMany();
  await prisma.communityDiscussionReaction.deleteMany();
  await prisma.communityDiscussionFollow.deleteMany();
  await prisma.communityCategoryFollow.deleteMany();
  await prisma.communityDiscussionSave.deleteMany();
  await prisma.communityReply.deleteMany();
  await prisma.communityDiscussion.deleteMany();
  await prisma.organizationPublicProfile.deleteMany();
  await prisma.accountReport.deleteMany();
  await prisma.complianceDeadline.deleteMany();
  await prisma.organizationResource.deleteMany();
  await prisma.task.deleteMany();
  await prisma.organizationInvitation.deleteMany();
  await prisma.organizationMember.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.contentBookmark.deleteMany();
  await prisma.learningProgress.deleteMany();
  await prisma.roadmapStep.deleteMany();
  await prisma.complianceReminder.deleteMany();
  await prisma.savedCalculator.deleteMany();
  await prisma.revision.deleteMany();
  await prisma.contentTag.deleteMany();
  await prisma.downloadFavorite.deleteMany();
  await prisma.downloadAsset.deleteMany();
  await prisma.documentCategory.deleteMany();
  await prisma.glossaryTerm.deleteMany();
  await prisma.courseCertificate.deleteMany();
  await prisma.courseQuizAttempt.deleteMany();
  await prisma.courseQuizOption.deleteMany();
  await prisma.courseQuizQuestion.deleteMany();
  await prisma.courseQuiz.deleteMany();
  await prisma.courseLessonProgress.deleteMany();
  await prisma.courseEnrollment.deleteMany();
  await prisma.courseLessonArticle.deleteMany();
  await prisma.courseLessonTemplate.deleteMany();
  await prisma.courseLessonResource.deleteMany();
  await prisma.courseModule.deleteMany();
  await prisma.course.deleteMany();
  await prisma.content.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.category.deleteMany();
  await prisma.tag.deleteMany();
}

export async function createTestUser(
  role: AdminRole,
  options?: { name?: string; status?: "ACTIVE" | "SUSPENDED" },
): Promise<Actor & { id: string }> {
  const id = randomUUID();
  const user: User = await prisma.user.create({
    data: {
      id,
      name: options?.name ?? `${role} User`,
      email: `${role.toLowerCase()}-${id}@example.test`,
      emailVerified: true,
      role,
      status: options?.status ?? "ACTIVE",
      accountType: "STAFF",
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

export async function createTestPublicUser(options?: {
  name?: string;
  email?: string;
  memberRole?:
    | "INDIVIDUAL"
    | "FOUNDER"
    | "ORG_ADMIN"
    | "ORG_STAFF"
    | "BOARD_MEMBER"
    | "VOLUNTEER";
  status?: "ACTIVE" | "SUSPENDED";
}): Promise<User> {
  const id = randomUUID();
  return prisma.user.create({
    data: {
      id,
      name: options?.name ?? "Public User",
      email: options?.email ?? `public-${id}@example.test`,
      emailVerified: true,
      accountType: "PUBLIC",
      memberRole: options?.memberRole ?? "INDIVIDUAL",
      status: options?.status ?? "ACTIVE",
    },
  });
}

export function contentInput(
  overrides: Partial<ContentInput> = {},
): ContentInput {
  return {
    type: "ARTICLE",
    title: "A practical guide to nonprofit budgeting",
    slug: "",
    summary:
      "A clear introduction to building, reviewing, and monitoring an annual budget.",
    body:
      "## Start with the mission\n\nA budget translates the mission into money. Build it with the people who will spend it, and review it monthly against actual results.",
    status: "DRAFT",
    categoryId: null,
    featuredImageId: null,
    seoTitle: "",
    seoDescription: "",
    stateCode: "",
    sources: "",
    scheduledFor: null,
    publishedAt: null,
    lastReviewedAt: null,
    tags: [],
    ...overrides,
  };
}
