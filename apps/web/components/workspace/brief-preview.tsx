"use client";

import { EyeIcon, PencilIcon } from "lucide-react";
import Link from "next/link";

import { DetailView } from "@/components/onboarding/detail-view";
import { Button } from "@/components/ui/button";
import { getBrief, type Brief } from "@/lib/mock/onboarding";
import { useDraft, useHydrated } from "@/lib/mock/use-draft";

const notSet = <span className="text-muted-foreground italic">Not set yet</span>;

function termsFor(brief: Brief, brand: string) {
  const deadline = brief.deadlineDays
    ? `First draft ${brief.deadlineDays} days after the sample arrives.`
    : "";
  const fee = brief.fee ? `${brief.currency} ${brief.fee}, paid directly by ${brand}.` : "";
  return [
    { label: "Deliverable", value: brief.deliverable || notSet },
    {
      label: "Deadline and revisions",
      value:
        [deadline, brief.revisions && `${brief.revisions} included.`].filter(Boolean).join(" ") ||
        notSet,
    },
    { label: "Fee", value: fee || notSet },
    { label: "Product sample", value: brief.sample || notSet },
    {
      label: "Usage rights",
      value: brief.usage ? `${brief.usage}. The creator keeps ownership.` : notSet,
    },
  ];
}

/** "Preview the creator's view while brand checks are pending" (user flow step 1). */
export function BriefPreview({ id }: { id: string }) {
  const hydrated = useHydrated();
  const draft = useDraft();
  const brief = getBrief(draft, id);
  const brand = draft.organization || "Your brand";

  if (!hydrated) return null;
  if (!brief) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-2xl font-bold">We couldn’t find that brief</h1>
        <Button asChild variant="outline" className="bg-background">
          <Link href="/workspace/brand">Back to workspace</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3.5 text-sm text-white">
        <p className="flex items-center gap-2">
          <EyeIcon className="size-4 text-brand" aria-hidden />
          Preview. This is what a creator sees when you send this brief as an offer.
        </p>
        <Button asChild size="sm" variant="secondary">
          <Link href={`/workspace/brand/briefs/${brief.id}`}>
            <PencilIcon aria-hidden />
            Edit brief
          </Link>
        </Button>
      </div>
      <DetailView
        eyebrow={`${brand} sent you an offer`}
        title={brief.title}
        description={brief.summary || "Your summary for creators will appear here."}
        image={{
          src: "/images/product-skincare.webp",
          alt: "Placeholder product photo",
        }}
        status={[brief.format, brief.language].filter(Boolean).join(" · ") || "Private offer"}
        rows={termsFor(brief, brand)}
        actions={
          <>
            <Button className="h-10 px-4" disabled>
              Continue to accept
            </Button>
            <Button variant="outline" className="h-10 px-4" disabled>
              Decline offer
            </Button>
            <p className="w-full text-xs text-muted-foreground">
              These buttons work for the creator, not in this preview.
            </p>
          </>
        }
      />
    </div>
  );
}
