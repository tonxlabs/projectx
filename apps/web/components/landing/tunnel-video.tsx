"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

// The tunnel of creator clips is pre-rendered into one seamless looping video per
// theme and screen shape (see scripts/hero-tunnel). Playing one ordinary video is
// far smoother than animating 3D walls with many live clips in the browser.
const variants = [
  { name: "tunnel-phone-light", className: "block md:hidden dark:hidden" },
  { name: "tunnel-phone-dark", className: "hidden dark:block md:dark:hidden" },
  { name: "tunnel-desktop-light", className: "hidden md:block md:dark:hidden" },
  { name: "tunnel-desktop-dark", className: "hidden md:dark:block" },
] as const;

export function TunnelVideo({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Only the variant that is actually shown loads and plays.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const videos = Array.from(root.querySelectorAll("video"));
    let onScreen = true;

    const update = () => {
      for (const video of videos) {
        const shown = getComputedStyle(video).display !== "none";
        if (shown && onScreen && !reduceMotion) {
          video.muted = true;
          if (video.paused) video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      }
    };

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      update();
    });
    visibility.observe(root);
    const theme = new MutationObserver(update);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const wide = window.matchMedia("(min-width: 48rem)");
    wide.addEventListener("change", update);
    update();

    return () => {
      visibility.disconnect();
      theme.disconnect();
      wide.removeEventListener("change", update);
    };
  }, [reduceMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {variants.map((v) => (
        <video
          key={v.name}
          className={cn("absolute inset-0 size-full object-cover", v.className)}
          poster={`/videos/hero/${v.name}.webp`}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          tabIndex={-1}
        >
          <source src={`/videos/hero/${v.name}.mp4`} type="video/mp4" />
        </video>
      ))}
    </div>
  );
}
