"use client";

import { ArrowRightIcon, CheckIcon, InboxIcon, PackageIcon, PencilIcon } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { getOffer } from "@/lib/mock/onboarding";
import { useDraft } from "@/lib/mock/use-draft";

/** Where a creator lands after onboarding: their profile and offers. */
export function CreatorHome() {
  const draft = useDraft();
  const firstName = (draft.displayName || draft.fullName || "").split(" ")[0];
  const offer = draft.acceptedOffer ? getOffer(draft.acceptedOffer) : undefined;
  const hasProfile = Boolean(draft.languages || draft.formats);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.12em] uppercase">Creator workspace</p>
        <h1 className="text-4xl font-bold tracking-[-0.04em]">
          Welcome{firstName ? `, ${firstName}` : ""}.
        </h1>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <Reveal className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{offer ? "Your assignment" : "Offers"}</h2>
          {offer ? (
            <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    {offer.brand}
                  </p>
                  <p className="text-xl font-semibold">{offer.product}</p>
                </div>
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium">
                  Offer accepted
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-accent p-3.5 text-sm">
                <PackageIcon className="size-5 shrink-0 text-primary" aria-hidden />
                <p>
                  <span className="font-medium">Next:</span> {offer.brand} ships your product
                  sample. Your deadline starts when it arrives.
                </p>
              </div>
              <ul className="flex flex-col gap-2 text-sm">
                {offer.terms.map((term) => (
                  <li key={term.label} className="flex gap-2.5">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>
                      <span className="font-medium">{term.label}:</span> {term.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
              <span className="grid size-11 place-items-center rounded-xl bg-accent">
                <InboxIcon className="size-5 text-primary" aria-hidden />
              </span>
              <p className="font-semibold">No offers yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                When a brand sends you a private offer, you’ll see every term here before you
                decide.
              </p>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.08} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Your profile</h2>
          <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{draft.displayName || draft.fullName || "Your name"}</p>
              <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium">
                {draft.joinedRoster ? "In the roster" : "Private"}
              </span>
            </div>
            {hasProfile ? (
              <dl className="flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Languages</dt>
                  <dd>{draft.languages || "Not set"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Content formats</dt>
                  <dd>{draft.formats || "Not set"}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">
                Add your languages and formats so brands on the roster can find you, if you choose
                to join.
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {draft.joinedRoster
                ? "Brands can find you by language and content format. You can leave any time."
                : "Only you can see this. Joining the discovery roster is optional."}
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href={hasProfile ? "/onboarding/profile/preview" : "/onboarding/profile"}>
                {hasProfile ? <PencilIcon aria-hidden /> : null}
                {hasProfile ? "Review profile" : "Set up your profile"}
                {hasProfile ? null : <ArrowRightIcon aria-hidden />}
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
