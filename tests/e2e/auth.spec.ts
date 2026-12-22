import { expect, test } from "@playwright/test";

// A throw-away account that only exists in the in-memory test database.
const password = "e2e-Pass-1234";
const email = `e2e.${Date.now()}@campus.test`;

test("logged-out visitors are sent to the login page", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("sign up, log out, then log in again", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Test Student");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Department").selectOption("Computer Engineering");
  await page.getByLabel("Year").selectOption("2");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: /Hi Test, what's up on campus\?/ })).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wrong-password-1");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(email); // the form keeps what you typed
  await expect(page.getByLabel("Password")).toHaveValue(""); // but never the password

  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("sign-up form shows validation errors", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("A");
  await page.getByLabel("Email").fill("someone@campus.test");
  await page.getByLabel("Department").selectOption("Civil");
  await page.getByLabel("Year").selectOption("1");
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("someone@campus.test");
  await expect(page.getByLabel("Department")).toHaveValue("Civil");
});
