"use client";

import { CheckIcon } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { RevealGroup, RevealItem, revealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AudienceSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  cta: { href: string; label: string };
  image: { src: string; alt: string };
  imageSide: "left" | "right";
  className?: string;
};

export function AudienceSection({
  id,
  eyebrow,
  title,
  body,
  points,
  cta,
  image,
  imageSide,
  className,
}: AudienceSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // A gentle drift inside the frame as the section scrolls past.
  const imageY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section id={id} className={cn("py-12 lg:py-16", className)}>
      <div
        className={cn(
          "mx-auto grid max-w-7xl items-center gap-10 px-5 md:px-8 lg:grid-cols-2 lg:gap-[72px]",
        )}
      >
        <motion.div
          ref={ref}
          initial={{ opacity: 0, clipPath: "inset(8% 8% 8% 8% round 20px)" }}
          whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 20px)" }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "relative aspect-[3/2] overflow-hidden rounded-[20px]",
            imageSide === "right" && "lg:order-last",
          )}
        >
          <motion.div style={{ y: imageY }} className="absolute inset-x-0 -inset-y-[8%]">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </motion.div>
        </motion.div>

        <RevealGroup className="flex flex-col items-start gap-5" stagger={0.07}>
          <RevealItem>
            <p className="text-xs font-semibold tracking-[0.12em] uppercase">{eyebrow}</p>
          </RevealItem>
          <RevealItem>
            <h2 className="text-4xl leading-[1.2] font-bold tracking-[-0.05em] text-balance lg:text-[43px]">
              {title}
            </h2>
          </RevealItem>
          <RevealItem>
            <p className="max-w-[450px] text-base leading-relaxed text-muted-foreground">{body}</p>
          </RevealItem>
          <ul className="flex flex-col gap-3">
            {points.map((point) => (
              <motion.li
                key={point}
                variants={revealItem}
                className="flex items-center gap-3 text-[15px] font-medium"
              >
                <span className="grid size-5 place-items-center rounded-full bg-primary/10 text-primary">
                  <CheckIcon className="size-3" aria-hidden />
                </span>
                {point}
              </motion.li>
            ))}
          </ul>
          <RevealItem className="pt-1">
            <Button asChild className="h-12 px-5">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
