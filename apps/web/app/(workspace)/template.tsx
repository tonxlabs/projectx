import type { ReactNode } from "react";

import { PageEnter } from "@/components/motion/page-enter";

// A template (unlike a layout) remounts on every navigation, so each step animates in.
export default function Template({ children }: { children: ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
