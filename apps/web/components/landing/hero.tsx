"use client";

import { ArrowDownIcon, CheckIcon, FileTextIcon, WalletIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";

import { CreatorTunnel } from "@/components/landing/creator-tunnel";
import { easeOutExpo } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

const headline = ["Make", "good", "things"];

// The floating card walks through the life of one offer, so the hero
// shows what Byfolk does without a paragraph of copy.
const offerStages = [
  { icon: FileTextIcon, title: "Offer sent", detail: "Fieldwork → Maya Chen" },
  { icon: CheckIcon, title: "Offer accepted", detail: "Maya Chen × Fieldwork" },
  { icon: WalletIcon, title: "Payment confirmed", detail: "$250 received by Maya" },
];

function OfferStatusCard() {
  const [stage, setStage] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setStage((s) => (s + 1) % offerStages.length), 2800);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const current = offerStages[stage] ?? offerStages[0]!;
  const Icon = current.icon;

  return (
    <div
      className="flex min-w-64 items-center gap-3.5 rounded-xl bg-card px-4 py-3 text-card-foreground shadow-xl shadow-black/10"
      aria-live="polite"
    >
      <div className="relative grid size-11 place-items-center overflow-hidden rounded-[10px] bg-accent">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={current.title}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.45, ease: easeOutExpo }}
          >
            <Icon className="size-5 text-primary" aria-hidden />
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current.title}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.45, ease: easeOutExpo }}
          >
            <p className="text-[15px] leading-[19px] font-semibold">{current.title}</p>
            <p className="text-[13px] leading-4 text-muted-foreground">{current.detail}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="ml-auto flex gap-1 self-start pt-1" aria-hidden>
        {offerStages.map((s, i) => (
          <span
            key={s.title}
            className={`h-1 rounded-full transition-all duration-500 ${i === stage ? "w-4 bg-primary" : "w-1 bg-border"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-background lg:min-h-[calc(100svh-76px)]">
      <CreatorTunnel />

      <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-5 py-20 text-center md:px-8">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOutExpo }}
          className="rounded-full border border-border bg-background/80 px-3 py-2 text-xs font-semibold tracking-[0.12em] uppercase backdrop-blur"
        >
          The workspace for creator campaigns
        </motion.p>

        <h1 className="font-bold">
          <span className="block text-[44px] leading-[1.1] tracking-[-0.05em] sm:text-[58px] lg:text-[72px]">
            {headline.map((word, i) => (
              <Fragment key={word}>
                <span className="inline-block overflow-hidden pb-1 align-bottom">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.1 + i * 0.08 }}
                  >
                    {word}
                  </motion.span>
                </span>
                {i < headline.length - 1 ? " " : null}
              </Fragment>
            ))}
          </span>
          <span className="relative inline-block overflow-hidden pb-2 align-bottom">
            <motion.span
              className="inline-block text-[54px] leading-[1.2] tracking-[-0.03em] text-brand sm:text-[68px] lg:text-[82px]"
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.38 }}
            >
              together.
            </motion.span>
            <svg
              viewBox="0 0 300 16"
              className="absolute bottom-0 left-0 h-3 w-full text-brand"
              aria-hidden
              preserveAspectRatio="none"
            >
              <motion.path
                d="M3 11 C 70 3, 160 3, 297 9"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: easeOutExpo, delay: 0.9 }}
              />
            </svg>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOutExpo, delay: 0.5 }}
          className="max-w-[468px] text-lg leading-relaxed text-muted-foreground sm:text-xl"
        >
          Brief a creator, agree on clear terms, review the work and pay, all in one shared
          workspace.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOutExpo, delay: 0.6 }}
          className="flex flex-wrap justify-center gap-3"
        >
          <Button asChild className="h-12 px-5 shadow-lg shadow-primary/20">
            <Link href="/signup/creator">Join as a creator</Link>
          </Button>
          <Button asChild variant="outline" className="h-12 bg-background/80 px-5 backdrop-blur">
            <Link href="/signup/brand">Join as a brand</Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.75 }}
          className="mt-2"
        >
          <OfferStatusCard />
        </motion.div>

        <motion.a
          href="#whats-in-an-offer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.9 }}
          className="group inline-flex items-center gap-2 rounded-md px-1 py-2 text-sm font-medium"
        >
          See how an offer works
          <ArrowDownIcon className="size-4 transition-transform group-hover:translate-y-0.5" />
        </motion.a>
      </div>
    </section>
  );
}
