-- 中职《图形图像处理》课程问卷：匿名答卷表
-- 在 Supabase Dashboard -> SQL Editor 中执行一次。

create table if not exists public.survey_submissions (
  id uuid primary key default gen_random_uuid(),
  survey_type text not null check (survey_type in ('teacher', 'student')),
  answers jsonb not null check (jsonb_typeof(answers) = 'object') check (octet_length(answers::text) <= 30000),
  consent boolean not null default false check (consent = true),
  submitted_at timestamptz not null default now()
);

alter table public.survey_submissions enable row level security;

-- 清除普通访问角色的表权限，再仅开放匿名 INSERT。
revoke all on table public.survey_submissions from public;
revoke all on table public.survey_submissions from anon;
revoke all on table public.survey_submissions from authenticated;
grant insert on table public.survey_submissions to anon;

-- 匿名填写者只能提交合法类型的答卷；没有 SELECT / UPDATE / DELETE 策略。
drop policy if exists "allow_anon_insert_valid_survey" on public.survey_submissions;
create policy "allow_anon_insert_valid_survey"
on public.survey_submissions
for insert
to anon
with check (
  consent = true
  and survey_type in ('teacher', 'student')
  and jsonb_typeof(answers) = 'object'
);

-- 不要为 anon 或 authenticated 创建 SELECT 策略。
-- 管理员通过 Supabase Dashboard 或本地 service_role 导出脚本查看数据。
