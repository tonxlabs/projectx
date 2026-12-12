import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export function FinalCallToAction() {
  return (
    <section className="relative overflow-hidden bg-accent px-5 py-20 md:px-8 lg:py-24">
      {/* Soft brand glow behind the headline. */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-[520px] -translate-1/2 rounded-full bg-brand/10 blur-3xl"
      />
      <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
        <p className="text-xs font-semibold tracking-[0.12em] uppercase">Ready when you are</p>
        <h2 className="text-4xl leading-[1.15] font-bold tracking-[-0.05em] text-balance sm:text-[50px]">
          Find your next collaborator.
        </h2>
        <p className="text-base text-muted-foreground">Set up your account in a few minutes.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-12 px-5">
            <Link href="/signup">Get started</Link>
          </Button>
          <Button asChild variant="outline" className="h-12 px-5">
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-5 py-7 sm:flex-row sm:items-center sm:justify-between md:px-8">
        <Logo tone="reversed" />
        <p className="text-sm">Creator campaigns, from brief to payment.</p>
        <p className="text-[13px] font-medium">© Byfolk</p>
      </div>
    </footer>
  );
}
