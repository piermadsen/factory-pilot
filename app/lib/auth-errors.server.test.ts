import { AuthApiError } from "@supabase/supabase-js";
import { expect, it } from "vitest";
import { toUserMessage } from "./auth-errors.server";

it("explains failures the user can fix", () => {
  const error = new AuthApiError("Invalid login credentials", 400, "invalid_credentials");
  expect(toUserMessage(error)).toBe("That email or password is not right.");
});

it("rethrows unexpected failures so they are logged", () => {
  const error = new AuthApiError("Database error", 500, "unexpected_failure");
  expect(() => toUserMessage(error)).toThrow(error);
});
