import type { Metadata } from "next";

import { BriefPreview } from "@/components/workspace/brief-preview";

export const metadata: Metadata = { title: "Preview creator view" };

export default async function BriefPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BriefPreview id={id} />;
}
