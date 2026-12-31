-- Proves that one user can never read or change another user's tasks.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'owner@example.com'),
  ('22222222-2222-4222-8222-222222222222', 'other@example.com');

select ok(
  (select bool_and(relrowsecurity) from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')),
  'every table in the public schema has row level security'
);

-- Signed-out visitors have no grant, so they fail before any policy runs.
set local role anon;
select throws_ok('select * from public.tasks', '42501', null, 'anon cannot read tasks');
select throws_ok(
  $$insert into public.tasks (user_id, title)
    values ('11111111-1111-4111-8111-111111111111', 'anon')$$,
  '42501', null, 'anon cannot create a task'
);
select throws_ok('update public.tasks set is_done = true', '42501', null, 'anon cannot update tasks');
select throws_ok('delete from public.tasks', '42501', null, 'anon cannot delete tasks');

-- The owner can use every operation the app needs.
set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}';
select results_eq(
  $$insert into public.tasks (user_id, title)
    values ('11111111-1111-4111-8111-111111111111', 'private') returning title$$,
  array['private'], 'the owner creates a task'
);
select results_eq('select title from public.tasks', array['private'], 'the owner reads the task');
select results_eq(
  'update public.tasks set is_done = true returning is_done',
  array[true], 'the owner completes the task'
);
select throws_ok(
  $$update public.tasks set user_id = '22222222-2222-4222-8222-222222222222'$$,
  '42501', null, 'the owner cannot give the task to someone else'
);
select throws_ok(
  $$insert into public.tasks (user_id, title)
    values ('11111111-1111-4111-8111-111111111111', '   ')$$,
  '23514', null, 'a blank title is rejected'
);

-- Another signed-in user holds the same grants, so only the policies stop them.
set local request.jwt.claims = '{"sub": "22222222-2222-4222-8222-222222222222", "role": "authenticated"}';
select is_empty('select * from public.tasks', 'another user reads nothing');
select throws_ok(
  $$insert into public.tasks (user_id, title)
    values ('11111111-1111-4111-8111-111111111111', 'planted')$$,
  '42501', null, 'another user cannot create a task for the owner'
);
select is_empty(
  'update public.tasks set is_done = false returning id', 'another user updates nothing'
);
select is_empty('delete from public.tasks returning id', 'another user deletes nothing');

-- Matching no rows is not proof on its own, so check that the row is unchanged.
set local request.jwt.claims = '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}';
select results_eq(
  'select title, is_done from public.tasks',
  $$values ('private'::text, true)$$, 'the task is unchanged after the denied writes'
);
select results_eq(
  'delete from public.tasks returning title', array['private'], 'the owner deletes the task'
);

-- A token without a user must match no rows, whoever owns them.
reset role;
insert into public.tasks (user_id, title)
values ('11111111-1111-4111-8111-111111111111', 'private');
set local role authenticated;
set local request.jwt.claims = '{"role": "authenticated"}';
select is_empty('select * from public.tasks', 'a token without a user reads nothing');

select * from finish();
rollback;
