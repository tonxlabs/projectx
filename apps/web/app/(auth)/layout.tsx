import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import { AuthPanel } from "@/components/onboarding/auth-panel";

/** Split layout for sign up, log in and onboarding steps (Figma: "Account panel"). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[600fr_520fr]">
      <div className="flex min-h-svh flex-col px-5 py-6 sm:px-11 sm:py-[30px]">
        <header className="flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="text-sm font-medium underline underline-offset-4 hover:text-primary"
          >
            Back to home
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[416px]">{children}</div>
        </main>
        <footer className="text-xs text-muted-foreground">© Byfolk</footer>
      </div>
      <AuthPanel />
    </div>
  );
}
