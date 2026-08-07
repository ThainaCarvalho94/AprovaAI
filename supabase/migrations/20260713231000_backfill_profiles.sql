-- Backfill: usuários criados antes do schema não tinham profiles/settings/goals.
-- Sem profiles, user_subjects falha por FK e o dashboard não carrega.

insert into public.profiles (id, full_name, avatar_url)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(u.email, 'estudante'), '@', 1),
    'Estudante'
  ),
  nullif(u.raw_user_meta_data ->> 'avatar_url', '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;

insert into public.user_settings (user_id)
select u.id
from auth.users u
left join public.user_settings s on s.user_id = u.id
where s.user_id is null;

insert into public.user_goals (user_id)
select u.id
from auth.users u
left join public.user_goals g on g.user_id = u.id
where g.user_id is null;
