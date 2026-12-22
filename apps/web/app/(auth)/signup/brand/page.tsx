import type { Metadata } from "next";

import { SignupForm } from "@/components/onboarding/forms";

export const metadata: Metadata = { title: "Brand sign up" };

export default function BrandSignupPage() {
  return <SignupForm accountType="brand" />;
}
