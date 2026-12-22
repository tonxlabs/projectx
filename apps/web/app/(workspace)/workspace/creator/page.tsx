import type { Metadata } from "next";

import { CreatorHome } from "@/components/workspace/creator-home";

export const metadata: Metadata = { title: "Creator workspace" };

export default function CreatorWorkspacePage() {
  return <CreatorHome />;
}
