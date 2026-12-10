import type { Metadata } from "next";

import { SignupForm } from "@/components/onboarding/forms";

export const metadata: Metadata = { title: "Creator sign up" };

export default function CreatorSignupPage() {
  return <SignupForm accountType="creator" />;
}
