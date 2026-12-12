"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getOffer } from "@/lib/mock/onboarding";

function statusFor(pathname: string): { label: string; signedIn: boolean } {
  const invite = pathname.match(/^\/invite\/([^/]+)/);
  if (invite?.[1]) {
    const offer = getOffer(invite[1]);
    return { label: offer ? `Invited by ${offer.brand}` : "Invitation", signedIn: false };
  }
  if (pathname.startsWith("/workspace/brand")) return { label: "Brand workspace", signedIn: true };
  return { label: "Creator workspace", signedIn: true };
}

export function WorkspaceNav() {
  const { label, signedIn } = statusFor(usePathname());

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-[66px] max-w-[1120px] items-center justify-between px-5 md:px-10">
        <Logo />
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-accent px-2.5 py-1.5 text-xs font-medium">{label}</span>
          <ThemeToggle />
          {signedIn ? (
            <Button asChild variant="outline">
              <Link href="/">Log out</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
