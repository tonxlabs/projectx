"use client";

import { FileTextIcon, InboxIcon, SearchIcon, UserPlusIcon } from "lucide-react";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import type { AccountType } from "@/lib/mock/onboarding";
import { useDraft } from "@/lib/mock/use-draft";

const nextSteps = {
  brand: [
    { icon: FileTextIcon, title: "Write a product brief", body: "Save it and come back any time." },
    {
      icon: SearchIcon,
      title: "Find a creator",
      body: "Browse the roster by language and format.",
    },
    {
      icon: UserPlusIcon,
      title: "Invite someone you know",
      body: "Send a private offer by email.",
    },
  ],
  creator: [
    { icon: InboxIcon, title: "Offers", body: "Private offers from brands land here." },
    { icon: FileTextIcon, title: "Assignments", body: "Agreements, checklists and deadlines." },
    { icon: SearchIcon, title: "Discovery", body: "Join or leave the roster from your profile." },
  ],
};

/**
 * Where onboarding ends. The real workspace screens are not built yet, so
 * this is a placeholder that confirms what was set up.
 */
export function WorkspaceWelcome({ accountType }: { accountType: AccountType }) {
  const draft = useDraft();

  const firstName = (draft.displayName || draft.fullName || "").split(" ")[0];
  const subtitle =
    accountType === "brand"
      ? draft.workspace
        ? `${draft.organization ?? "Your organization"} · ${draft.workspace} workspace is ready.`
        : "Your product workspace is ready."
      : draft.joinedRoster
        ? "You’ve joined the discovery roster. Brands can now find you."
        : "Your profile is private. You can join the roster whenever you like.";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.12em] uppercase">
          {accountType === "brand" ? "Brand workspace" : "Creator workspace"}
        </p>
        <h1 className="text-4xl font-bold tracking-[-0.04em]">
          Welcome{firstName ? `, ${firstName}` : ""}.
        </h1>
        <p className="text-[15px] text-foreground/80">{subtitle}</p>
      </div>
      <RevealGroup className="grid gap-4 md:grid-cols-3" stagger={0.08}>
        {nextSteps[accountType].map(({ icon: Icon, title, body }) => (
          <RevealItem
            key={title}
            className="flex flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-accent">
              <Icon className="size-5 text-primary" aria-hidden />
            </span>
            <p className="text-base font-semibold">{title}</p>
            <p className="text-sm text-muted-foreground">{body}</p>
          </RevealItem>
        ))}
      </RevealGroup>
      <p className="text-sm text-muted-foreground">
        The full workspace screens come next. This page is a placeholder.
      </p>
    </div>
  );
}
