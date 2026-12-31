import { afterEach, expect, it, vi } from "vitest";
import { describeError, log } from "./log.server";

afterEach(() => vi.restoreAllMocks());

it("writes one JSON line with allowed fields only", () => {
  const write = vi.spyOn(console, "info").mockImplementation(() => {});
  const fields = { status: 200, email: "user@example.com" };
  log("info", "request", fields);
  expect(write.mock.calls).toEqual([['{"level":"info","event":"request","status":200}']]);
});

it("describes an error without its message", () => {
  const error = Object.assign(new Error("Key (email)=(user@example.com) exists"), {
    code: "23505",
  });
  const description = describeError(error);
  expect(description).toMatchObject({ errorName: "Error", errorCode: "23505" });
  expect(description.stack).toContain("at ");
  expect(JSON.stringify(description)).not.toContain("user@example.com");
});
