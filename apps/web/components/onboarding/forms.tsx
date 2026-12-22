"use client";

import { MailIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  countries,
  readDraft,
  saveDraft,
  startDraft,
  type AccountType,
  type Offer,
} from "@/lib/mock/onboarding";
import { useDraft } from "@/lib/mock/use-draft";

import {
  CheckboxField,
  Field,
  FormIntro,
  FormLinks,
  SelectField,
  SubmitButton,
  TextLink,
  useMockForm,
} from "./form-kit";

const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

function InlineNote({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.p
          role="status"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden text-sm text-muted-foreground"
        >
          <span className="block pt-3">{children}</span>
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

/* Sign up ---------------------------------------------------------------- */

const signupCopy: Record<
  AccountType,
  { eyebrow: string; title: string; description: string; emailLabel: string; placeholder: string }
> = {
  creator: {
    eyebrow: "Creator sign up / Step 2 of 3",
    title: "Create your creator account",
    description: "Your profile stays private. You choose if brands can find you.",
    emailLabel: "Email address",
    placeholder: "you@example.com",
  },
  brand: {
    eyebrow: "Brand sign up / Step 2 of 4",
    title: "Create your brand account",
    description: "Next, you’ll set up your organization and first product workspace.",
    emailLabel: "Work email",
    placeholder: "you@yourbrand.com",
  },
};

export function SignupForm({ accountType }: { accountType: AccountType }) {
  const router = useRouter();
  const copy = signupCopy[accountType];
  const { errors, pending, formProps } = useMockForm((data) => {
    startDraft({ accountType, fullName: text(data, "fullName"), email: text(data, "email") });
    router.push(`/verify/${accountType}`);
  });

  return (
    <>
      <FormIntro eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Full name"
          name="fullName"
          placeholder="Your first and last name"
          autoComplete="name"
          required
          error={errors.fullName}
        />
        <Field
          label={copy.emailLabel}
          name="email"
          type="email"
          placeholder={copy.placeholder}
          autoComplete="email"
          required
          error={errors.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          placeholder="Enter a password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="Use at least 8 characters."
          error={errors.password}
        />
        <div className="pt-1">
          <SubmitButton pending={pending}>Create account</SubmitButton>
        </div>
      </form>
      <FormLinks>
        <TextLink href="/signup">Change account type</TextLink>
        <TextLink href="/login">Log in</TextLink>
      </FormLinks>
    </>
  );
}

/* Verify email ----------------------------------------------------------- */

export function VerifyEmail({ accountType }: { accountType: AccountType }) {
  const router = useRouter();
  const draft = useDraft();
  const [resent, setResent] = useState(false);
  const [pending, setPending] = useState(false);
  const next = accountType === "brand" ? "/onboarding/organization" : "/onboarding/profile";

  return (
    <>
      <FormIntro
        icon={<MailIcon aria-hidden />}
        eyebrow="Verify your email"
        title="Check your inbox"
        description={
          <>
            We sent a verification link to{" "}
            {draft.email ? <strong className="font-semibold">{draft.email}</strong> : "your email"}.
            Open it to finish setting up your account.
          </>
        }
      />
      <div className="mb-4 rounded-lg bg-accent px-4 py-3 text-sm leading-6">
        <p className="font-medium">Didn’t get the email?</p>
        <p>Check your spam folder or request a new link.</p>
      </div>
      <Button
        className="h-11 w-full"
        disabled={pending}
        onClick={() => {
          setPending(true);
          router.push(next);
        }}
      >
        I’ve verified my email
      </Button>
      <FormLinks>
        <TextLink href={`/signup/${accountType}`}>Change email</TextLink>
        <button
          type="button"
          onClick={() => setResent(true)}
          className="text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Resend verification email
        </button>
      </FormLinks>
      <InlineNote show={resent}>We sent a new link. It can take a minute to arrive.</InlineNote>
    </>
  );
}

/* Log in and password recovery ------------------------------------------ */

export function LoginForm() {
  const router = useRouter();
  const { errors, pending, formProps } = useMockForm((data) => {
    saveDraft({ email: text(data, "email") });
    router.push(`/workspace/${readDraft().accountType ?? "creator"}`);
  });

  return (
    <>
      <FormIntro
        eyebrow="Log in"
        title="Welcome back"
        description="Log in to your Byfolk account."
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          error={errors.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          error={errors.password}
        />
        <div className="-mt-1 flex justify-end">
          <TextLink href="/forgot-password">Forgot password?</TextLink>
        </div>
        <SubmitButton pending={pending}>Log in</SubmitButton>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">
        New to Byfolk?{" "}
        <TextLink href="/signup" className="text-foreground">
          Create an account
        </TextLink>
      </p>
    </>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const { errors, pending, formProps } = useMockForm((data) => {
    saveDraft({ email: text(data, "email") });
    router.push("/forgot-password/sent");
  });

  return (
    <>
      <FormIntro
        eyebrow="Account recovery / Step 1"
        title="Forgot your password?"
        description="Enter the email address on your account and we’ll send you a link to reset your password."
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          error={errors.email}
        />
        <SubmitButton pending={pending}>Send reset link</SubmitButton>
      </form>
      <FormLinks>
        <TextLink href="/login">Back to log in</TextLink>
      </FormLinks>
    </>
  );
}

export function ResetEmailSent() {
  const draft = useDraft();
  const [resent, setResent] = useState(false);
  return (
    <>
      <FormIntro
        icon={<MailIcon aria-hidden />}
        eyebrow="Account recovery / Step 2"
        title="Check your email"
        description={
          <>
            If an account exists for{" "}
            {draft.email ? <strong className="font-semibold">{draft.email}</strong> : "that email"},
            you’ll get a link to reset your password.
          </>
        }
      />
      {/* No real email in the prototype, so this stands in for the emailed link. */}
      <Button asChild className="h-11 w-full">
        <Link href="/reset-password">Open reset link (demo)</Link>
      </Button>
      <FormLinks>
        <TextLink href="/login">Back to log in</TextLink>
        <button
          type="button"
          onClick={() => setResent(true)}
          className="text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Resend email
        </button>
      </FormLinks>
      <InlineNote show={resent}>We sent another link.</InlineNote>
    </>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const { errors, pending, formProps } = useMockForm(() => router.push("/reset-password/done"));

  return (
    <>
      <FormIntro
        eyebrow="Account recovery / Step 3"
        title="Set a new password"
        description="Choose a password you haven’t used before."
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="New password"
          name="password"
          type="password"
          placeholder="Enter a new password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="Use at least 8 characters."
          error={errors.password}
        />
        <SubmitButton pending={pending}>Update password</SubmitButton>
      </form>
    </>
  );
}

/* Brand onboarding ------------------------------------------------------- */

export function OrganizationForm() {
  const router = useRouter();
  const { errors, pending, formProps } = useMockForm((data) => {
    saveDraft({ organization: text(data, "organization") });
    router.push("/onboarding/workspace");
  });

  return (
    <>
      <FormIntro
        eyebrow="Brand sign up / Step 3 of 4"
        title="Create your organization"
        description="This is the brand creators see on your offers. You can invite your team later."
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Organization name"
          name="organization"
          placeholder="e.g. Fieldwork Ltd"
          autoComplete="organization"
          required
          error={errors.organization}
        />
        <Field
          label="Website"
          name="website"
          placeholder="e.g. fieldwork.com"
          autoComplete="url"
          error={errors.website}
        />
        <SelectField
          label="Country"
          name="country"
          placeholder="Select a country"
          options={countries}
          required
          hint="Used for agreements and payment records."
          error={errors.country}
        />
        <div className="pt-1">
          <SubmitButton pending={pending}>Continue</SubmitButton>
        </div>
      </form>
      <FormLinks>
        <TextLink href="/verify/brand">Back</TextLink>
      </FormLinks>
    </>
  );
}

export function WorkspaceForm() {
  const router = useRouter();
  const { errors, pending, formProps } = useMockForm((data) => {
    saveDraft({ workspace: text(data, "product"), category: text(data, "category") });
    router.push("/workspace/brand");
  });

  return (
    <>
      <FormIntro
        eyebrow="Brand sign up / Step 4 of 4"
        title="Set up your first product workspace"
        description="Each product gets its own workspace for briefs, offers and assets. You can add more later."
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Product name"
          name="product"
          placeholder="e.g. Everyday skincare"
          required
          error={errors.product}
        />
        <Field
          label="Product link"
          name="link"
          type="url"
          placeholder="https://"
          data-error="Enter a full link, starting with https://"
          error={errors.link}
        />
        <Field
          label="Category"
          name="category"
          placeholder="e.g. Beauty & skincare"
          required
          hint="Helps us suggest creators from the roster."
          error={errors.category}
        />
        <div className="pt-1">
          <SubmitButton pending={pending}>Create workspace</SubmitButton>
        </div>
      </form>
      <FormLinks>
        <TextLink href="/onboarding/organization">Back</TextLink>
      </FormLinks>
    </>
  );
}

/* Independent creator ---------------------------------------------------- */

export function ProfileForm() {
  const router = useRouter();
  const draft = useDraft();
  const { errors, pending, formProps } = useMockForm((data) => {
    saveDraft({
      displayName: text(data, "displayName"),
      languages: text(data, "languages"),
      formats: text(data, "formats"),
    });
    router.push("/onboarding/profile/preview");
  });

  return (
    <>
      <FormIntro
        eyebrow="Creator sign up / Step 3 of 3"
        title="Set up your private profile"
        description="Only you can see this until you choose to join discovery."
      />
      {/* key remounts the form once the draft loads, so defaultValue applies. */}
      <form key={draft.fullName ?? ""} {...formProps} className="flex flex-col gap-4">
        <Field
          label="Display name"
          name="displayName"
          placeholder="e.g. Maya Chen"
          defaultValue={draft.displayName ?? draft.fullName}
          required
          error={errors.displayName}
        />
        <Field
          label="Languages"
          name="languages"
          placeholder="e.g. English, Mandarin"
          defaultValue={draft.languages}
          required
          error={errors.languages}
        />
        <Field
          label="Content formats"
          name="formats"
          placeholder="e.g. Short-form video, photos"
          defaultValue={draft.formats}
          required
          hint="Brands filter the roster by language and format."
          error={errors.formats}
        />
        <div className="pt-1">
          <SubmitButton pending={pending}>Preview profile</SubmitButton>
        </div>
      </form>
      <FormLinks>
        <TextLink href="/workspace/creator">Skip for now</TextLink>
      </FormLinks>
    </>
  );
}

/* Invited creator -------------------------------------------------------- */

export function ConfirmInviteForm({ offer }: { offer: Offer }) {
  const router = useRouter();
  const [notYou, setNotYou] = useState(false);
  const { errors, pending, formProps } = useMockForm(() =>
    router.push(`/invite/${offer.code}/offer`),
  );

  return (
    <>
      <FormIntro
        eyebrow={`${offer.brand} sent you an offer`}
        title="Confirm it’s you"
        description={`We sent a 6-digit code to ${offer.invitedEmailMasked}, the address ${offer.brand} used. Enter it to see the offer.`}
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Verification code"
          name="code"
          placeholder="6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          title="Enter the 6 digits from the email."
          required
          hint="Prototype: any 6 digits work."
          error={errors.code}
          className="tracking-[0.3em] placeholder:tracking-normal"
        />
        <SubmitButton pending={pending}>Verify and view offer</SubmitButton>
      </form>
      <FormLinks>
        <button
          type="button"
          onClick={() => setNotYou(true)}
          className="text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Not you? Let {offer.brand} know
        </button>
      </FormLinks>
      <InlineNote show={notYou}>
        Thanks. We’ve told {offer.brand} this offer reached the wrong person.
      </InlineNote>
    </>
  );
}

export function AcceptOfferForm({ offer }: { offer: Offer }) {
  const router = useRouter();
  const { errors, pending, formProps } = useMockForm((data) => {
    startDraft({
      accountType: "creator",
      fullName: text(data, "legalName"),
      acceptedOffer: offer.code,
    });
    router.push(`/invite/${offer.code}/accepted`);
  });

  return (
    <>
      <FormIntro
        eyebrow={`Accept offer / ${offer.brand}`}
        title="Complete your agreement details"
        description={`These go on your agreement with ${offer.brand}. Only you, ${offer.brand} and Byfolk can see them.`}
      />
      <form {...formProps} className="flex flex-col gap-4">
        <Field
          label="Legal name"
          name="legalName"
          placeholder="As it appears on your ID"
          autoComplete="name"
          required
          error={errors.legalName}
        />
        <SelectField
          label="Country of residence"
          name="country"
          placeholder="Select a country"
          options={countries}
          required
          error={errors.country}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="You’ll use this to log in and follow your assignment."
          error={errors.password}
        />
        <CheckboxField
          name="terms"
          required
          label="I agree to the offer terms and usage rights."
          error={errors.terms}
        />
        <div className="pt-1">
          <SubmitButton pending={pending}>Accept offer</SubmitButton>
        </div>
      </form>
      <FormLinks>
        <TextLink href={`/invite/${offer.code}/offer`}>Back to offer</TextLink>
      </FormLinks>
    </>
  );
}
