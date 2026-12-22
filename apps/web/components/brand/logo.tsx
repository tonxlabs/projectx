import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

type LogoProps = {
  /** "auto" follows the theme; "reversed" is for ink backgrounds in both themes. */
  tone?: "auto" | "reversed";
  className?: string;
  href?: string;
  priority?: boolean;
};

// The SVGs are 346 x 120, so width follows height at roughly 2.88:1.
export function Logo({ tone = "auto", className, href = "/", priority }: LogoProps) {
  const size = { width: 98, height: 34 };

  return (
    <Link
      href={href}
      aria-label="Byfolk home"
      className={cn(
        "inline-flex shrink-0 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      {tone === "reversed" ? (
        <Image src="/brand/byfolk-logo-reversed.svg" alt="Byfolk" priority={priority} {...size} />
      ) : (
        <>
          <Image
            src="/brand/byfolk-logo.svg"
            alt="Byfolk"
            priority={priority}
            className="dark:hidden"
            {...size}
          />
          <Image
            src="/brand/byfolk-logo-reversed.svg"
            alt="Byfolk"
            priority={priority}
            className="hidden dark:block"
            {...size}
          />
        </>
      )}
    </Link>
  );
}
