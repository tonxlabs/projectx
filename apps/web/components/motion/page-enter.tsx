"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { easeOutExpo } from "./reveal";

/** Used by route templates: each new step slides gently into place. */
export function PageEnter({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: easeOutExpo }}
    >
      {children}
    </motion.div>
  );
}
