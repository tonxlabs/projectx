"use client";

import { ChevronDownIcon } from "lucide-react";
import { Accordion } from "radix-ui";

import { Reveal } from "@/components/motion/reveal";

import { SectionHeading } from "./section-heading";

const questions = [
  {
    q: "Who can join Byfolk?",
    a: "Brands that commission creator content, and creators of any size.",
  },
  {
    q: "Do creators need an account to see an offer?",
    a: "No. Invited creators confirm it’s them, then see the full offer before setting up a profile.",
  },
  {
    q: "How do creators get paid?",
    a: "Brands pay creators directly and report the payment in Byfolk. Creators confirm when it arrives.",
  },
  {
    q: "Who owns the content?",
    a: "The creator does. Approving a version gives the brand the usage rights agreed in the offer.",
  },
  {
    q: "Do I have to join the discovery roster?",
    a: "No. Your profile stays private until you choose to join, and you can leave any time.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[400px_1fr] lg:gap-[72px]">
        <SectionHeading
          eyebrow="06 / Good to know"
          title="A few common questions."
          description="What to know before you create an account."
        />
        <Reveal delay={0.1}>
          <Accordion.Root type="single" collapsible defaultValue="item-0" className="border-t">
            {questions.map((item, i) => (
              <Accordion.Item key={item.q} value={`item-${i}`} className="border-b">
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    {item.q}
                    <ChevronDownIcon
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180"
                      aria-hidden
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden text-sm leading-6 text-muted-foreground data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <p className="pb-5">{item.a}</p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Reveal>
      </div>
    </section>
  );
}
