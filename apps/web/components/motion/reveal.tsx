"use client";

import { motion, type HTMLMotionProps } from "motion/react";

// One easing curve for the whole site, so every entrance feels related.
export const easeOutExpo = [0.22, 1, 0.36, 1] as const;

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Distance in px the element rises from. */
  y?: number;
};

/** Fades and lifts its children in the first time they scroll into view. */
export function Reveal({ delay = 0, y = 24, children, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.7, ease: easeOutExpo, delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Parent for a list whose children (RevealItem) appear one after another. */
export function RevealGroup({
  stagger = 0.08,
  delay = 0,
  children,
  ...props
}: HTMLMotionProps<"div"> & { stagger?: number; delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export const revealItem = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOutExpo } },
};

export function RevealItem({ children, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={revealItem} {...props}>
      {children}
    </motion.div>
  );
}
