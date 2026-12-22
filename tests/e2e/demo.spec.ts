import { expect, test } from "@playwright/test";
import { tryDemo } from "./helpers";

test("guest student can explore without an account", async ({ page }) => {
  await tryDemo(page, "student");
  await expect(page.getByRole("heading", { name: /Hi Guest/ })).toBeVisible();
  await expect(page.getByText(/shared demo account/)).toBeVisible();
  await page.goto("/lost-found");
  await expect(page.getByRole("heading", { level: 1, name: /Lost/ })).toBeVisible();
});

test("demo admin is read-only for real users", async ({ page, browser }) => {
  // A real user signs up first.
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto("/signup");
  await otherPage.getByLabel("Full name").fill("Real Person");
  await otherPage.getByLabel("Email").fill(`real.person.${Date.now()}@campus.test`);
  await otherPage.getByLabel("Department").selectOption("Civil");
  await otherPage.getByLabel("Year").selectOption("3");
  await otherPage.getByLabel("Password").fill("e2e-Pass-1234");
  await otherPage.getByRole("button", { name: "Create account" }).click();
  await expect(otherPage).toHaveURL(/\/dashboard$/);
  await other.close();

  await tryDemo(page, "admin");
  const row = page.getByRole("row", { name: /Real Person/ });
  await expect(row).toContainText("Read-only in demo");
  await expect(row).toContainText("r•••@campus.test"); // email is hidden
  await expect(row.getByRole("button", { name: "Block" })).toHaveCount(0);

  // The demo admin can still try moderation on the sample event made by the guest student.
  await expect(page.getByText("Demo: Beginner web dev meetup")).toBeVisible();
  await page.getByRole("button", { name: "Approve" }).first().click();
  await expect(page.getByText("All caught up.")).toBeVisible();
  await page.goto("/events");
  await expect(page.getByText("Demo: Beginner web dev meetup")).toBeVisible();
});
