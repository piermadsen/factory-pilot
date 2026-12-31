import { data, redirect } from "react-router";
import { AuthForm } from "~/components/auth-form";
import { toUserMessage } from "~/lib/auth-errors.server";
import { supabaseContext } from "~/lib/context.server";
import { parseForm, signInSchema } from "~/lib/validation.server";
import type { Route } from "./+types/sign-in";

export async function loader({ context }: Route.LoaderArgs) {
  const { data: session } = await context.get(supabaseContext).auth.getClaims();
  if (session) throw redirect("/");
}

export async function action({ request, context }: Route.ActionArgs) {
  const form = parseForm(signInSchema, await request.formData());
  if (form.error !== undefined) return data({ error: form.error }, 400);

  const { error } = await context.get(supabaseContext).auth.signInWithPassword(form.value);
  if (error) return data({ error: toUserMessage(error) }, 400);
  throw redirect("/");
}

export default function SignIn({ actionData }: Route.ComponentProps) {
  return (
    <AuthForm
      title="Sign in"
      passwordAutoComplete="current-password"
      result={actionData}
      alternative={{ text: "New here?", label: "Create an account", to: "/sign-up" }}
    />
  );
}
