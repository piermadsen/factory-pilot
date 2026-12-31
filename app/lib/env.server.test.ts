import { expect, it } from "vitest";
import { parseEnv } from "./env.server";

const valid = { SUPABASE_URL: "https://example.com", SUPABASE_PUBLISHABLE_KEY: "key" };

it("returns only the variables the app uses", () => {
  expect(parseEnv({ ...valid, OTHER: "x" })).toEqual(valid);
});

it("names every bad variable without showing its value", () => {
  const parse = () => parseEnv({ SUPABASE_URL: "not-a-url" });
  expect(parse).toThrow("SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY");
  expect(parse).not.toThrow("not-a-url");
});
