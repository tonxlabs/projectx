"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

// Short, muted creator clips from Mixkit (Mixkit Stock Video Free License).
// Sources are listed in public/videos/creators/SOURCES.md.
const clips = [
  "creator-34476",
  "creator-50422",
  "creator-42308",
  "creator-34478",
  "creator-42323",
  "creator-50406",
  "creator-42316",
  "creator-49647",
  "creator-34483",
] as const;

type Side = "left" | "right" | "top" | "bottom";

// Each wall is a strip of cells running away from the viewer, split into two lanes.
// The strip holds the same pattern twice so the forward drift loops seamlessly.
const CELLS = 4;
const LANES = 2;

// [lane, cell] positions that hold a clip. Empty cells only show the grid lines.
const filled: Record<Side, Array<[number, number]>> = {
  left: [
    [0, 0],
    [1, 1],
    [0, 2],
    [1, 3],
  ],
  right: [
    [1, 0],
    [0, 1],
    [1, 2],
    [0, 3],
  ],
  top: [
    [1, 0],
    [0, 2],
  ],
  bottom: [
    [0, 1],
    [1, 3],
  ],
};

const clipOffset: Record<Side, number> = { left: 0, right: 4, top: 8, bottom: 1 };

const wallClass: Record<Side, string> = {
  left: "left-0 top-0 h-full w-(--tunnel-depth) origin-left [transform:rotateY(90deg)] [mask-image:linear-gradient(to_right,#000_10%,transparent_92%)]",
  right:
    "right-0 top-0 h-full w-(--tunnel-depth) origin-right [transform:rotateY(-90deg)] [mask-image:linear-gradient(to_left,#000_10%,transparent_92%)]",
  top: "left-0 top-0 w-full h-(--tunnel-depth) origin-top [transform:rotateX(-90deg)] [mask-image:linear-gradient(to_bottom,#000_10%,transparent_92%)]",
  bottom:
    "left-0 bottom-0 w-full h-(--tunnel-depth) origin-bottom [transform:rotateX(90deg)] [mask-image:linear-gradient(to_top,#000_10%,transparent_92%)]",
};

const trackClass: Record<Side, string> = {
  left: "left-0 h-full w-[calc(var(--tunnel-depth)*2)] flex-row animate-tunnel-x-neg",
  right: "right-0 h-full w-[calc(var(--tunnel-depth)*2)] flex-row animate-tunnel-x-pos",
  top: "top-0 w-full h-[calc(var(--tunnel-depth)*2)] flex-col animate-tunnel-y-neg",
  bottom: "bottom-0 w-full h-[calc(var(--tunnel-depth)*2)] flex-col animate-tunnel-y-pos",
};

function Wall({ side }: { side: Side }) {
  const vertical = side === "top" || side === "bottom";
  const slots = new Map(filled[side].map(([lane, cell], i) => [`${lane}-${cell}`, i]));

  return (
    <div className={cn("absolute overflow-hidden", wallClass[side])}>
      <div className={cn("absolute flex", trackClass[side])}>
        {[0, 1].flatMap((copy) =>
          Array.from({ length: CELLS }, (_, cell) => (
            <div
              key={`${copy}-${cell}`}
              className={cn(
                "flex shrink-0",
                vertical
                  ? "h-(--tunnel-cell) w-full flex-row"
                  : "h-full w-(--tunnel-cell) flex-col",
              )}
            >
              {Array.from({ length: LANES }, (_, lane) => {
                const slot = slots.get(`${lane}-${cell}`);
                const clip =
                  slot === undefined ? undefined : clips[(clipOffset[side] + slot) % clips.length];
                return (
                  <div
                    key={lane}
                    className="relative flex-1 border border-border p-3 md:p-5 lg:p-6"
                  >
                    {clip && (
                      <video
                        className="size-full rounded-lg bg-muted object-cover shadow-lg shadow-black/10"
                        src={`/videos/creators/${clip}.mp4`}
                        poster={`/videos/creators/${clip}.webp`}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        disablePictureInPicture
                        tabIndex={-1}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )),
        )}
      </div>
    </div>
  );
}

/**
 * A 3D corridor of creator clips that slowly drifts towards the viewer.
 * Purely decorative: hidden from assistive tech, and frozen on posters
 * when the visitor prefers reduced motion.
 */
export function CreatorTunnel({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Only decode video while the hero is on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const videos = Array.from(root.querySelectorAll("video"));
    for (const video of videos) video.muted = true;
    if (reduceMotion) {
      for (const video of videos) video.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      for (const video of videos) {
        if (entry?.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden [--tunnel-cell:240px] [--tunnel-depth:960px] [perspective-origin:50%_50%] [perspective:380px] md:[--tunnel-cell:420px] md:[--tunnel-depth:1680px] md:[perspective:700px]",
        className,
      )}
    >
      <div className="absolute inset-0 transform-3d">
        <Wall side="left" />
        <Wall side="right" />
        <Wall side="top" />
        <Wall side="bottom" />
      </div>
      {/* Keeps the headline readable over the moving walls. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_center,var(--background)_0%,color-mix(in_oklab,var(--background)_85%,transparent)_55%,transparent_100%)] md:bg-[radial-gradient(ellipse_at_center,var(--background)_0%,color-mix(in_oklab,var(--background)_88%,transparent)_30%,transparent_64%)]" />
    </div>
  );
}
