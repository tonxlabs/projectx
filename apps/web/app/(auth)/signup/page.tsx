import type { Metadata } from "next";

import { AccountTypeChoice } from "@/components/onboarding/account-type-choice";
import { FormIntro, TextLink } from "@/components/onboarding/form-kit";

export const metadata: Metadata = { title: "Get started" };

export default function SignupPage() {
  return (
    <>
      <FormIntro
        eyebrow="Get started"
        title="How will you use Byfolk?"
        description="Pick the account that fits how you work."
      />
      <AccountTypeChoice />
      <p className="mt-4 text-sm text-muted-foreground">
        Already have an account?{" "}
        <TextLink href="/login" className="text-foreground">
          Log in
        </TextLink>
      </p>
    </>
  );
}
