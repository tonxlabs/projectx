import type { Metadata } from "next";

import { ResetEmailSent } from "@/components/onboarding/forms";

export const metadata: Metadata = { title: "Check your email" };

export default function Page() {
  return <ResetEmailSent />;
}
