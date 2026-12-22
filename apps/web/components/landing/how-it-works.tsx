"use client";

import { CheckIcon, FileTextIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { RevealGroup, RevealItem, easeOutExpo } from "@/components/motion/reveal";

import { SectionHeading } from "./section-heading";

function BriefMock() {
  return (
    <div className="rounded-xl border bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid size-9 place-items-center rounded-lg bg-accent">
          <FileTextIcon className="size-4 text-primary" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Everyday skincare</p>
          <p className="text-xs text-muted-foreground">Product brief · Fieldwork</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground">
          Find a creator
        </span>
        <span className="rounded-full border px-2.5 py-1 text-[11px] font-medium">
          Invite someone you know
        </span>
      </div>
    </div>
  );
}

const terms = ["$250 USD", "Due in 14 days", "1 revision", "12-month usage"];

function TermsMock() {
  return (
    <div className="rounded-xl border bg-card p-4 text-card-foreground shadow-sm">
      <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
        Offer terms
      </p>
      <motion.ul
        className="mt-3 flex flex-wrap gap-2"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.12, delayChildren: 0.3 }}
      >
        {terms.map((term) => (
          <motion.li
            key={term}
            variants={{
              hidden: { opacity: 0, scale: 0.8 },
              shown: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: easeOutExpo } },
            }}
            className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium"
          >
            {term}
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}

function PaidMock() {
  return (
    <div className="rounded-xl border bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Version 2 approved</p>
        <motion.span
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.5 }}
          className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          <CheckIcon className="size-3.5" aria-hidden />
        </motion.span>
      </div>
      <div className="mt-3 flex items-baseline justify-between border-t pt-3 text-xs">
        <span className="text-muted-foreground">License active · Amount owed</span>
        <span className="text-base font-semibold">$250</span>
      </div>
    </div>
  );
}

type Step = { number: string; title: string; body: string; mock: ReactNode };

const steps: Step[] = [
  {
    number: "01",
    title: "Brief and offer",
    body: "Save a product brief, then find a creator on the roster or invite someone you already know.",
    mock: <BriefMock />,
  },
  {
    number: "02",
    title: "Agree on the terms",
    body: "Creators see the fee, deadline, revisions and usage rights before they say yes.",
    mock: <TermsMock />,
  },
  {
    number: "03",
    title: "Review and pay",
    body: "Approve the final version to activate its license, then pay the creator directly.",
    mock: <PaidMock />,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-28">
      <SectionHeading
        eyebrow="01 / How it works"
        title="From brief to paid, in one place."
        description="Every step of a creator partnership lives in its product workspace, so nothing gets lost in DMs or email."
      />

      <RevealGroup className="relative mt-12 grid gap-5 md:grid-cols-3" stagger={0.12}>
        {/* A line that draws across the three steps as they appear. */}
        <motion.div
          aria-hidden
          className="absolute top-[42px] right-[16%] left-[16%] hidden h-px origin-left bg-border md:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: easeOutExpo, delay: 0.2 }}
        />
        {steps.map((step) => (
          <RevealItem
            key={step.number}
            className="relative flex flex-col gap-4 rounded-2xl bg-muted p-6 transition-transform duration-500 ease-out hover:-translate-y-1 lg:p-7"
          >
            <span className="w-fit rounded-full bg-background px-2.5 py-1.5 text-xs font-semibold tracking-[0.12em]">
              {step.number}
            </span>
            <h3 className="text-2xl font-semibold tracking-tight">{step.title}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{step.body}</p>
            <div className="mt-auto pt-2">{step.mock}</div>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
