"use client";

import {
  CalendarClockIcon,
  CameraIcon,
  PackageIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  WalletIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";

import { Reveal, easeOutExpo } from "@/components/motion/reveal";

import { SectionHeading } from "./section-heading";

const offerTerms = [
  { icon: CameraIcon, label: "Deliverable", value: "One 30-second vertical video" },
  { icon: CalendarClockIcon, label: "Deadline", value: "14 days after the sample arrives" },
  { icon: WalletIcon, label: "Fee", value: "$350 USD, paid directly" },
  { icon: RefreshCwIcon, label: "Revisions", value: "1 included" },
  { icon: PackageIcon, label: "Sample", value: "Weekend pack, yours to keep" },
  { icon: ShieldCheckIcon, label: "Usage rights", value: "12 months, organic only" },
];

export function OfferSpotlight() {
  return (
    <section id="whats-in-an-offer" className="bg-ink py-20 text-white lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Reveal className="relative aspect-[610/404] overflow-hidden rounded-[14px]">
          <Image
            src="/images/outdoor-shoot.webp"
            alt="A creator photographing a coastal sunset beside an orange backpack"
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </Reveal>

        <div className="flex flex-col gap-6">
          <SectionHeading
            tone="inverse"
            eyebrow="04 / What’s in an offer"
            title="Every term, before anyone commits."
            description="A Byfolk offer spells out the work, the fee and the rights before a creator accepts."
          />

          <Reveal
            delay={0.1}
            className="rounded-[14px] bg-card p-6 text-card-foreground shadow-2xl shadow-black/30"
          >
            <p className="text-[11px] font-semibold tracking-[0.11em] uppercase">
              Sample offer&nbsp;&nbsp;/&nbsp;&nbsp;Northline
            </p>
            <p className="mt-3 text-[27px] leading-tight font-bold">A weekend outside</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Show how you pack for a two-day trip in one 30-second vertical video.
            </p>
            <motion.dl
              className="mt-5 grid gap-x-6 gap-y-4 border-t pt-5 sm:grid-cols-2"
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, margin: "0px 0px -60px 0px" }}
              transition={{ staggerChildren: 0.09, delayChildren: 0.35 }}
            >
              {offerTerms.map(({ icon: Icon, label, value }) => (
                <motion.div
                  key={label}
                  className="flex gap-3"
                  variants={{
                    hidden: { opacity: 0, x: -10 },
                    shown: { opacity: 1, x: 0, transition: { duration: 0.5, ease: easeOutExpo } },
                  }}
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-sm font-medium">{value}</dd>
                  </div>
                </motion.div>
              ))}
            </motion.dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
