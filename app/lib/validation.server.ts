import { z } from "zod";
import { MAX_TITLE_LENGTH, MIN_PASSWORD_LENGTH } from "./limits";

const email = z.email("Enter a valid email address.");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  email,
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`)
    .max(72, "Use at most 72 characters for your password."),
});

export const taskActionSchema = z.discriminatedUnion("intent", [
  z.object({
    intent: z.literal("create"),
    title: z
      .string()
      .trim()
      .min(1, "Enter a task.")
      .max(MAX_TITLE_LENGTH, `Use at most ${MAX_TITLE_LENGTH} characters.`),
  }),
  z.object({
    intent: z.literal("set-done"),
    id: z.uuid(),
    isDone: z.enum(["true", "false"]).transform((value) => value === "true"),
  }),
  z.object({ intent: z.literal("delete"), id: z.uuid() }),
]);

/** Validates form data and returns the parsed value or one message to show the user. */
export function parseForm<Schema extends z.ZodType>(schema: Schema, formData: FormData) {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { value: result.data };
  return { error: result.error.issues[0]?.message ?? "Check the form and try again." };
}
