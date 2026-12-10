import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StatusScreen } from "@/components/onboarding/status-screen";
import { getOffer } from "@/lib/mock/onboarding";

export const metadata: Metadata = { title: "Offer accepted" };

export default async function OfferAcceptedPage({ params }: { params: Promise<{ code: string }> }) {
  const offer = getOffer((await params).code);
  if (!offer) notFound();

  const nextSteps = [
    "A copy of the agreement is on its way to your inbox.",
    `${offer.brand} ships your product sample.`,
    "Your first draft is due 14 days after it arrives.",
  ];

  return (
    <StatusScreen
      eyebrow={`Offer accepted / ${offer.brand}`}
      title="You’re all set"
      description={`${offer.product} is now in your workspace with a checklist of deliverables and deadlines.`}
      action={{ href: "/workspace/creator", label: "Go to your assignment" }}
    >
      <ol className="mb-5 flex flex-col gap-2.5 rounded-lg bg-accent p-4 text-sm">
        {nextSteps.map((step) => (
          <li key={step} className="flex gap-2.5">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {step}
          </li>
        ))}
      </ol>
    </StatusScreen>
  );
}
