import { ClipboardListIcon, CreditCardIcon, MessageCircleIcon } from "lucide-react";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";

import { SectionHeading } from "./section-heading";

const features = [
  {
    icon: ClipboardListIcon,
    tag: "01 / Agree",
    title: "Clear agreements",
    body: "Every accepted offer comes with a copy of the agreement and a deliverables checklist.",
  },
  {
    icon: MessageCircleIcon,
    tag: "02 / Review",
    title: "Focused feedback",
    body: "Request specific changes within the agreed revision allowance, not across scattered DMs.",
  },
  {
    icon: CreditCardIcon,
    tag: "03 / Pay",
    title: "License and payment",
    body: "Approving a version activates its license and records the amount owed.",
  },
];

export function WorkspaceFeatures() {
  return (
    <section className="bg-muted py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          eyebrow="05 / The campaign workspace"
          title="Everything after yes, in one place."
          description="The agreement, checklist, feedback and payment stay with the campaign."
        />
        <RevealGroup className="mt-10 grid gap-4 md:grid-cols-3" stagger={0.1}>
          {features.map(({ icon: Icon, tag, title, body }) => (
            <RevealItem
              key={title}
              className="group flex flex-col gap-3.5 rounded-[14px] border bg-card p-6 text-card-foreground transition-[translate,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-[14px] bg-accent transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-[11px] font-semibold tracking-[0.11em] text-muted-foreground uppercase">
                  {tag}
                </span>
              </div>
              <h3 className="text-[23px] font-bold">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
