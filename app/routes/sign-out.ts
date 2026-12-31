import { redirect } from "react-router";
import { supabaseContext } from "~/lib/context.server";
import type { Route } from "./+types/sign-out";

export async function action({ context }: Route.ActionArgs) {
  const { error } = await context.get(supabaseContext).auth.signOut({ scope: "local" });
  if (error) throw error;
  throw redirect("/sign-in");
}

export function loader() {
  throw redirect("/");
}
