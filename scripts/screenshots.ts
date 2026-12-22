// Takes the README screenshots with Playwright.
// 1. npm run seed   2. npm run build && npm run start -- --port 3300   3. npm run screenshots
// Uses only the guest demo buttons, so no passwords are needed.
import { mkdir } from "node:fs/promises";
import { chromium, type Browser, type Page } from "@playwright/test";

const BASE = process.env.SCREENSHOT_URL ?? "http://localhost:3300";
const OUT = "docs/screenshots";
const today = new Date().toISOString().slice(0, 10);

async function shot(page: Page, name: string, fullPage = false) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400); // let streamed parts and fonts settle
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 85, fullPage });
  console.log(`saved ${OUT}/${name}.jpg`);
}

async function newPage(browser: Browser, mobile = false) {
  const context = await browser.newContext(
    mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
  );
  return context.newPage();
}

async function tryDemo(page: Page, role: "student" | "admin") {
  await page.goto(`${BASE}/`);
  await page.getByRole("button", { name: `Try as ${role}` }).click();
  await page.waitForURL(role === "admin" ? /\/admin$/ : /\/dashboard$/);
}

async function postItem(page: Page, kind: "lost" | "found", title: string, where: string, details: string) {
  await page.goto(`${BASE}/lost-found/new`);
  await page.getByText(kind === "lost" ? "Lost something" : "Found something").click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Category").selectOption("Bottles");
  await page.getByLabel(kind === "lost" ? "Date lost" : "Date found").fill(today);
  await page.getByLabel("Where?").fill(where);
  await page.getByLabel("Details").fill(details);
  await page.getByRole("button", { name: "Post item" }).click();
  await page.getByRole("heading", { level: 1, name: title }).waitFor();
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();

  // Landing page, logged out.
  const visitor = await newPage(browser);
  await visitor.goto(`${BASE}/`);
  await shot(visitor, "01-landing");

  // Guest student tour.
  const student = await newPage(browser);
  await tryDemo(student, "student");
  await shot(student, "02-dashboard");
  await student.goto(`${BASE}/lost-found`);
  await shot(student, "03-lost-found");

  // An item with smart matches (seeded: lost earphones + found earphones).
  await student.getByRole("link", { name: /Black boAt earphones/ }).click();
  await student.getByRole("heading", { name: "Possible matches" }).waitFor();
  await shot(student, "04-smart-matches", true);

  // Chat: offer to return the earphones.
  await student.getByRole("button", { name: "I found it" }).click();
  await student.waitForURL(/\/messages\//);
  await student.getByRole("textbox").fill("Hi Riya! I think I saw your earphones at the library desk 🙂");
  await student.keyboard.press("Enter");
  await student.getByText("library desk").last().waitFor();
  await shot(student, "05-chat");

  await student.goto(`${BASE}/notes`);
  await shot(student, "06-notes");
  await student.goto(`${BASE}/events`);
  await shot(student, "07-events");

  // Notification: the guest student loses a bottle, the guest admin finds it.
  await postItem(student, "lost", "Red Milton water bottle", "Gym", "Red steel Milton bottle with a sticker on the cap.");
  const admin = await newPage(browser);
  await tryDemo(admin, "admin");
  await shot(admin, "08-admin");
  await postItem(admin, "found", "Found a red Milton bottle", "Gym", "Steel bottle, red, sticker on the cap. Kept at the gym desk.");
  await student.goto(`${BASE}/notifications`);
  await shot(student, "09-notifications");

  // Phone size.
  const phone = await newPage(browser, true);
  await tryDemo(phone, "student");
  await shot(phone, "10-mobile");

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
