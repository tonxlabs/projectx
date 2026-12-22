"use client";

import { useSyncExternalStore } from "react";

import { emptyDraft, readDraft, subscribeDraft, type OnboardingDraft } from "./onboarding";

/** The onboarding draft as React state. Empty during server render and hydration. */
export function useDraft(): OnboardingDraft {
  return useSyncExternalStore(subscribeDraft, readDraft, () => emptyDraft);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true once the browser store can be read. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
