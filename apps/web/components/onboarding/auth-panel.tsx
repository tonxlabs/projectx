"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { easeOutExpo } from "@/components/motion/reveal";

type PanelKey = "neutral" | "creator" | "brand" | "invite";

const panels: Record<
  PanelKey,
  { image: string; alt: string; eyebrow: string; title: string; body: string }
> = {
  neutral: {
    image: "/images/studio-team.webp",
    alt: "A creator and a brand manager reviewing printed campaign swatches",
    eyebrow: "The creator campaign workspace",
    title: "Good work grows with good partners.",
    body: "From brief to payment, in one place.",
  },
  creator: {
    image: "/images/creator-camera.webp",
    alt: "A creator taking a photo next to an unboxed product sample",
    eyebrow: "For creators",
    title: "Know the deal before you say yes.",
    body: "See every offer’s terms up front.",
  },
  invite: {
    image: "/images/offer-flatlay.webp",
    alt: "A camera, an orange notebook and a coffee on a sunlit table",
    eyebrow: "For creators",
    title: "Know the deal before you say yes.",
    body: "See every offer’s terms up front.",
  },
  brand: {
    image: "/images/brand-packing.webp",
    alt: "A brand owner packing orange product boxes in her studio",
    eyebrow: "For brands",
    title: "Find creators who get your brand.",
    body: "Brief, offer, review and pay in one workspace.",
  },
};

function panelFor(pathname: string): PanelKey {
  if (/^\/(signup|verify)\/creator/.test(pathname) || pathname.startsWith("/onboarding/profile")) {
    return "creator";
  }
  if (/^\/(signup|verify)\/brand/.test(pathname) || pathname.startsWith("/onboarding/")) {
    return "brand";
  }
  if (pathname.startsWith("/invite/")) {
    return pathname.endsWith("/accept") ? "creator" : "invite";
  }
  return "neutral";
}

/**
 * The ink side panel on sign up and log in screens. It lives in the route
 * group's layout, so it stays put between steps and only crossfades when the
 * audience changes (for example from "creator" to "brand").
 */
export function AuthPanel() {
  const key = panelFor(usePathname());
  const panel = panels[key];

  return (
    <aside className="sticky top-0 hidden h-svh flex-col gap-6 bg-ink p-[22px] text-white lg:flex">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[20px]">
        <AnimatePresence initial={false}>
          <motion.div
            key={panel.image}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: easeOutExpo }}
          >
            <Image
              src={panel.image}
              alt={panel.alt}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 0px"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="relative min-h-[170px] px-3 pb-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={key === "invite" ? "creator" : key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: easeOutExpo }}
          >
            <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">
              {panel.eyebrow}
            </p>
            <p className="mt-3 text-[40px] leading-[1.18] font-bold tracking-[-0.04em] text-balance xl:text-[44px]">
              {panel.title}
            </p>
            <p className="mt-3 text-[15px] text-white/90">{panel.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}
