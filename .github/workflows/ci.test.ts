import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "yaml";

// `gate` is the only check a merge waits for, so a mistake in it would silently let a
// failing change through. These tests keep it complete.

type Job = { needs?: string[]; if?: string; steps: { uses?: string }[] };

const source = readFileSync(new URL("./ci.yml", import.meta.url), "utf8");
const workflow = parse(source) as { on: object; permissions: object; jobs: Record<string, Job> };
const { gate, ...checks } = workflow.jobs;

it("makes gate wait for every other job, even when one fails", () => {
  expect(gate?.needs?.toSorted()).toEqual(Object.keys(checks).toSorted());
  expect(gate?.if).toBe("always()");
});

it("never skips a check or tolerates its failure", () => {
  for (const job of Object.values(checks)) expect(job).not.toHaveProperty("if");
  expect(source).not.toContain("continue-on-error");
});

it("pins every action to a commit", () => {
  const actions = Object.values(workflow.jobs).flatMap((job) =>
    job.steps.flatMap((step) => step.uses ?? []),
  );
  expect(actions).not.toHaveLength(0);
  for (const action of actions) expect(action).toMatch(/@[0-9a-f]{40}$/);
});

it("runs untrusted pull request code without secrets or write access", () => {
  expect(Object.keys(workflow.on)).toEqual(["pull_request"]);
  expect(workflow.permissions).toEqual({ contents: "read" });
  for (const job of Object.values(checks)) expect(job).not.toHaveProperty("permissions");
  expect(source).not.toMatch(/\$\{\{[^}]*secrets/);
});
