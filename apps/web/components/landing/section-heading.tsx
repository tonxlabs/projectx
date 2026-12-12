import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "default" | "inverse";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "default",
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <p
        className={cn(
          "text-xs font-semibold tracking-[0.12em] uppercase",
          tone === "inverse" && "text-brand",
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          "text-4xl leading-[1.15] font-bold tracking-[-0.05em] text-balance sm:text-5xl",
          tone === "inverse" && "text-white",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "max-w-xl text-base leading-relaxed text-muted-foreground",
            tone === "inverse" && "text-white/70",
          )}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
