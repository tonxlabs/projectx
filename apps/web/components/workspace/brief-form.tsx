"use client";

import { ArrowLeftIcon, CheckIcon, EyeIcon, Loader2Icon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Field, SelectField, TextareaField, useMockForm } from "@/components/onboarding/form-kit";
import { Button } from "@/components/ui/button";
import { briefOptions, getBrief, saveBrief, type Brief } from "@/lib/mock/onboarding";
import { useDraft, useHydrated } from "@/lib/mock/use-draft";

import { BrandChecksBanner } from "./brand-checks-banner";
import { formatUpdated } from "./format";

const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground sm:p-6">
      <legend className="sr-only">{title}</legend>
      <p aria-hidden className="text-sm font-semibold">
        {title}
      </p>
      {children}
    </fieldset>
  );
}

/**
 * Write, save and come back to a product brief (user flow step 1). Everything
 * here becomes the offer a creator reviews before saying yes.
 */
export function BriefForm({ id: routeId }: { id?: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const draft = useDraft();
  // A new brief gets its id on first save; later saves update that same brief.
  const [id, setId] = useState(routeId);
  const brief = id ? getBrief(draft, id) : undefined;
  const [justSaved, setJustSaved] = useState(false);
  // Which button submitted the form: save in place, or save and open the preview.
  const intent = useRef<"save" | "preview">("save");

  const { errors, pending, formProps } = useMockForm((data) => {
    const savedId = saveBrief({
      id,
      title: text(data, "title"),
      summary: text(data, "summary"),
      deliverable: text(data, "deliverable"),
      format: text(data, "format"),
      language: text(data, "language"),
      deadlineDays: text(data, "deadlineDays"),
      revisions: text(data, "revisions"),
      fee: text(data, "fee"),
      currency: text(data, "currency"),
      sample: text(data, "sample"),
      usage: text(data, "usage"),
    });
    if (intent.current === "preview") {
      router.push(`/workspace/brand/briefs/${savedId}/preview`);
      return;
    }
    setJustSaved(true);
    if (!id) {
      setId(savedId);
      // Update the address without remounting, so the brief can be bookmarked.
      window.history.replaceState(null, "", `/workspace/brand/briefs/${savedId}`);
    }
    return "stay";
  });

  if (id && hydrated && !brief) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-2xl font-bold">We couldn’t find that brief</h1>
        <p className="text-sm text-muted-foreground">
          It may have been saved in another browser. Briefs are only kept on this device for now.
        </p>
        <Button asChild variant="outline" className="bg-background">
          <Link href="/workspace/brand">Back to workspace</Link>
        </Button>
      </div>
    );
  }

  const value = (key: keyof Brief) => (brief ? String(brief[key]) : undefined);

  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="outline" className="h-10 w-fit bg-background">
        <Link href="/workspace/brand">
          <ArrowLeftIcon aria-hidden />
          Back to workspace
        </Link>
      </Button>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.12em] uppercase">
          {draft.workspace ? `${draft.workspace} / ` : ""}Product brief
        </p>
        <h1 className="text-4xl leading-tight font-bold tracking-[-0.04em]">
          {brief?.title || "Write a brief"}
        </h1>
        <p className="max-w-2xl text-[15px] leading-6 text-foreground/80">
          Creators see these terms before they decide, so be specific. You can save and come back
          any time.
        </p>
      </div>

      <BrandChecksBanner organization={draft.organization} />

      {/* key remounts the form once the saved brief loads, so defaultValue applies. */}
      <form
        key={brief ? `${brief.id}-${brief.updatedAt}` : hydrated ? "new" : "loading"}
        {...formProps}
        className="grid items-start gap-5 lg:grid-cols-[1fr_320px]"
      >
        <div className="flex flex-col gap-5">
          <Section title="The work">
            <Field
              label="Brief title"
              name="title"
              placeholder="e.g. Everyday skincare routine"
              defaultValue={value("title") ?? draft.workspace}
              required
              error={errors.title}
            />
            <TextareaField
              label="Summary for creators"
              name="summary"
              placeholder="What the product is and what you’d like the content to show."
              defaultValue={value("summary")}
              error={errors.summary}
            />
            <TextareaField
              label="Deliverable"
              name="deliverable"
              placeholder="e.g. One 20–30 second vertical video showing the serum in your routine."
              defaultValue={value("deliverable")}
              rows={2}
              error={errors.deliverable}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Content format"
                name="format"
                placeholder="Choose a format"
                options={briefOptions.formats}
                defaultValue={value("format") ?? ""}
                hint="Used to filter the roster."
                error={errors.format}
              />
              <SelectField
                label="Language"
                name="language"
                placeholder="Choose a language"
                options={briefOptions.languages}
                defaultValue={value("language") ?? ""}
                error={errors.language}
              />
            </div>
          </Section>

          <Section title="Terms">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Deadline"
                name="deadlineDays"
                type="number"
                inputMode="numeric"
                min={1}
                max={90}
                placeholder="14"
                defaultValue={value("deadlineDays")}
                hint="Days after the sample arrives."
                data-error="Use a number of days between 1 and 90."
                error={errors.deadlineDays}
              />
              <SelectField
                label="Revisions included"
                name="revisions"
                placeholder="Choose revisions"
                options={briefOptions.revisions}
                defaultValue={value("revisions") ?? ""}
                error={errors.revisions}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <Field
                label="Fee"
                name="fee"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder="250"
                defaultValue={value("fee")}
                hint="Paid directly to the creator."
                data-error="Enter the fee as a number."
                error={errors.fee}
              />
              <SelectField
                label="Currency"
                name="currency"
                placeholder="Currency"
                options={briefOptions.currencies}
                defaultValue={value("currency") ?? "USD"}
                error={errors.currency}
              />
            </div>
            <Field
              label="Product sample"
              name="sample"
              placeholder="e.g. We ship the serum to you. It’s yours to keep."
              defaultValue={value("sample")}
              error={errors.sample}
            />
            <SelectField
              label="Usage rights"
              name="usage"
              placeholder="Choose usage rights"
              options={briefOptions.usage}
              defaultValue={value("usage") ?? ""}
              hint="The creator keeps ownership."
              error={errors.usage}
            />
          </Section>
        </div>

        <aside className="flex flex-col gap-3 rounded-2xl border bg-card p-5 lg:sticky lg:top-6">
          <p className="text-sm font-semibold">Draft</p>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {brief ? formatUpdated(brief.updatedAt) : "Not saved yet"}
          </p>
          <Button
            type="submit"
            onClick={() => (intent.current = "save")}
            className="h-11 w-full"
            disabled={pending}
            aria-busy={pending}
          >
            {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Save brief
          </Button>
          <Button
            type="submit"
            onClick={() => (intent.current = "preview")}
            variant="outline"
            className="h-11 w-full"
            disabled={pending}
          >
            <EyeIcon aria-hidden />
            Preview creator view
          </Button>
          <AnimatePresence>
            {justSaved ? (
              <motion.p
                role="status"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-sm text-foreground/80"
              >
                <CheckIcon className="size-4 text-primary" aria-hidden />
                Brief saved
              </motion.p>
            ) : null}
          </AnimatePresence>
          <p className="border-t pt-3 text-xs text-muted-foreground">
            Sending offers unlocks after brand checks.
          </p>
        </aside>
      </form>
    </div>
  );
}
