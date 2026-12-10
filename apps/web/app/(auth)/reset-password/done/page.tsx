import type { Metadata } from "next";

import { StatusScreen } from "@/components/onboarding/status-screen";

export const metadata: Metadata = { title: "Password updated" };

export default function PasswordUpdatedPage() {
  return (
    <StatusScreen
      eyebrow="Account recovery / Complete"
      title="Password updated"
      description="You can now log in using your new password."
      action={{ href: "/login", label: "Return to log in" }}
    />
  );
}
