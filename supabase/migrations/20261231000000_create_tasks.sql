create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (btrim(title) <> '' and char_length(title) <= 200),
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

create index tasks_user_id_created_at_idx on public.tasks (user_id, created_at);

alter table public.tasks enable row level security;

-- Grants decide which operations are possible at all. Signed-out visitors get none, and
-- signed-in users can only write the columns the app needs, so an owner can never change.
revoke all on table public.tasks from anon, authenticated;
grant select, delete on table public.tasks to authenticated;
grant insert (user_id, title) on table public.tasks to authenticated;
grant update (is_done) on table public.tasks to authenticated;

-- Policies decide which rows each operation applies to: only the user's own.
create policy "Users can read their own tasks"
on public.tasks for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own tasks"
on public.tasks for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own tasks"
on public.tasks for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own tasks"
on public.tasks for delete to authenticated
using ((select auth.uid()) = user_id);
