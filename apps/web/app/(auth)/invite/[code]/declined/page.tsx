import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StatusScreen } from "@/components/onboarding/status-screen";
import { getOffer } from "@/lib/mock/onboarding";

export const metadata: Metadata = { title: "Offer declined" };

export default async function OfferDeclinedPage({ params }: { params: Promise<{ code: string }> }) {
  const offer = getOffer((await params).code);
  if (!offer) notFound();
  return (
    <StatusScreen
      eyebrow="Offer declined"
      title="Thanks for letting them know"
      description={`We’ve told ${offer.brand} you declined. You can still set up a private profile to get future offers.`}
      action={{ href: "/signup/creator", label: "Set up a profile" }}
    />
  );
}
