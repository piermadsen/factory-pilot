const allowedFields = [
  "requestId",
  "method",
  "route",
  "status",
  "durationMs",
  "errorName",
  "errorCode",
  "stack",
] as const;

type LogFields = Partial<Record<(typeof allowedFields)[number], string | number>>;

/**
 * Writes one JSON line. Only the fields above are ever written, so adding a field is a
 * deliberate, reviewable change. Never allow one that can hold a secret or personal data.
 */
export function log(level: "info" | "error", event: string, fields: LogFields = {}) {
  const entry: Record<string, unknown> = { level, event };
  for (const name of allowedFields) {
    if (fields[name] !== undefined) entry[name] = fields[name];
  }
  console[level](JSON.stringify(entry));
}

/** Describes an error without its message, which can quote user input or row values. */
export function describeError(error: unknown): LogFields {
  if (!(error instanceof Error)) return { errorName: typeof error };
  const frames = error.stack?.split("\n").filter((line) => /^\s+at /.test(line));
  return {
    errorName: error.name,
    ...("code" in error && typeof error.code === "string" && { errorCode: error.code }),
    ...(frames?.length && { stack: frames.join("\n") }),
  };
}
