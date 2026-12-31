import type { Supabase } from "./supabase.server";

// Every query names the owner. Row level security enforces the same rule in the database, so
// one mistake in either place does not expose another user's tasks.

export async function listTasks(supabase: Supabase, userId: string) {
  const { data } = await supabase
    .from("tasks")
    .select("id, title, is_done")
    .eq("user_id", userId)
    .order("created_at")
    .order("id")
    .throwOnError();
  return data;
}

export async function createTask(supabase: Supabase, userId: string, title: string) {
  await supabase.from("tasks").insert({ user_id: userId, title }).throwOnError();
}

/** Returns false when the user has no such task. */
export async function setTaskDone(supabase: Supabase, userId: string, id: string, isDone: boolean) {
  const { data } = await supabase
    .from("tasks")
    .update({ is_done: isDone })
    .eq("user_id", userId)
    .eq("id", id)
    .select("id")
    .throwOnError();
  return data.length > 0;
}

/** Returns false when the user has no such task. */
export async function deleteTask(supabase: Supabase, userId: string, id: string) {
  const { data } = await supabase
    .from("tasks")
    .delete()
    .eq("user_id", userId)
    .eq("id", id)
    .select("id")
    .throwOnError();
  return data.length > 0;
}
