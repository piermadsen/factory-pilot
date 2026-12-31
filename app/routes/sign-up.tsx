import { data, redirect } from "react-router";
import { AuthForm } from "~/components/auth-form";
import { toUserMessage } from "~/lib/auth-errors.server";
import { supabaseContext } from "~/lib/context.server";
import { MIN_PASSWORD_LENGTH } from "~/lib/limits";
import { parseForm, signUpSchema } from "~/lib/validation.server";
import type { Route } from "./+types/sign-up";

export async function action({ request, context }: Route.ActionArgs) {
  const form = parseForm(signUpSchema, await request.formData());
  if (form.error !== undefined) return data({ error: form.error }, 400);

  const { data: created, error } = await context.get(supabaseContext).auth.signUp(form.value);
  if (error) return data({ error: toUserMessage(error) }, 400);
  if (created.session) throw redirect("/");
  // No session means this environment asks new users to confirm their email address.
  return data({ notice: "Check your email to confirm your account, then sign in." });
}

export default function SignUp({ actionData }: Route.ComponentProps) {
  return (
    <AuthForm
      title="Create account"
      passwordAutoComplete="new-password"
      passwordHint={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
      result={actionData}
      alternative={{ text: "Already have an account?", label: "Sign in", to: "/sign-in" }}
    />
  );
}
