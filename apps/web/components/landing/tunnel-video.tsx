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

const FRAME = 1 / 24;

type FrameVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
};

/**
 * Plays one variant without the stall browsers show when a `loop` video seeks back
 * to the start. Two copies of the video take turns: the idle copy waits, already
 * decoded, on its first frame and takes over the moment the playing copy ends.
 */
function startSeamlessLoop(a: FrameVideo, b: FrameVideo) {
  let active = a;
  let idle = b;
  let stopped = false;
  let swapTimer: number | undefined;
  let frameRequest: number | undefined;

  for (const video of [a, b]) {
    video.muted = true;
    video.loop = false;
    video.preload = "auto";
  }
  idle.style.opacity = "0";
  active.style.opacity = "1";

  const swap = () => {
    if (stopped) return;
    window.clearTimeout(swapTimer);
    swapTimer = undefined;
    idle.style.opacity = "1";
    active.style.opacity = "0";
    idle.play().catch(() => {});
    const done = active;
    [active, idle] = [idle, done];
    done.pause();
    done.currentTime = 0;
    watch();
  };

  // Swap on the last frame, so the hand-over lands where the next frame would be.
  const watch = () => {
    if (!active.requestVideoFrameCallback) return;
    const video = active;
    frameRequest = video.requestVideoFrameCallback((_, meta) => {
      if (stopped || video !== active) return;
      if (video.duration && meta.mediaTime >= video.duration - FRAME * 1.5) {
        swapTimer ??= window.setTimeout(swap, FRAME * 1000);
      } else {
        watch();
      }
    });
  };

  // Fallback for browsers without requestVideoFrameCallback, and a safety net.
  const onEnded = (event: Event) => {
    if (event.target === active) swap();
  };
  a.addEventListener("ended", onEnded);
  b.addEventListener("ended", onEnded);

  idle.load();
  active.play().catch(() => {});
  watch();

  return () => {
    stopped = true;
    window.clearTimeout(swapTimer);
    if (frameRequest !== undefined) a.cancelVideoFrameCallback?.(frameRequest);
    if (frameRequest !== undefined) b.cancelVideoFrameCallback?.(frameRequest);
    a.removeEventListener("ended", onEnded);
    b.removeEventListener("ended", onEnded);
    a.pause();
    b.pause();
  };
}

export function TunnelVideo({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Only the variant that is actually shown loads and plays.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const groups = Array.from(root.querySelectorAll<HTMLElement>("[data-variant]"));
    let onScreen = true;
    let current: { group: HTMLElement; stop: () => void } | undefined;

    const update = () => {
      const shown = groups.find((g) => getComputedStyle(g).display !== "none");
      const shouldPlay = shown && onScreen && !reduceMotion;
      if (current && (!shouldPlay || current.group !== shown)) {
        current.stop();
        current = undefined;
      }
      if (shouldPlay && !current) {
        const [a, b] = Array.from(shown.querySelectorAll("video"));
        if (a && b) current = { group: shown, stop: startSeamlessLoop(a, b) };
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
      current?.stop();
    };
  }, [reduceMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {variants.map((v) => (
        <div key={v.name} data-variant={v.name} className={cn("absolute inset-0", v.className)}>
          {[0, 1].map((copy) => (
            <video
              key={copy}
              className="absolute inset-0 size-full object-cover"
              style={{ opacity: copy === 0 ? 1 : 0 }}
              poster={copy === 0 ? `/videos/hero/${v.name}.webp` : undefined}
              muted
              playsInline
              preload="none"
              disablePictureInPicture
              tabIndex={-1}
            >
              <source src={`/videos/hero/${v.name}.mp4`} type="video/mp4" />
            </video>
          ))}
        </div>
      ))}
    </div>
  );
}
