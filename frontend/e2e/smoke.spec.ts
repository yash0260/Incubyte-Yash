import { expect, test } from "@playwright/test";

test("registration screen is available", async ({ page }) => {
  await page.goto("/register");
  await expect(
    page.getByRole("heading", { name: "Make plans happen" }),
  ).toBeVisible();
});

test("login screen is available", async ({ page }) => {
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});
