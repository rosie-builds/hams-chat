-- ═══════════════════════════════════════════════════════════════
--  همس (Hams) — Supabase schema كامل
--  شغّله مرة واحدة: Supabase Dashboard → SQL Editor → New query → الصق → Run
--  بيعمل: الجداول + الـRLS + الترجرز + الفيو + الريل تايم + مخزن الملفات
-- ═══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto with schema extensions;

-- ─────────── الملفات الشخصية ───────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'مستخدم',
  avatar_url   text,
  about        text default '',
  last_seen    timestamptz not null default now(),
  push_enabled boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ─────────── المحادثات (1:1) ───────────
create table if not exists public.conversations (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null default 'direct' check (kind in ('direct', 'saved')),
  title           text,
  created_by      uuid references auth.users(id) on delete set null,
  last_message_at timestamptz default now(),
  created_at      timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  joined_at       timestamptz not null default now(),
  last_read_at    timestamptz default 'epoch',
  muted           boolean not null default false,
  primary key (conversation_id, user_id)
);

-- ─────────── الرسائل ───────────
create table if not exists public.messages (
  id                uuid primary key default gen_random_uuid(),
  conversation_id   uuid not null references public.conversations(id) on delete cascade,
  sender_id         uuid not null references auth.users(id) on delete cascade,
  kind              text not null default 'text' check (kind in ('text', 'image', 'video', 'voice', 'gif', 'file')),
  body              text default '',
  media_url         text,
  media_path        text,
  media_name        text,
  media_mime        text,
  media_bytes       bigint,
  media_duration_ms integer,
  media_width       integer,
  media_height      integer,
  reply_to          uuid references public.messages(id) on delete set null,
  read_at           timestamptz,
  edited_at         timestamptz,
  deleted_at        timestamptz,
  created_at        timestamptz not null default now()
);

create index if not exists messages_conv_created_idx on public.messages (conversation_id, created_at desc);
create index if not exists messages_unread_idx on public.messages (conversation_id) where read_at is null;

-- ─────────── إشعارات القراءة (لكل رسالة) ───────────
create table if not exists public.read_receipts (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  read_at    timestamptz not null default now(),
  primary key (message_id, user_id)
);

-- ─────────── مؤشر «بيكتب» ───────────
create table if not exists public.typing_presence (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  is_typing       boolean not null default false,
  updated_at      timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

-- ─────────── ترجرز ───────────

-- 1) إنشاء بروفايل تلقائي مع كل حساب جديد
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', split_part(coalesce(new.email,'مستخدم'), '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) تحديث آخر رسالة + تعليم المرسل مقروءًا لرسالته
create or replace function public.on_message_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  insert into public.read_receipts (message_id, user_id, read_at) values (new.id, new.sender_id, new.created_at)
    on conflict (message_id, user_id) do nothing;
  return new;
end $$;

drop trigger if exists on_message_created on public.messages;
create trigger on_message_created after insert on public.messages
  for each row execute function public.on_message_insert();

-- 3) آخر ظهور
create or replace function public.touch_last_seen()
returns void language sql security definer set search_path = public as $$
  update public.profiles set last_seen = now() where id = auth.uid();
$$;

-- ─────────── دوال العميل ───────────

-- تعليم المحادثة كمقروءة (رسائل + receipts + last_read_at)
create or replace function public.mark_conversation_read(p_conversation uuid)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from public.conversation_members where conversation_id = p_conversation and user_id = uid) then
    raise exception 'not_a_member';
  end if;

  update public.conversation_members
     set last_read_at = now()
   where conversation_id = p_conversation and user_id = uid;

  insert into public.read_receipts (message_id, user_id, read_at)
    select m.id, uid, now()
      from public.messages m
     where m.conversation_id = p_conversation and m.sender_id <> uid
    on conflict (message_id, user_id) do update set read_at = excluded.read_at;

  update public.messages
     set read_at = now()
   where conversation_id = p_conversation and sender_id <> uid and read_at is null;
end $$;

-- فتح/إنشاء محادثة 1:1 مع شخص
create or replace function public.start_direct_conversation(p_peer uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); conv uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if p_peer = uid then
    select cm.conversation_id into conv
      from public.conversation_members cm
     where cm.user_id = uid
       and (select count(*) from public.conversation_members x where x.conversation_id = cm.conversation_id) = 1
     limit 1;
    if conv is not null then return conv; end if;
    insert into public.conversations (kind, title, created_by) values ('saved', 'ملاحظاتي', uid) returning id into conv;
    insert into public.conversation_members (conversation_id, user_id) values (conv, uid);
    return conv;
  end if;

  select cm1.conversation_id into conv
    from public.conversation_members cm1
    join public.conversation_members cm2 on cm2.conversation_id = cm1.conversation_id and cm2.user_id = p_peer
   where cm1.user_id = uid
     and (select count(*) from public.conversation_members x where x.conversation_id = cm1.conversation_id) = 2
   limit 1;

  if conv is not null then return conv; end if;

  insert into public.conversations (kind, created_by) values ('direct', uid) returning id into conv;
  insert into public.conversation_members (conversation_id, user_id) values (conv, uid), (conv, p_peer);
  return conv;
end $$;

-- ─────────── فيو جاهز لقائمة المحادثات ───────────
create or replace view public.conversation_overview
with (security_invoker = true) as
select
  cm.user_id,
  m.conversation_id,
  m.sender_id            as peer_id,
  p.display_name,
  p.avatar_url,
  p.about,
  p.last_seen,
  lm.body                as last_message_body,
  lm.kind                as last_message_kind,
  lm.sender_id           as last_message_sender,
  lm.created_at          as last_message_at,
  (select count(*) from public.messages x
    where x.conversation_id = m.conversation_id
      and x.sender_id <> cm.user_id
      and x.created_at > coalesce(cm.last_read_at, 'epoch'::timestamptz)) as unread_count
from public.conversation_members cm
join public.conversation_members m
  on m.conversation_id = cm.conversation_id and m.user_id <> cm.user_id
join public.profiles p on p.id = m.sender_id
left join lateral (
  select ms.body, ms.kind, ms.sender_id, ms.created_at
    from public.messages ms
   where ms.conversation_id = cm.conversation_id
   order by ms.created_at desc
   limit 1
) lm on true;

-- ─────────── RLS ───────────
alter table public.profiles           enable row level security;
alter table public.conversations      enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages           enable row level security;
alter table public.read_receipts      enable row level security;
alter table public.typing_presence    enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());

drop policy if exists "conversations member read" on public.conversations;
create policy "conversations member read" on public.conversations for select to authenticated using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = id and cm.user_id = auth.uid())
);
drop policy if exists "conversations create" on public.conversations;
create policy "conversations create" on public.conversations for insert to authenticated with check (created_by = auth.uid());

drop policy if exists "members read" on public.conversation_members;
create policy "members read" on public.conversation_members for select to authenticated using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid())
);
drop policy if exists "members insert self" on public.conversation_members;
create policy "members insert self" on public.conversation_members for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "members update self" on public.conversation_members;
create policy "members update self" on public.conversation_members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "members delete self" on public.conversation_members;
create policy "members delete self" on public.conversation_members for delete to authenticated using (user_id = auth.uid());

drop policy if exists "messages member read" on public.messages;
create policy "messages member read" on public.messages for select to authenticated using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = messages.conversation_id and cm.user_id = auth.uid())
);
drop policy if exists "messages send own" on public.messages;
create policy "messages send own" on public.messages for insert to authenticated with check (
  sender_id = auth.uid()
  and exists (select 1 from public.conversation_members cm where cm.conversation_id = messages.conversation_id and cm.user_id = auth.uid())
);
drop policy if exists "messages update own" on public.messages;
create policy "messages update own" on public.messages for update to authenticated using (sender_id = auth.uid()) with check (sender_id = auth.uid());
drop policy if exists "messages delete own" on public.messages;
create policy "messages delete own" on public.messages for delete to authenticated using (sender_id = auth.uid());

drop policy if exists "receipts member read" on public.read_receipts;
create policy "receipts member read" on public.read_receipts for select to authenticated using (
  exists (
    select 1 from public.messages m
    join public.conversation_members cm on cm.conversation_id = m.conversation_id
    where m.id = read_receipts.message_id and cm.user_id = auth.uid()
  )
);
drop policy if exists "receipts insert own" on public.read_receipts;
create policy "receipts insert own" on public.read_receipts for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "receipts update own" on public.read_receipts;
create policy "receipts update own" on public.read_receipts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "typing member read" on public.typing_presence;
create policy "typing member read" on public.typing_presence for select to authenticated using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = typing_presence.conversation_id and cm.user_id = auth.uid())
);
drop policy if exists "typing write own" on public.typing_presence;
create policy "typing write own" on public.typing_presence for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "typing update own" on public.typing_presence;
create policy "typing update own" on public.typing_presence for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ─────────── Realtime ───────────
do $$
begin
  begin
    alter publication supabase_realtime add table public.messages;
  exception when duplicate_object then null; end;
  begin
    alter publication supabase_realtime add table public.typing_presence;
  exception when duplicate_object then null; end;
  begin
    alter publication supabase_realtime add table public.read_receipts;
  exception when duplicate_object then null; end;
  begin
    alter publication supabase_realtime add table public.conversation_members;
  exception when duplicate_object then null; end;
end $$;

-- ─────────── مخزن الملفات (صور / فيديو / فويس / GIF / ملفات) ───────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-media', 'chat-media', true, 52428800,
  array['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm','video/quicktime','audio/webm','audio/mpeg','audio/mp4','audio/ogg','application/pdf','text/plain','application/zip'])
on conflict (id) do update set public = true, file_size_limit = 52428800;

-- المسار لازم يبدأ بـ conversation_id: chat-media/<conversation_id>/<user_id>/<file>
drop policy if exists "chat media read" on storage.objects;
create policy "chat media read" on storage.objects for select using (bucket_id = 'chat-media');

drop policy if exists "chat media upload by members" on storage.objects;
create policy "chat media upload by members" on storage.objects for insert to authenticated with check (
  bucket_id = 'chat-media'
  and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id::text = (storage.foldername(name))[1]
      and cm.user_id = auth.uid()
  )
);

drop policy if exists "chat media delete own" on storage.objects;
create policy "chat media delete own" on storage.objects for delete to authenticated using (
  bucket_id = 'chat-media' and (storage.foldername(name))[2] = auth.uid()::text
);

-- ─────────── صلاحيات الدوال ───────────
grant execute on function public.mark_conversation_read(uuid) to authenticated;
grant execute on function public.start_direct_conversation(uuid) to authenticated;
grant execute on function public.touch_last_seen() to authenticated;
