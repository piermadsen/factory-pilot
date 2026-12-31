import { expect, test } from "@playwright/test";
import { addTask, expectUsablePage, signUp } from "./helpers";

for (const path of ["/sign-in", "/sign-up", "/no-such-page"]) {
  test(`${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectUsablePage(page);
  });
}

test("the task list is accessible and fits the screen", async ({ page }) => {
  await signUp(page);
  await expectUsablePage(page);
  await addTask(page, "A".repeat(200));
  await addTask(page, "Done already");
  await page.getByRole("button", { name: "Complete Done already" }).click();
  await expect(page.getByText("1 of 2 left to do")).toBeVisible();
  await expectUsablePage(page);
});

test("buttons and fields are large enough to tap", async ({ page }) => {
  await signUp(page);
  await addTask(page, "Tap me");
  for (const control of await page.locator("button, input:not([type=hidden])").all()) {
    const box = await control.boundingBox();
    expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
  }
});

test("an unknown address returns 404", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("the health check reports ok", async ({ request }) => {
  const response = await request.get("/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("pages carry security headers and run under the content policy", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  const response = await page.goto("/sign-in");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
  expect(errors).toEqual([]);
  expect(response?.headers()).toMatchObject({
    "cache-control": "private, no-store",
    "content-security-policy": expect.stringContaining("frame-ancestors 'none'"),
    "x-content-type-options": "nosniff",
  });
});
