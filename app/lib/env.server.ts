import { z } from "zod";

const envSchema = z.object({
  SUPABASE_URL: z.url({ protocol: /^https?$/ }),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type AppEnv = z.infer<typeof envSchema>;

/** Fails fast on bad configuration. The error names the variables, never their values. */
export function parseEnv(env: unknown): AppEnv {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join(".")))];
    throw new Error(`Missing or invalid environment variables: ${names.join(", ")}`);
  }
  return result.data;
}
