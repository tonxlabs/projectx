import type { Metadata } from "next";

import { ProfilePreview } from "@/components/onboarding/profile-preview";

export const metadata: Metadata = { title: "Preview your profile" };

export default function ProfilePreviewPage() {
  return <ProfilePreview />;
}
