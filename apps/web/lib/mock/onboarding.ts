/**
 * Mock data and a tiny sessionStorage store for the onboarding screens.
 *
 * There is no backend yet. Every "submit" waits briefly and moves to the next
 * screen. Swap these helpers for API calls when the Go service grows the
 * matching endpoints.
 */

export type AccountType = "creator" | "brand";

export type Offer = {
  code: string;
  brand: string;
  product: string;
  summary: string;
  openUntil: string;
  invitedEmailMasked: string;
  image: { src: string; alt: string };
  terms: { label: string; value: string }[];
};

// The demo invite link is /invite/fieldwork-everyday.
export const offers: Record<string, Offer> = {
  "fieldwork-everyday": {
    code: "fieldwork-everyday",
    brand: "Fieldwork",
    product: "Everyday skincare",
    summary:
      "Fieldwork would like a short video showing where their skincare fits into your everyday routine.",
    openUntil: "Open until 20 Dec",
    invitedEmailMasked: "m•••@gmail.com",
    image: {
      src: "/images/product-skincare.webp",
      alt: "Green Fieldwork skincare bottles arranged on stone plinths",
    },
    terms: [
      {
        label: "Deliverable",
        value:
          "One 20–30 second vertical video showing the Everyday skincare serum in your routine.",
      },
      {
        label: "Deadline and revisions",
        value: "First draft 14 days after the sample arrives. 1 revision included.",
      },
      { label: "Fee", value: "$250 USD, paid directly by Fieldwork." },
      { label: "Product sample", value: "Fieldwork ships the serum to you. It’s yours to keep." },
      {
        label: "Usage rights",
        value: "Organic posts on Fieldwork’s social channels for 12 months. You keep ownership.",
      },
    ],
  },
};

export function getOffer(code: string): Offer | undefined {
  return offers[code];
}

export const countries = [
  "Australia",
  "Canada",
  "France",
  "Germany",
  "India",
  "Ireland",
  "Netherlands",
  "New Zealand",
  "Singapore",
  "Spain",
  "United Kingdom",
  "United States",
];

export type OnboardingDraft = {
  accountType?: AccountType;
  fullName?: string;
  email?: string;
  organization?: string;
  workspace?: string;
  displayName?: string;
  languages?: string;
  formats?: string;
  joinedRoster?: boolean;
};

const STORAGE_KEY = "byfolk:onboarding";
const EMPTY: OnboardingDraft = Object.freeze({});
const listeners = new Set<() => void>();

export function subscribeDraft(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const emptyDraft = EMPTY;
let cache: { raw: string | null; value: OnboardingDraft } = { raw: null, value: EMPTY };

export function readDraft(): OnboardingDraft {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  // Return the same object while storage is unchanged (useSyncExternalStore needs that).
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    value = raw ? (JSON.parse(raw) as OnboardingDraft) : EMPTY;
  } catch {
    // Ignore a corrupt draft and start over.
  }
  cache = { raw, value };
  return value;
}

function writeDraft(draft: OnboardingDraft) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  listeners.forEach((listener) => listener());
}

/** Merges answers into the current draft. */
export function saveDraft(patch: Partial<OnboardingDraft>) {
  writeDraft({ ...readDraft(), ...patch });
}

/** Starts a new sign up, dropping answers from any earlier one. */
export function startDraft(draft: OnboardingDraft) {
  writeDraft(draft);
}

/** Stands in for a network round trip so loading states can be seen. */
export function fakeRequest(ms = 600) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}
