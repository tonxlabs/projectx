import type { Metadata } from "next";

import { BriefForm } from "@/components/workspace/brief-form";

export const metadata: Metadata = { title: "Write a brief" };

export default function NewBriefPage() {
  return <BriefForm />;
}
