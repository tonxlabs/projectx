import type { Metadata } from "next";

import { BriefForm } from "@/components/workspace/brief-form";

export const metadata: Metadata = { title: "Brief" };

export default async function BriefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BriefForm id={id} />;
}
