import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CommunityDiscussionForm } from "@/components/community/discussion-form";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { can } from "@/lib/permissions";
import { COMMUNITY_CATEGORY_LABELS } from "@/lib/community/constants";
import { getCurrentAccount } from "@/server/auth";
import { createDiscussionAction } from "@/server/actions/community";

export const metadata: Metadata = {
  title: "Start a discussion",
  robots: { index: false, follow: false },
};

export default async function NewDiscussionPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const account = await getCurrentAccount();
  if (!account) redirect("/sign-in?next=/community/discussions/new");
  const params = await searchParams;
  const category =
    params.category && params.category in COMMUNITY_CATEGORY_LABELS
      ? params.category
      : "GENERAL";

  return (
    <>
      <PageHero
        eyebrow="Community"
        title="Start a discussion"
        description="Ask a specific question or share something useful. Your post is stored as plain text and displayed escaped; links belong in the resource field."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community", href: "/community" },
          { label: "Discussions", href: "/community/discussions" },
          { label: "New discussion" },
        ]}
      />
      <section className="py-10 sm:py-14">
        <Container className="max-w-3xl">
          <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
            <CommunityDiscussionForm
              action={createDiscussionAction}
              submitLabel="Post discussion"
              defaults={{
                title: "",
                body: "",
                category,
                resourceUrl: null,
              }}
              canAnnounce={can(account.role, "community.moderate")}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
