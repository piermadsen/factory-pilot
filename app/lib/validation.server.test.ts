import { describe, expect, it } from "vitest";
import { MAX_TITLE_LENGTH } from "./limits";
import { parseForm, signInSchema, signUpSchema, taskActionSchema } from "./validation.server";

const id = "3f0c5b0e-7f0a-4c43-9d3a-0a7f3b0f6f11";

function form(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) formData.set(name, value);
  return formData;
}

describe("task actions", () => {
  it("trims a new title and drops fields it does not know", () => {
    const result = parseForm(
      taskActionSchema,
      form({ intent: "create", title: "  Buy milk ", user_id: "someone-else" }),
    );
    expect(result).toEqual({ value: { intent: "create", title: "Buy milk" } });
  });

  it("rejects blank and overlong titles", () => {
    expect(parseForm(taskActionSchema, form({ intent: "create", title: "   " }))).toEqual({
      error: "Enter a task.",
    });
    const title = "a".repeat(MAX_TITLE_LENGTH + 1);
    expect(parseForm(taskActionSchema, form({ intent: "create", title })).error).toContain(
      String(MAX_TITLE_LENGTH),
    );
  });

  it("reads the wanted state as a boolean", () => {
    expect(parseForm(taskActionSchema, form({ intent: "set-done", id, isDone: "false" }))).toEqual({
      value: { intent: "set-done", id, isDone: false },
    });
  });

  it.each<Record<string, string>>([
    { intent: "delete", id: "1 or 1=1" },
    { intent: "set-done", id, isDone: "yes" },
    { intent: "rename", id },
    {},
  ])("rejects %o", (fields) => {
    expect(parseForm(taskActionSchema, form(fields)).error).toBeDefined();
  });
});

describe("credentials", () => {
  it("requires a longer password only when creating an account", () => {
    const fields = form({ email: "user@example.com", password: "short" });
    expect(parseForm(signInSchema, fields).error).toBeUndefined();
    expect(parseForm(signUpSchema, fields).error).toContain("at least 8 characters");
  });

  it("rejects an invalid email address", () => {
    expect(parseForm(signInSchema, form({ email: "nope", password: "x" }))).toEqual({
      error: "Enter a valid email address.",
    });
  });
});
