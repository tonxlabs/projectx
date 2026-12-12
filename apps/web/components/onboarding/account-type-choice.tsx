import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";

const choices = [
  {
    href: "/signup/creator",
    title: "I’m a creator",
    body: "Get offers from brands, agree on clear terms and get paid for your work.",
    cta: "Continue as a creator",
  },
  {
    href: "/signup/brand",
    title: "I’m a brand",
    body: "Brief creators, send offers, review content and pay, in one workspace.",
    cta: "Continue as a brand",
  },
];

export function AccountTypeChoice() {
  return (
    <RevealGroup className="flex flex-col gap-3" stagger={0.08} delay={0.15}>
      {choices.map((choice) => (
        <RevealItem key={choice.href}>
          <Link
            href={choice.href}
            className="group block rounded-xl border border-transparent bg-accent p-4 transition-[border-color,box-shadow,translate] duration-300 outline-none hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-black/5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <p className="text-[17px] font-medium">{choice.title}</p>
            <p className="mt-1.5 text-sm text-muted-foreground">{choice.body}</p>
            <span className="mt-3 flex h-10 items-center justify-center gap-2 rounded-md border bg-background text-sm font-medium transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
              {choice.cta}
              <ArrowRightIcon
                className="size-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                aria-hidden
              />
            </span>
          </Link>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
