import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WorkspaceWelcome } from "@/components/onboarding/workspace-welcome";

export const metadata: Metadata = { title: "Workspace" };

export function generateStaticParams() {
  return [{ accountType: "creator" }, { accountType: "brand" }];
}

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ accountType: string }>;
}) {
  const { accountType } = await params;
  if (accountType !== "creator" && accountType !== "brand") notFound();
  return <WorkspaceWelcome accountType={accountType} />;
}
