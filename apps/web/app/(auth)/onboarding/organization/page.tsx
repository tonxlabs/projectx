import type { Metadata } from "next";

import { OrganizationForm } from "@/components/onboarding/forms";

export const metadata: Metadata = { title: "Create your organization" };

export default function Page() {
  return <OrganizationForm />;
}
