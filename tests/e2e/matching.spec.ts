import { expect, test } from "@playwright/test";
import { postItem, today, tryDemo } from "./helpers";

test("a found post is matched to a lost post and its owner is notified", async ({ page, browser }) => {
  // Guest admin loses a bottle.
  await tryDemo(page, "admin");
  await postItem(page, {
    kind: "lost",
    title: "Green Cello water bottle",
    category: "Bottles",
    date: today(),
    where: "Basketball court",
    details: "Green plastic Cello bottle with a black cap and my name sticker.",
  });
  await expect(page.getByText("No matches yet.")).toBeVisible();

  // Guest student finds it, in a separate browser session.
  const student = await browser.newContext();
  const studentPage = await student.newPage();
  await tryDemo(studentPage, "student");
  await postItem(studentPage, {
    kind: "found",
    title: "Found green Cello bottle",
    category: "Bottles",
    date: today(),
    where: "Basketball court",
    details: "Plastic bottle, black cap, has a name sticker.",
  });
  const matches = studentPage.getByRole("region", { name: "Possible matches" });
  await expect(matches.getByText("Green Cello water bottle")).toBeVisible();
  await expect(matches.getByText("Strong match")).toBeVisible();
  await student.close();

  // The owner of the lost bottle sees a notification.
  await page.goto("/dashboard");
  await expect(page.getByRole("link", { name: /Notifications, \d+ new/ })).toBeVisible();
  await page.getByRole("link", { name: /Notifications/ }).click();
  await page.getByRole("button", { name: /Found green Cello bottle/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Found green Cello bottle" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Notifications", exact: true })).toBeVisible(); // badge cleared
});
