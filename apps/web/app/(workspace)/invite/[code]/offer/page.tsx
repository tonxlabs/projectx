import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailView } from "@/components/onboarding/detail-view";
import { Button } from "@/components/ui/button";
import { getOffer } from "@/lib/mock/onboarding";

export const metadata: Metadata = { title: "Your offer" };

export default async function OfferDetailsPage({ params }: { params: Promise<{ code: string }> }) {
  const offer = getOffer((await params).code);
  if (!offer) notFound();

  return (
    <DetailView
      eyebrow={`${offer.brand} sent you an offer`}
      title={offer.product}
      description={offer.summary}
      image={offer.image}
      status={offer.openUntil}
      rows={offer.terms}
      actions={
        <>
          <Button asChild className="h-10 px-4">
            <Link href={`/invite/${offer.code}/accept`}>Continue to accept</Link>
          </Button>
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href={`/invite/${offer.code}/declined`}>Decline offer</Link>
          </Button>
        </>
      }
    />
  );
}
