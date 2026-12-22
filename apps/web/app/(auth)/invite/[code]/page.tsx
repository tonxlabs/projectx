import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ConfirmInviteForm } from "@/components/onboarding/forms";
import { getOffer } from "@/lib/mock/onboarding";

export const metadata: Metadata = { title: "Confirm it’s you" };

export default async function ConfirmInvitePage({ params }: { params: Promise<{ code: string }> }) {
  const offer = getOffer((await params).code);
  if (!offer) notFound();
  return <ConfirmInviteForm offer={offer} />;
}
