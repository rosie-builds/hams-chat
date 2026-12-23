-- ═══════════════════════════════════════════════════════════════
--  همس — بيانات البداية (شغّله بعد schema.sql)
--  محتاج حسابين. أسهل وأضمن طريقة:
--    Supabase → Authentication → Users → Add user (اعمل اتنين، وفعّل Email confirmed)
--  أو شغّل الجزء الأول تحت عشان ينشئهم بالباسورد اللي انت تختاره.
-- ═══════════════════════════════════════════════════════════════

-- ── الجزء 1 (اختياري): حسابين جاهزين ──
-- غيّر الباسوردات قبل التشغيل.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values
  ('00000000-0000-0000-0000-000000000000','11111111-1111-1111-1111-111111111111','authenticated','authenticated',
   'mo@hams.app', extensions.crypt('hams-123456', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"display_name":"Mo"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000','22222222-2222-2222-2222-222222222222','authenticated','authenticated',
   'nitro@hams.app', extensions.crypt('hams-123456', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"display_name":"Nitro"}', now(), now(), '', '', '', '')
on conflict (id) do nothing;

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'mo@hams.app',
   '{"sub":"11111111-1111-1111-1111-111111111111","email":"mo@hams.app","email_verified":true}', 'email', now(), now(), now()),
  (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'nitro@hams.app',
   '{"sub":"22222222-2222-2222-2222-222222222222","email":"nitro@hams.app","email_verified":true}', 'email', now(), now(), now())
on conflict do nothing;

-- ── الجزء 2: محادثة فيها رسائل بين أول حسابين ──
do $$
declare a uuid; b uuid; conv uuid;
begin
  select id into a from public.profiles order by created_at limit 1;
  select id into b from public.profiles where id <> a order by created_at limit 1;

  if a is null or b is null then
    raise notice 'محتاج حسابين الأول — اعملهم من Authentication → Users';
    return;
  end if;

  select cm1.conversation_id into conv
    from public.conversation_members cm1
    join public.conversation_members cm2 on cm2.conversation_id = cm1.conversation_id and cm2.user_id = b
   where cm1.user_id = a
   limit 1;

  if conv is null then
    insert into public.conversations (kind, created_by) values ('direct', a) returning id into conv;
    insert into public.conversation_members (conversation_id, user_id) values (conv, a), (conv, b);
  end if;

  insert into public.messages (conversation_id, sender_id, kind, body, created_at, read_at) values
    (conv, a, 'text', 'مساء النور',                     now() - interval '1 day 2 hours',  now()),
    (conv, b, 'text', 'مساء الفل يا محمد، عامل إيه؟',    now() - interval '1 day 2 hours',  now()),
    (conv, a, 'text', 'تمام، جاهز نبدأ بكرة الصبح',      now() - interval '1 day 1 hour',   now()),
    (conv, b, 'text', 'خلاص، متفقين كده 👍',             now() - interval '3 hours',        now()),
    (conv, a, 'text', 'هبعتلك النسخة المعدلة كمان شوية', now() - interval '2 hours',        null);

  raise notice 'تم — المحادثة %', conv;
end $$;
