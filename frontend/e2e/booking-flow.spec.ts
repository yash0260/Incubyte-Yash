import { expect, test } from "@playwright/test";

test("a new user can book and cancel an upcoming event", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto("/register");
  await page.getByLabel("Name").fill("E2E Guest");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill("secure-password");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByRole("heading", { name: "What's on" })).toBeVisible();
  await page.getByRole("button", { name: "Book" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Confirm booking" }).click();

  await page.getByRole("link", { name: "My bookings" }).click();
  await expect(
    page.getByRole("heading", { name: "My bookings" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Upcoming 1/ }).click();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByRole("dialog")).toHaveText(/Cancel this booking/);
  await page.getByRole("button", { name: "Yes, cancel" }).click();

  await expect(page.getByRole("tab", { name: /Cancelled 1/ })).toBeVisible();
});
