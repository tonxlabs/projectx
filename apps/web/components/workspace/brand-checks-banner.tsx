import { ClockIcon } from "lucide-react";

/**
 * Shown while Byfolk checks a new brand (user flow step 1). The team can write
 * and preview briefs meanwhile; sending offers unlocks once checks pass.
 */
export function BrandChecksBanner({ organization }: { organization?: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-sm"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
        <ClockIcon className="size-4" aria-hidden />
      </span>
      <div className="flex flex-col gap-0.5">
        <p className="font-semibold">Brand checks pending</p>
        <p className="text-foreground/80">
          We’re checking {organization || "your organization"}. This usually takes one working day.
          You can write briefs and preview them now. Sending offers unlocks when checks are done.
        </p>
      </div>
    </div>
  );
}
