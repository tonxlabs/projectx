import { ArrowLeftIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

type DetailViewProps = {
  back?: { href: string; label: string };
  eyebrow: string;
  title: string;
  description: string;
  image: { src: string; alt: string };
  status: string;
  rows: { label: string; value: ReactNode }[];
  actions: ReactNode;
};

/**
 * Image card plus an information card, used for the invited creator's offer
 * and the independent creator's profile preview (Figma: "Partnership details").
 */
export function DetailView({
  back,
  eyebrow,
  title,
  description,
  image,
  status,
  rows,
  actions,
}: DetailViewProps) {
  return (
    <div className="flex flex-col gap-6">
      {back ? (
        <Button asChild variant="outline" className="h-10 w-fit bg-background">
          <Link href={back.href}>
            <ArrowLeftIcon aria-hidden />
            {back.label}
          </Link>
        </Button>
      ) : null}

      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.12em] uppercase">{eyebrow}</p>
        <h1 className="text-4xl leading-tight font-bold tracking-[-0.04em] sm:text-[44px]">
          {title}
        </h1>
        <p className="max-w-3xl text-[15px] leading-6 text-foreground/80">{description}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <div className="relative aspect-[466/284] overflow-hidden rounded-xl">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 466px, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <RevealGroup
          className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground"
          stagger={0.06}
          delay={0.15}
        >
          <RevealItem>
            <span className="rounded-full bg-accent px-2.5 py-1.5 text-xs font-medium">
              {status}
            </span>
          </RevealItem>
          <dl className="flex flex-col gap-4">
            {rows.map((row) => (
              <RevealItem key={row.label} className="flex flex-col gap-1.5">
                <dt className="text-[15px] font-semibold">{row.label}</dt>
                <dd className="text-sm leading-5">{row.value}</dd>
              </RevealItem>
            ))}
          </dl>
          <RevealItem className="flex flex-wrap gap-3 pt-1">{actions}</RevealItem>
        </RevealGroup>
      </div>
    </div>
  );
}
