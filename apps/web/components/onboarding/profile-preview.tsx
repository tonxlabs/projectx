"use client";

import { Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { fakeRequest, saveDraft, type OnboardingDraft } from "@/lib/mock/onboarding";
import { useDraft } from "@/lib/mock/use-draft";

import { DetailView } from "./detail-view";

// Shown until the person's own answers load from the mock store.
const sample: Required<Pick<OnboardingDraft, "displayName" | "languages" | "formats">> = {
  displayName: "Maya Chen",
  languages: "English and Mandarin",
  formats: "Product demos, routines, and short-form tutorials.",
};

export function ProfilePreview() {
  const router = useRouter();
  const [pending, setPending] = useState<"join" | "skip" | null>(null);
  const draft = useDraft();

  async function finish(joinedRoster: boolean) {
    setPending(joinedRoster ? "join" : "skip");
    saveDraft({ joinedRoster });
    await fakeRequest();
    router.push("/workspace/creator");
  }

  return (
    <DetailView
      back={{ href: "/onboarding/profile", label: "Back to edit profile" }}
      eyebrow="Profile preview / What brands would see"
      title={draft.displayName || sample.displayName}
      description="This is how your profile appears to brands browsing the roster. It stays private unless you join."
      image={{
        src: "/images/creator-filming.webp",
        alt: "Placeholder profile photo of a creator filming a product demo",
      }}
      status="Private"
      rows={[
        { label: "Content formats", value: draft.formats || sample.formats },
        { label: "Languages", value: draft.languages || sample.languages },
        {
          label: "Join the discovery roster",
          value:
            "Optional. Brands can find you by language and content format. You can leave any time.",
        },
      ]}
      actions={
        <>
          <Button className="h-10 px-4" disabled={!!pending} onClick={() => finish(true)}>
            {pending === "join" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Join the roster
          </Button>
          <Button
            variant="outline"
            className="h-10 px-4"
            disabled={!!pending}
            onClick={() => finish(false)}
          >
            {pending === "skip" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Finish without joining
          </Button>
        </>
      }
    />
  );
}
