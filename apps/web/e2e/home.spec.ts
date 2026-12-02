import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme });

    test("home page shows the logo", async ({ page }) => {
      await page.goto("/");
      await expect(
        page.getByRole("img", { name: "Byfolk" }).filter({ visible: true }),
      ).toBeVisible();
      await expect(page).toHaveScreenshot(`home-${colorScheme}.png`);
    });
  });
}

test("theme toggle switches between light and dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(html).toHaveClass(/dark/);
});
