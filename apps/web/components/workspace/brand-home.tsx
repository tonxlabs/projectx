"use client";

import { ArrowRightIcon, FileTextIcon, PlusIcon, SearchIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { useDraft } from "@/lib/mock/use-draft";

import { BrandChecksBanner } from "./brand-checks-banner";
import { formatUpdated } from "./format";

/** The brand's first product workspace: briefs, plus what unlocks after checks. */
export function BrandHome() {
  const draft = useDraft();
  const briefs = draft.briefs ?? [];
  const firstName = (draft.fullName ?? "").split(" ")[0];
  const workspace = draft.workspace || "Your product";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase">
            {draft.organization ? `${draft.organization} / ` : ""}Product workspace
          </p>
          <h1 className="text-4xl font-bold tracking-[-0.04em]">{workspace}</h1>
          <p className="text-[15px] text-foreground/80">
            {firstName ? `Welcome, ${firstName}. ` : ""}Each brief in this workspace becomes the
            offer creators see.
          </p>
        </div>
        <Button asChild className="h-10 px-4">
          <Link href="/workspace/brand/briefs/new">
            <PlusIcon aria-hidden />
            Write a brief
          </Link>
        </Button>
      </div>

      <BrandChecksBanner organization={draft.organization} />

      <section aria-labelledby="briefs-heading" className="flex flex-col gap-3">
        <h2 id="briefs-heading" className="text-lg font-semibold">
          Briefs
        </h2>
        {briefs.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-xl bg-accent">
              <FileTextIcon className="size-5 text-primary" aria-hidden />
            </span>
            <p className="font-semibold">No briefs yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Describe the work, fee, deadline and usage rights. You can save it, come back to it
              and preview what a creator will see.
            </p>
            <Button asChild variant="outline" className="mt-1 bg-background">
              <Link href="/workspace/brand/briefs/new">Write your first brief</Link>
            </Button>
          </div>
        ) : (
          <RevealGroup className="flex flex-col gap-3" stagger={0.06}>
            {briefs.map((brief) => (
              <RevealItem key={brief.id}>
                <Link
                  href={`/workspace/brand/briefs/${brief.id}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl border bg-card p-5 transition-[border-color,box-shadow] outline-none hover:border-primary/40 hover:shadow-lg hover:shadow-black/5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold">{brief.title}</p>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium">
                        Draft
                      </span>
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {[
                        brief.fee && `${brief.currency} ${brief.fee}`,
                        brief.format,
                        formatUpdated(brief.updatedAt),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <ArrowRightIcon
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        )}
      </section>

      <section aria-labelledby="next-heading" className="flex flex-col gap-3">
        <h2 id="next-heading" className="text-lg font-semibold">
          After checks
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              icon: SearchIcon,
              title: "Find a creator",
              body: "Browse the roster by language and content format.",
            },
            {
              icon: UserPlusIcon,
              title: "Invite someone you know",
              body: "Send a private offer by email.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              aria-disabled
              className="flex items-start gap-3 rounded-2xl border bg-card/60 p-5 text-card-foreground"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent">
                <Icon className="size-5 text-muted-foreground" aria-hidden />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{body}</p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  Available after brand checks
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
