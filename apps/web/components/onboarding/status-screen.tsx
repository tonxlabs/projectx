"use client";

import { CheckIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

import { FormIntro } from "./form-kit";

type StatusScreenProps = {
  eyebrow: string;
  title: string;
  description: ReactNode;
  action: { href: string; label: string };
  children?: ReactNode;
};

/** Confirmation screens (password updated, offer declined, offer accepted). */
export function StatusScreen({ eyebrow, title, description, action, children }: StatusScreenProps) {
  return (
    <>
      <FormIntro
        icon={
          <motion.span
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
            className="grid"
          >
            <CheckIcon aria-hidden />
          </motion.span>
        }
        eyebrow={eyebrow}
        title={title}
        description={description}
      />
      {children}
      <Button asChild className="h-11 w-full">
        <Link href={action.href}>{action.label}</Link>
      </Button>
    </>
  );
}
