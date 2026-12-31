import { expect, test } from "@playwright/test";
import { newUser, signUp } from "./helpers";

test("a visitor is sent to sign in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/sign-in");
});

test("a user signs up, signs out and signs in again", async ({ page }) => {
  const user = await signUp(page);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/sign-in");
  await page.goto("/");
  await expect(page).toHaveURL("/sign-in");

  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Your tasks" })).toBeVisible();
});

test("wrong credentials and weak passwords are explained", async ({ page }) => {
  const user = newUser();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText("That email or password is not right.");

  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("alert")).toContainText("at least 8 characters");
});

test("a form posted from another site is refused", async ({ request }) => {
  const response = await request.post("/sign-in", {
    headers: { Origin: "https://other-site.example" },
    form: newUser(),
  });
  expect(response.status()).toBe(400);
});

test("the session cookie is out of reach of scripts", async ({ page, context }) => {
  await signUp(page);
  const cookies = await context.cookies();
  expect(cookies).not.toHaveLength(0);
  for (const cookie of cookies) expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
});

test("a tampered session is rejected", async ({ page, context }) => {
  const user = await signUp(page);
  const cookie = (await context.cookies()).find(({ name }) => name.endsWith("-auth-token"));
  if (!cookie) throw new Error("No session cookie");

  // Keep the token's format but claim to be someone else, so only the signature is wrong.
  const session = JSON.parse(
    Buffer.from(cookie.value.replace("base64-", ""), "base64url").toString(),
  );
  const [header, payload, signature] = session.access_token.split(".");
  const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
  expect(claims.email).toBe(user.email);
  claims.sub = "11111111-1111-4111-8111-111111111111";
  const forged = Buffer.from(JSON.stringify(claims)).toString("base64url");
  session.access_token = `${header}.${forged}.${signature}`;
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
  await context.addCookies([{ ...cookie, value }]);

  await page.goto("/");
  await expect(page).toHaveURL("/sign-in");
});
