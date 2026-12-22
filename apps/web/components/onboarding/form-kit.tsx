"use client";

import { ChevronDownIcon, Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useId, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fakeRequest } from "@/lib/mock/onboarding";
import { cn } from "@/lib/utils";

type Errors = Record<string, string>;

function messageFor(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  const v = el.validity;
  if (el.dataset.error && !v.valid) return el.dataset.error;
  if (v.valueMissing) {
    if (el instanceof HTMLInputElement && el.type === "checkbox") return "Please tick this box.";
    if (el instanceof HTMLSelectElement) return "Choose an option.";
    return "This field is required.";
  }
  if (v.typeMismatch && el.type === "email") return "Enter a valid email address.";
  if (v.tooShort && el instanceof HTMLInputElement)
    return `Use at least ${el.minLength} characters.`;
  if (v.patternMismatch && el instanceof HTMLInputElement) return el.title || "Check this value.";
  return el.validationMessage;
}

/**
 * Client-side validation with inline messages, plus a fake request so the
 * button shows a loading state. `onValid` usually saves to the mock store and
 * navigates to the next step.
 */
export function useMockForm(
  // Return "stay" when the screen doesn't change, so the button re-enables.
  onValid: (data: FormData) => void | "stay" | Promise<void | "stay">,
) {
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const next: Errors = {};
    let firstInvalid: HTMLElement | null = null;

    for (const el of Array.from(form.elements)) {
      if (
        (el instanceof HTMLInputElement ||
          el instanceof HTMLSelectElement ||
          el instanceof HTMLTextAreaElement) &&
        el.name &&
        !el.validity.valid
      ) {
        next[el.name] = messageFor(el);
        firstInvalid ??= el;
      }
    }

    setErrors(next);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    setPending(true);
    await fakeRequest();
    const result = await onValid(new FormData(form));
    // Otherwise stay pending: the next screen replaces this one.
    if (result === "stay") setPending(false);
  }

  // Clear a field's message as soon as the person edits it.
  function onChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLInputElement;
    if (target.name && errors[target.name]) {
      setErrors((current) => {
        const rest = { ...current };
        delete rest[target.name];
        return rest;
      });
    }
  }

  return { errors, pending, formProps: { onSubmit, onChange, noValidate: true } };
}

export function FormIntro({
  eyebrow,
  title,
  description,
  icon,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      {icon ? (
        <div className="mb-2 grid size-[50px] place-items-center rounded-xl bg-accent [&_svg]:size-6">
          {icon}
        </div>
      ) : null}
      <p className="text-xs font-semibold tracking-[0.12em] uppercase">{eyebrow}</p>
      <h1 className="text-[34px] leading-[1.2] font-bold tracking-[-0.03em] text-balance">
        {title}
      </h1>
      {description ? (
        <p className="text-[15px] leading-6 text-foreground/80">{description}</p>
      ) : null}
    </div>
  );
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) {
    return (
      <p id={id} className="text-xs text-destructive" role="alert">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
}

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  hint?: ReactNode;
  error?: string;
  labelAction?: ReactNode;
};

export function Field({ label, hint, error, labelAction, className, ...props }: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={cn("h-11 bg-background px-3.5", className)}
        {...props}
      />
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}

type TextareaFieldProps = ComponentProps<"textarea"> & {
  label: string;
  name: string;
  hint?: ReactNode;
  error?: string;
};

export function TextareaField({ label, hint, error, className, ...props }: TextareaFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={cn(
          "w-full min-w-0 resize-y rounded-md border border-input bg-background px-3.5 py-2.5 text-base shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30",
          className,
        )}
        {...props}
      />
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  name: string;
  placeholder: string;
  options: string[];
  hint?: ReactNode;
  error?: string;
};

export function SelectField({
  label,
  placeholder,
  options,
  hint,
  error,
  className,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <select
          id={id}
          defaultValue=""
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            "h-11 w-full appearance-none rounded-md border border-input bg-background px-3.5 pr-10 text-base shadow-xs outline-none invalid:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30",
            className,
          )}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option} className="text-foreground">
              {option}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
      </div>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}

export function CheckboxField({
  label,
  error,
  ...props
}: ComponentProps<"input"> & { label: ReactNode; name: string; error?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex items-center gap-2.5 text-sm">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          className="size-4 shrink-0 rounded-[4px] border-input accent-primary"
          {...props}
        />
        {label}
      </label>
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending?: boolean; children: ReactNode }) {
  return (
    <Button type="submit" className="h-11 w-full text-sm" disabled={pending} aria-busy={pending}>
      {pending ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
      {children}
    </Button>
  );
}

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "text-sm font-medium underline underline-offset-4 transition-colors hover:text-primary",
        className,
      )}
      {...props}
    />
  );
}

export function FormLinks({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex items-center justify-between gap-4 text-sm">{children}</div>;
}
