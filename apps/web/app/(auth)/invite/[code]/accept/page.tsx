import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AcceptOfferForm } from "@/components/onboarding/forms";
import { getOffer } from "@/lib/mock/onboarding";

export const metadata: Metadata = { title: "Accept offer" };

export default async function AcceptOfferPage({ params }: { params: Promise<{ code: string }> }) {
  const offer = getOffer((await params).code);
  if (!offer) notFound();
  return <AcceptOfferForm offer={offer} />;
}
