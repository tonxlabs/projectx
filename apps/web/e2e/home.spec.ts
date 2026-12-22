import { expect, test } from "@playwright/test";

// Reduced motion stops the looping hero card and the marquee, so screenshots are stable.
test.use({ reducedMotion: "reduce" });

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme });

    test("landing page hero", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Make good things");
      await expect(
        page.getByRole("img", { name: "Byfolk" }).filter({ visible: true }).first(),
      ).toBeVisible();
      await expect(page).toHaveScreenshot(`home-${colorScheme}.png`);
    });
  });
}

test("landing page sections and calls to action", async ({ page }) => {
  await page.goto("/");
  for (const heading of [
    "From brief to paid, in one place.",
    "Know the deal before you say yes.",
    "Find creators who get your brand.",
    "Every term, before anyone commits.",
    "Everything after yes, in one place.",
    "A few common questions.",
    "Find your next collaborator.",
  ]) {
    await expect(page.getByRole("heading", { name: heading })).toBeAttached();
  }

  await page.getByRole("button", { name: "How do creators get paid?" }).click();
  await expect(page.getByText("Brands pay creators directly")).toBeVisible();

  await page.getByRole("link", { name: "Join as a creator" }).click();
  await expect(page).toHaveURL(/\/signup\/creator$/);
});

test("theme toggle switches between light and dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(html).toHaveClass(/dark/);
});

test("mobile menu opens the section links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator("#mobile-menu");
  await expect(menu.getByRole("link", { name: "Log in" })).toBeVisible();
  await menu.getByRole("link", { name: "FAQ" }).click();
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});
