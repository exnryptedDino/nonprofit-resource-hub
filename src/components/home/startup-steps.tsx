import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section-heading";

const steps = [
  {
    title: "Mission, need, and structure",
    description:
      "Define the public benefit you will provide, confirm the need, and decide whether a new organization or a fiscal sponsor is the better path.",
  },
  {
    title: "Board and governing documents",
    description:
      "Recruit directors who accept fiduciary duties, then adopt bylaws, a conflict-of-interest policy, and records rules.",
  },
  {
    title: "State incorporation and EIN",
    description:
      "File articles of incorporation with your state, appoint a registered agent, and obtain an employer identification number from the IRS.",
  },
  {
    title: "Federal exemption and registration",
    description:
      "Apply for 501(c)(3) recognition, then confirm annual filing and state charitable registration obligations before fundraising.",
  },
];

export function StartupSteps() {
  return (
    <Section>
      <Container className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-800">
            Nonprofit startup
          </p>
          <h2 className="mt-2.5 text-balance text-2xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-3xl">
            Formation is a sequence, not a single filing
          </h2>
          <p className="mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-600 sm:text-base">
            Most delays and cleanup costs come from doing these steps out of order. Work through
            them deliberately, keep a record of each decision, and confirm state-specific
            requirements with your state and qualified counsel.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-600">
            This is general guidance, not legal or tax advice.
          </p>
          <div className="mt-7">
            <Button href="/resources/starting-a-nonprofit" variant="secondary">
              Read the formation guide
            </Button>
          </div>
        </div>

        <ol className="relative space-y-7 border-l border-ink-200 pl-6 sm:pl-8">
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="absolute -left-[38px] top-0 flex h-7 w-7 items-center justify-center rounded-full border border-ink-200 bg-white text-[11px] font-bold text-navy-900 sm:-left-[46px]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[15px] font-semibold text-navy-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
