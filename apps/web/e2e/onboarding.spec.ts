import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const submit = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();

test("sign up shows inline errors for empty fields", async ({ page }) => {
  await page.goto("/signup/creator");
  await submit(page, "Create account");
  await expect(page.getByText("This field is required.")).toHaveCount(3);
  await expect(page.getByLabel("Full name")).toBeFocused();

  await page.getByLabel("Password").fill("short");
  await page.getByLabel("Full name").fill("Maya Chen");
  await page.getByLabel("Email address").fill("not-an-email");
  await submit(page, "Create account");
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
});

test("independent creator: sign up, profile, preview, join roster", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("link", { name: /I’m a creator/ }).click();

  await page.getByLabel("Full name").fill("Maya Chen");
  await page.getByLabel("Email address").fill("maya@example.com");
  await page.getByLabel("Password").fill("supersecret");
  await submit(page, "Create account");

  await expect(page).toHaveURL(/\/verify\/creator$/);
  await expect(page.getByText("maya@example.com")).toBeVisible();
  await submit(page, "I’ve verified my email");

  await expect(page).toHaveURL(/\/onboarding\/profile$/);
  await expect(page.getByLabel("Display name")).toHaveValue("Maya Chen");
  await page.getByLabel("Languages").fill("English, Mandarin");
  await page.getByLabel("Content formats").fill("Short-form video");
  await submit(page, "Preview profile");

  await expect(page.getByRole("heading", { name: "Maya Chen" })).toBeVisible();
  await expect(page.getByText("English, Mandarin")).toBeVisible();
  await submit(page, "Join the roster");

  await expect(page).toHaveURL(/\/workspace\/creator$/);
  await expect(page.getByRole("heading", { name: "Welcome, Maya." })).toBeVisible();
  await expect(page.getByText("In the roster")).toBeVisible();
});

test("brand owner: sign up, organization, first workspace", async ({ page }) => {
  await page.goto("/signup/brand");
  await page.getByLabel("Full name").fill("Sam Lee");
  await page.getByLabel("Work email").fill("sam@fieldwork.com");
  await page.getByLabel("Password").fill("supersecret");
  await submit(page, "Create account");
  await submit(page, "I’ve verified my email");

  await expect(page).toHaveURL(/\/onboarding\/organization$/);
  await page.getByLabel("Organization name").fill("Fieldwork Ltd");
  await submit(page, "Continue");
  await expect(page.getByText("Choose an option.")).toBeVisible();
  await page.getByLabel("Country").selectOption("United Kingdom");
  await submit(page, "Continue");

  await expect(page).toHaveURL(/\/onboarding\/workspace$/);
  await page.getByLabel("Product name").fill("Everyday skincare");
  await page.getByLabel("Category").fill("Beauty");
  await submit(page, "Create workspace");

  await expect(page).toHaveURL(/\/workspace\/brand$/);
  await expect(page.getByRole("heading", { name: "Everyday skincare", level: 1 })).toBeVisible();
  await expect(page.getByText("Brand checks pending")).toBeVisible();

  // Save a brief, come back to it, and preview the creator's view.
  await page.getByRole("link", { name: "Write your first brief" }).click();
  await expect(page.getByLabel("Brief title")).toHaveValue("Everyday skincare");
  await page.getByLabel("Deliverable").fill("One 30-second vertical video.");
  await page.getByLabel("Fee").fill("250");
  await page.getByLabel("Usage rights").selectOption("Organic social, 12 months");
  await submit(page, "Save brief");
  await expect(page.getByRole("status").filter({ hasText: "Brief saved" })).toBeVisible();
  await expect(page).toHaveURL(/\/workspace\/brand\/briefs\/brief-/);

  await page.getByRole("link", { name: "Back to workspace" }).click();
  await page.getByRole("link", { name: /Everyday skincare.*Draft/ }).click();
  await expect(page.getByLabel("Fee")).toHaveValue("250");

  await submit(page, "Preview creator view");
  await expect(page).toHaveURL(/\/preview$/);
  await expect(page.getByText("Fieldwork Ltd sent you an offer")).toBeVisible();
  await expect(page.getByText("USD 250, paid directly by Fieldwork Ltd.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue to accept" })).toBeDisabled();
});

test("invited creator: confirm code, review offer, accept", async ({ page }) => {
  await page.goto("/invite/fieldwork-everyday");
  await page.getByLabel("Verification code").fill("12");
  await submit(page, "Verify and view offer");
  await expect(page.getByText("Enter the 6 digits from the email.")).toBeVisible();
  await page.getByLabel("Verification code").fill("123456");
  await submit(page, "Verify and view offer");

  await expect(page.getByRole("heading", { name: "Everyday skincare" })).toBeVisible();
  await expect(page.getByText("$250 USD, paid directly by Fieldwork.")).toBeVisible();
  await page.getByRole("link", { name: "Continue to accept" }).click();
  await expect(page).toHaveURL(/\/accept$/);

  await page.getByLabel("Legal name").fill("Maya Chen");
  await page.getByLabel("Country of residence").selectOption("India");
  await page.getByLabel("Password").fill("supersecret");
  await submit(page, "Accept offer");
  await expect(page.getByText("Please tick this box.")).toBeVisible();
  await page.getByLabel(/I agree/).check();
  await submit(page, "Accept offer");

  await expect(page).toHaveURL(/\/accepted$/);
  await expect(page.getByRole("heading", { name: "You’re all set" })).toBeVisible();
  await page.getByRole("link", { name: "Go to your assignment" }).click();
  await expect(page.getByRole("heading", { name: "Your assignment" })).toBeVisible();
  await expect(page.getByText("Offer accepted")).toBeVisible();
});

test("invited creator can decline", async ({ page }) => {
  await page.goto("/invite/fieldwork-everyday/offer");
  await page.getByRole("link", { name: "Decline offer" }).click();
  await expect(page.getByRole("heading", { name: "Thanks for letting them know" })).toBeVisible();
});

test("unknown invite shows not found", async ({ page }) => {
  const response = await page.goto("/invite/nope");
  expect(response?.status()).toBe(404);
});

test("log in and password recovery screens link together", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  await page.getByLabel("Email address").fill("maya@example.com");
  await submit(page, "Send reset link");
  await expect(page.getByText("maya@example.com")).toBeVisible();
  await page.getByRole("link", { name: "Open reset link (demo)" }).click();
  await expect(page).toHaveURL(/\/reset-password$/);
  await page.getByLabel("New password").fill("anothersecret");
  await submit(page, "Update password");
  await expect(page.getByRole("heading", { name: "Password updated" })).toBeVisible();
});
