import type { ReactNode } from "react";

import { WorkspaceNav } from "@/components/onboarding/workspace-nav";

/** Signed-in style layout: top bar plus a muted body (Figma: "Workspace navigation"). */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-muted">
      <WorkspaceNav />
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-9 md:px-10">{children}</main>
    </div>
  );
}
