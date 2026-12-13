import { expect, test } from "@playwright/test";

test("registration screen is available", async ({ page }) => {
  await page.goto("/register");
  await expect(
    page.getByRole("heading", { name: "Create your account" }),
  ).toBeVisible();
  if (process.env.CAPTURE_SCREENSHOTS === "true") {
    await page.screenshot({
      path: "../docs/screenshots/register-desktop.png",
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page
      .locator("html")
      .evaluate((element) => element.scrollWidth <= window.innerWidth),
  ).toBe(true);
  if (process.env.CAPTURE_SCREENSHOTS === "true") {
    await page.screenshot({
      path: "../docs/screenshots/register-mobile.png",
      fullPage: true,
    });
  }
});

test("login screen is available", async ({ page }) => {
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
  if (process.env.CAPTURE_SCREENSHOTS === "true") {
    await page.screenshot({
      path: "../docs/screenshots/login-desktop.png",
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page
      .locator("html")
      .evaluate((element) => element.scrollWidth <= window.innerWidth),
  ).toBe(true);
  if (process.env.CAPTURE_SCREENSHOTS === "true") {
    await page.screenshot({
      path: "../docs/screenshots/login-mobile.png",
      fullPage: true,
    });
  }
});
