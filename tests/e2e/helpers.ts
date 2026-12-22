import { expect, type Page } from "@playwright/test";

export async function tryDemo(page: Page, role: "student" | "admin") {
  await page.goto("/");
  await page.getByRole("button", { name: `Try as ${role}` }).click();
  await expect(page).toHaveURL(role === "admin" ? /\/admin$/ : /\/dashboard$/);
}

export async function postItem(
  page: Page,
  item: { kind: "lost" | "found"; title: string; category: string; date: string; where: string; details: string },
) {
  await page.goto("/lost-found/new");
  await page.getByText(item.kind === "lost" ? "Lost something" : "Found something").click();
  await page.getByLabel("Title").fill(item.title);
  await page.getByLabel("Category").selectOption(item.category);
  await page.getByLabel(item.kind === "lost" ? "Date lost" : "Date found").fill(item.date);
  await page.getByLabel("Where?").fill(item.where);
  await page.getByLabel("Details").fill(item.details);
  await page.getByRole("button", { name: "Post item" }).click();
  await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
}

/** Today's date as yyyy-mm-dd, for date inputs. */
export function today() {
  return new Date().toISOString().slice(0, 10);
}
