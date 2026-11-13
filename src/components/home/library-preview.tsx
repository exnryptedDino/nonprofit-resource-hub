import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section-heading";
import { templates } from "@/content/library";

export function LibraryPreview() {
  return (
    <Section tone="light">
      <Container>
        <SectionHeading
          eyebrow="Resource library"
          title="Templates and worksheets for the work behind the mission"
          description="Bylaws outlines, budget workbooks, grant trackers, and HR templates — designed to be adapted, not copied blindly."
          action={{ href: "/resources", label: "Browse the library" }}
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {templates.slice(0, 3).map((template) => (
            <div
              key={template.name}
              className="flex flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-800 ring-1 ring-inset ring-navy-100">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="warning">In development</Badge>
              </div>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600">
                {template.category} · {template.format}
              </p>
              <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-navy-900">
                {template.name}
              </h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-600">
                {template.description}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink-600">
          Templates are being drafted and reviewed. Nothing on this page is downloadable yet — we
          publish a file only after it has been checked for accuracy and usability.
        </p>
      </Container>
    </Section>
  );
}
