import { expect, test } from "@playwright/test";
import { addTask, signUp } from "./helpers";

test("a user creates, completes, reopens and deletes a task", async ({ page }) => {
  await signUp(page);
  await expect(page.getByText("No tasks yet.")).toBeVisible();

  await addTask(page, "Water the plants");
  await expect(page.getByLabel("New task")).toHaveValue("");
  await expect(page.getByText("1 of 1 left to do")).toBeVisible();

  await page.getByRole("button", { name: "Complete Water the plants" }).click();
  await expect(page.getByText("0 of 1 left to do")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Reopen Water the plants" }).click();
  await expect(page.getByText("1 of 1 left to do")).toBeVisible();

  await page.getByRole("button", { name: "Delete Water the plants" }).click();
  await expect(page.getByText("No tasks yet.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("No tasks yet.")).toBeVisible();
});

test("the whole flow works with the keyboard alone", async ({ page }) => {
  await signUp(page);
  await page.getByLabel("New task").focus();
  await page.keyboard.type("Call the bank");
  await page.keyboard.press("Enter");
  const complete = page.getByRole("button", { name: "Complete Call the bank" });
  await expect(complete).toBeVisible();

  await page.getByRole("button", { name: "Add" }).focus();
  await page.keyboard.press("Tab");
  await expect(complete).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Reopen Call the bank" })).toBeFocused();

  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("No tasks yet.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your tasks" })).toBeFocused();
});

test("a blank task is explained", async ({ page }) => {
  await signUp(page);
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByRole("alert")).toHaveText("Enter a task.");
});

test("a second user can neither see nor change the first user's task", async ({
  page,
  browser,
}) => {
  await signUp(page);
  await addTask(page, "Private plan");
  const id = await page.locator('input[name="id"]').first().inputValue();

  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  await signUp(otherPage);
  await expect(otherPage.getByText("No tasks yet.")).toBeVisible();
  await expect(otherPage.getByText("Private plan")).toBeHidden();

  // The page offers no way to do this, so send the requests directly with the real task ID.
  const requests: Record<string, string>[] = [
    { intent: "delete", id },
    { intent: "set-done", id, isDone: "true" },
  ];
  for (const form of requests) {
    const response = await otherPage.request.post("/?index", { form });
    expect(response.status()).toBe(404);
  }
  await otherContext.close();

  await page.reload();
  await expect(page.getByRole("button", { name: "Complete Private plan" })).toBeVisible();
});
