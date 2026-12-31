import { useEffect, useRef } from "react";
import { data, Form, useFetcher, useNavigation } from "react-router";
import { buttonClass, inputClass, quietButtonClass } from "~/components/styles";
import { supabaseContext, userIdContext } from "~/lib/context.server";
import { MAX_TITLE_LENGTH } from "~/lib/limits";
import { createTask, deleteTask, listTasks, setTaskDone } from "~/lib/tasks.server";
import { parseForm, taskActionSchema } from "~/lib/validation.server";
import type { Route } from "./+types/tasks";

export async function loader({ context }: Route.LoaderArgs) {
  return { tasks: await listTasks(context.get(supabaseContext), context.get(userIdContext)) };
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);
  const userId = context.get(userIdContext);
  const form = parseForm(taskActionSchema, await request.formData());
  if (form.error !== undefined) return data({ error: form.error }, 400);

  if (form.value.intent === "create") {
    await createTask(supabase, userId, form.value.title);
    return data({ error: undefined });
  }
  const found =
    form.value.intent === "delete"
      ? await deleteTask(supabase, userId, form.value.id)
      : await setTaskDone(supabase, userId, form.value.id, form.value.isDone);
  if (!found) return data({ error: "That task no longer exists." }, 404);
  return data({ error: undefined });
}

type Task = Route.ComponentProps["loaderData"]["tasks"][number];

export default function Tasks({ loaderData, actionData }: Route.ComponentProps) {
  const { tasks } = loaderData;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const remaining = tasks.filter((task) => !task.is_done).length;
  return (
    <main>
      <title>Your tasks</title>
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        Your tasks
      </h1>
      <NewTaskForm actionData={actionData} />
      <p role="status" className="mt-6 text-slate-600">
        {tasks.length === 0 ? "No tasks yet." : `${remaining} of ${tasks.length} left to do`}
      </p>
      <ul className="mt-2 divide-y divide-slate-200">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} onDelete={() => headingRef.current?.focus()} />
        ))}
      </ul>
    </main>
  );
}

function NewTaskForm({ actionData }: Pick<Route.ComponentProps, "actionData">) {
  const formRef = useRef<HTMLFormElement>(null);
  const isSubmitting = useNavigation().state === "submitting";

  useEffect(() => {
    if (actionData && !actionData.error) formRef.current?.reset();
  }, [actionData]);

  return (
    <Form ref={formRef} method="post" className="mt-6">
      <input type="hidden" name="intent" value="create" />
      <label htmlFor="title" className="block font-medium">
        New task
      </label>
      <div className="flex items-end gap-2">
        <input
          id="title"
          name="title"
          maxLength={MAX_TITLE_LENGTH}
          autoComplete="off"
          aria-describedby="title-error"
          aria-invalid={actionData?.error ? true : undefined}
          className={inputClass}
        />
        <button type="submit" disabled={isSubmitting} className={buttonClass}>
          Add
        </button>
      </div>
      <p id="title-error" role="alert" className="mt-1 text-red-700 empty:hidden">
        {actionData?.error}
      </p>
    </Form>
  );
}

/** Each task has its own fetcher, so quick changes to several tasks do not cancel each other. */
function TaskItem({ task, onDelete }: { task: Task; onDelete: () => void }) {
  const fetcher = useFetcher();
  return (
    <li className="flex items-center gap-2 py-2">
      <fetcher.Form method="post">
        <input type="hidden" name="intent" value="set-done" />
        <input type="hidden" name="id" value={task.id} />
        <input type="hidden" name="isDone" value={String(!task.is_done)} />
        <button
          type="submit"
          aria-label={`${task.is_done ? "Reopen" : "Complete"} ${task.title}`}
          className={quietButtonClass}
        >
          <span aria-hidden="true">{task.is_done ? "✓" : "○"}</span>
        </button>
      </fetcher.Form>
      <span
        className={`min-w-0 flex-1 break-words ${task.is_done ? "text-slate-600 line-through" : ""}`}
      >
        {task.title}
      </span>
      {/* The delete button disappears with its task, so focus moves somewhere that stays. */}
      <fetcher.Form method="post" onSubmit={onDelete}>
        <input type="hidden" name="intent" value="delete" />
        <input type="hidden" name="id" value={task.id} />
        <button type="submit" aria-label={`Delete ${task.title}`} className={quietButtonClass}>
          Delete
        </button>
      </fetcher.Form>
    </li>
  );
}
