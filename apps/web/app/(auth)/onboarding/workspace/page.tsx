import type { Metadata } from "next";

import { WorkspaceForm } from "@/components/onboarding/forms";

export const metadata: Metadata = { title: "Set up your product workspace" };

export default function Page() {
  return <WorkspaceForm />;
}
