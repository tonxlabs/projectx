import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VerifyEmail } from "@/components/onboarding/forms";

export const metadata: Metadata = { title: "Verify your email" };

export function generateStaticParams() {
  return [{ accountType: "creator" }, { accountType: "brand" }];
}

export default async function VerifyPage({ params }: { params: Promise<{ accountType: string }> }) {
  const { accountType } = await params;
  if (accountType !== "creator" && accountType !== "brand") notFound();
  return <VerifyEmail accountType={accountType} />;
}
