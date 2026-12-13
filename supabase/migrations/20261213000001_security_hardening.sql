-- =========================================================================
-- MIGRATION: 20261213000001_security_hardening.sql
-- Description:
--   1. Prevent role self-escalation in profiles & anonymous signup trigger.
--   2. Restrict demo-quiz toggles to presenters (or service_role).
--   3. Fix questions RLS self-reference bug (s.quiz_id = public.questions.quiz_id).
--   4. Prevent students from reading question_answers of public quizzes pre-reveal.
--   5. Prevent late/forged responses after question reveal or session end.
--   6. Consolidate duplicate permissive policies & optimize InitPlan ((select auth.uid())).
--   7. Restrict yalcit-media uploads/deletes to presenters & own user folder.
--   8. Add missing covering indexes on foreign keys.
-- =========================================================================

-- 1. Harden handle_new_user(): force 'student' on anonymous signups and allowlist valid roles
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text;
begin
  if coalesce(new.is_anonymous, false) = true then
    v_role := 'student';
  elsif new.raw_user_meta_data->>'role' in ('presenter', 'student') then
    v_role := new.raw_user_meta_data->>'role';
  else
    v_role := 'student';
  end if;

  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), 'User_' || substr(new.id::text, 1, 8)),
    v_role
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. Prevent users from escalating their own profile role via UPDATE
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can update their own profile"
  on public.profiles for update
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

-- 3. Restrict enable_demo_quizzes() and disable_demo_quizzes() to presenters or service_role
create or replace function public.disable_demo_quizzes()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if (select auth.role()) <> 'service_role' and not exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'presenter'
  ) then
    raise exception 'Only presenters can toggle demo quizzes';
  end if;

  update public.quizzes set is_public = false where is_demo = true;
end;
$$;

create or replace function public.enable_demo_quizzes()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if (select auth.role()) <> 'service_role' and not exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'presenter'
  ) then
    raise exception 'Only presenters can toggle demo quizzes';
  end if;

  update public.quizzes set is_public = true where is_demo = true;
end;
$$;

revoke execute on function public.disable_demo_quizzes() from anon, public;
revoke execute on function public.enable_demo_quizzes() from anon, public;
grant execute on function public.disable_demo_quizzes() to authenticated;
grant execute on function public.enable_demo_quizzes() to authenticated;

-- 4. Quizzes policies (single SELECT + explicit INSERT/UPDATE/DELETE, InitPlan optimized)
drop policy if exists "Quizzes viewable by owner or if public" on public.quizzes;
drop policy if exists "Presenters can manage their own quizzes" on public.quizzes;

create policy "Quizzes viewable by owner or if public"
  on public.quizzes for select
  using ((select auth.uid()) = presenter_id or is_public = true);

create policy "Presenters can insert their own quizzes"
  on public.quizzes for insert
  with check (
    (select auth.uid()) = presenter_id
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'presenter'
    )
  );

create policy "Presenters can update their own quizzes"
  on public.quizzes for update
  using ((select auth.uid()) = presenter_id)
  with check ((select auth.uid()) = presenter_id);

create policy "Presenters can delete their own quizzes"
  on public.quizzes for delete
  using ((select auth.uid()) = presenter_id);

-- 5. Questions policies (fix s.quiz_id = public.questions.quiz_id self-reference bug & eliminate duplicate SELECT)
drop policy if exists "Questions viewable if quiz is public or owned" on public.questions;
drop policy if exists "Presenters can manage questions for their own quizzes" on public.questions;

create policy "Questions viewable if quiz is public, owned, or active session"
  on public.questions for select
  using (
    exists (
      select 1 from public.quizzes qz
      where qz.id = public.questions.quiz_id
        and (qz.presenter_id = (select auth.uid()) or qz.is_public = true)
    )
    or exists (
      select 1 from public.sessions s
      where s.quiz_id = public.questions.quiz_id
        and s.status in ('waiting', 'active', 'ended')
    )
  );

create policy "Presenters can insert questions for their own quizzes"
  on public.questions for insert
  with check (
    exists (
      select 1 from public.quizzes qz
      where qz.id = public.questions.quiz_id
        and qz.presenter_id = (select auth.uid())
    )
  );

create policy "Presenters can update questions for their own quizzes"
  on public.questions for update
  using (
    exists (
      select 1 from public.quizzes qz
      where qz.id = public.questions.quiz_id
        and qz.presenter_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.quizzes qz
      where qz.id = public.questions.quiz_id
        and qz.presenter_id = (select auth.uid())
    )
  );

create policy "Presenters can delete questions for their own quizzes"
  on public.questions for delete
  using (
    exists (
      select 1 from public.quizzes qz
      where qz.id = public.questions.quiz_id
        and qz.presenter_id = (select auth.uid())
    )
  );

-- 6. Question Answers policies (prevent students from reading answer keys of public quizzes pre-reveal)
drop policy if exists "Answers viewable if quiz is public or owned" on public.question_answers;
drop policy if exists "Presenters can manage answers for their own questions" on public.question_answers;

create policy "Answers viewable by presenter or when question revealed"
  on public.question_answers for select
  using (
    exists (
      select 1 from public.questions q
      join public.quizzes qz on qz.id = q.quiz_id
      where q.id = public.question_answers.question_id
        and (
          qz.presenter_id = (select auth.uid())
          or (
            qz.is_public = true
            and exists (
              select 1 from public.profiles p
              where p.id = (select auth.uid()) and p.role = 'presenter'
            )
          )
        )
    )
    or exists (
      select 1 from public.questions q
      join public.sessions s on s.quiz_id = q.quiz_id
      where q.id = public.question_answers.question_id
        and (
          (s.current_question_id = q.id and s.current_question_revealed = true)
          or s.status = 'ended'
        )
    )
  );

create policy "Presenters can insert answers for their own questions"
  on public.question_answers for insert
  with check (
    exists (
      select 1 from public.questions q
      join public.quizzes qz on qz.id = q.quiz_id
      where q.id = public.question_answers.question_id
        and qz.presenter_id = (select auth.uid())
    )
  );

create policy "Presenters can update answers for their own questions"
  on public.question_answers for update
  using (
    exists (
      select 1 from public.questions q
      join public.quizzes qz on qz.id = q.quiz_id
      where q.id = public.question_answers.question_id
        and qz.presenter_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.questions q
      join public.quizzes qz on qz.id = q.quiz_id
      where q.id = public.question_answers.question_id
        and qz.presenter_id = (select auth.uid())
    )
  );

create policy "Presenters can delete answers for their own questions"
  on public.question_answers for delete
  using (
    exists (
      select 1 from public.questions q
      join public.quizzes qz on qz.id = q.quiz_id
      where q.id = public.question_answers.question_id
        and qz.presenter_id = (select auth.uid())
    )
  );

-- 7. Sessions policies (single SELECT + explicit INSERT/UPDATE/DELETE, InitPlan optimized)
drop policy if exists "Sessions are viewable by anyone" on public.sessions;
drop policy if exists "Presenters can manage their sessions" on public.sessions;

create policy "Sessions are viewable by anyone"
  on public.sessions for select
  using (true);

create policy "Presenters can insert their own sessions"
  on public.sessions for insert
  with check (
    (select auth.uid()) = presenter_id
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'presenter'
    )
  );

create policy "Presenters can update their own sessions"
  on public.sessions for update
  using ((select auth.uid()) = presenter_id)
  with check ((select auth.uid()) = presenter_id);

create policy "Presenters can delete their own sessions"
  on public.sessions for delete
  using ((select auth.uid()) = presenter_id);

-- 8. Responses policies (single consolidated SELECT + active-question-only INSERT)
drop policy if exists "Presenters can view all responses" on public.responses;
drop policy if exists "Students can view their own responses" on public.responses;
drop policy if exists "Students can view session responses when ended" on public.responses;
drop policy if exists "Students can submit responses" on public.responses;

create policy "Responses viewable by owner, session presenter, or when ended"
  on public.responses for select
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.sessions s
      where s.id = public.responses.session_id
        and (s.presenter_id = (select auth.uid()) or s.status = 'ended')
    )
  );

create policy "Students can submit responses"
  on public.responses for insert
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.sessions s
      where s.id = session_id
        and s.status = 'active'
        and s.current_question_id = question_id
        and s.current_question_revealed = false
    )
  );

-- 9. Storage policies: restrict yalcit-media uploads & deletions to presenters' own folder
drop policy if exists "Presenters can upload media" on storage.objects;
drop policy if exists "Presenters can delete media" on storage.objects;

create policy "Presenters can upload media"
  on storage.objects for insert
  with check (
    bucket_id = 'yalcit-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'presenter'
    )
  );

create policy "Presenters can delete media"
  on storage.objects for delete
  using (
    bucket_id = 'yalcit-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'presenter'
    )
  );

-- 10. Covering B-tree indexes for all foreign keys
create index if not exists idx_quizzes_presenter_id on public.quizzes (presenter_id);
create index if not exists idx_questions_quiz_sort on public.questions (quiz_id, sort_order);
create index if not exists idx_sessions_quiz_id on public.sessions (quiz_id);
create index if not exists idx_sessions_presenter_id on public.sessions (presenter_id);
create index if not exists idx_sessions_current_question_id on public.sessions (current_question_id);
create index if not exists idx_responses_session_id on public.responses (session_id);
create index if not exists idx_responses_question_id on public.responses (question_id);
create index if not exists idx_responses_user_id on public.responses (user_id);
