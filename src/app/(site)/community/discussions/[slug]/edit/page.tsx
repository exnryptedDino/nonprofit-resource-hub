import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CommunityDiscussionForm } from "@/components/community/discussion-form";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { can } from "@/lib/permissions";
import { getCurrentAccount } from "@/server/auth";
import { getDiscussionForViewer } from "@/server/community";
import { updateDiscussionAction } from "@/server/actions/community";

export const metadata: Metadata = {
  title: "Edit discussion",
  robots: { index: false, follow: false },
};

export default async function EditDiscussionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const account = await getCurrentAccount();
  if (!account) redirect(`/sign-in?next=/community/discussions/${slug}/edit`);

  let discussion;
  try {
    const data = await getDiscussionForViewer(slug, account.id);
    discussion = data.discussion;
  } catch {
    notFound();
  }
  if (discussion.author.id !== account.id) {
    redirect(`/community/discussions/${slug}`);
  }

  return (
    <>
      <PageHero
        eyebrow="Community"
        title="Edit your discussion"
        description="Editing updates the public post. Moderators can still see the moderation history, and a post that was removed cannot be edited back into view."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community", href: "/community" },
          { label: "Discussions", href: "/community/discussions" },
          { label: discussion.title, href: `/community/discussions/${slug}` },
          { label: "Edit" },
        ]}
      />
      <section className="py-10 sm:py-14">
        <Container className="max-w-3xl">
          <div className="rounded-xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
            <CommunityDiscussionForm
              action={updateDiscussionAction}
              submitLabel="Save changes"
              discussionId={discussion.id}
              defaults={{
                title: discussion.title,
                body: discussion.body,
                category: discussion.category,
                resourceUrl: discussion.resourceUrl,
              }}
              canAnnounce={can(account.role, "community.moderate")}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
