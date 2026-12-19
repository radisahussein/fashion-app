-- Demo data for the local stack: one person's small wardrobe.
-- Sign in as demo@example.com / wardrobe-demo.
-- Dates are relative to the day the seed runs, so the outfit log always ends yesterday.
-- Pictures live in supabase/seed/ and are uploaded by the CLI from the [storage.buckets] entries in config.toml.

create function pg_temp.demo_id(kind int, n int) returns uuid
language sql immutable as $$
  select (kind || '0000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid
$$;

-- Mirrors what the app stores after an upload: the object's public URL.
create function pg_temp.photo_url(bucket text, id uuid) returns text
language sql immutable as $$
  select 'http://127.0.0.1:54321/storage/v1/object/public/' || bucket || '/'
    || pg_temp.demo_id(0, 1) || '/' || id || '.webp'
$$;

-- Empty strings, not nulls, in the token columns: the auth server cannot read nulls there.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', pg_temp.demo_id(0, 1), 'authenticated', 'authenticated',
  'demo@example.com', extensions.crypt('wardrobe-demo', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', '{}', now() - interval '320 days', now(),
  '', '', '', ''
);

insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
values (
  pg_temp.demo_id(0, 1)::text, pg_temp.demo_id(0, 1),
  jsonb_build_object('sub', pg_temp.demo_id(0, 1)::text, 'email', 'demo@example.com', 'email_verified', true),
  'email', now(), now()
);

insert into clothing_items (id, user_id, name, category, colors, brand, size, date_purchased, notes, photo_url, created_at)
select pg_temp.demo_id(1, n), pg_temp.demo_id(0, 1), name, category, colors::text[], brand, size, purchased::date, notes,
  pg_temp.photo_url('clothing-photos', pg_temp.demo_id(1, n)), now() - make_interval(days => added)
from (values
  (1,  'White cotton tee',        'top',       '{white}',       'Common Thread',   'M',        '2025-03-08', 'Heavyweight cotton; goes with everything.', 300),
  (2,  'Black crew tee',          'top',       '{black}',       'Common Thread',   'M',        '2025-03-08', null,                              299),
  (3,  'Breton stripe top',       'top',       '{navy,cream}',  'Maison Littoral', 'M',        '2024-08-17', null,                              282),
  (4,  'Sage linen shirt',        'top',       '{green}',       'Field & Loom',    'M',        '2025-05-02', 'Iron on low heat.',               251),
  (5,  'Straight-leg jeans',      'bottom',    '{blue}',        'Indigo Works',    'W30 L32',  '2024-11-23', 'Wash inside out, cold.',          290),
  (6,  'Pleated chinos',          'bottom',    '{beige}',       'Field & Loom',    '30',       '2025-05-02', null,                              250),
  (7,  'Black wide-leg trousers', 'bottom',    '{black}',       null,              '30',       '2025-09-14', null,                              90),
  (8,  'Terracotta midi dress',   'dress',     '{orange}',      'Thrifted',        'S',        '2025-07-19', 'Hand wash only.',                 150),
  (9,  'Denim jacket',            'outerwear', '{blue}',        'Indigo Works',    'M',        '2023-10-05', null,                              310),
  (10, 'Camel trench coat',       'outerwear', '{brown}',       'Northbound',      'M',        '2025-10-30', 'Dry clean only.',                 45),
  (11, 'White leather sneakers',  'shoes',     '{white}',       'Court Club',      '42',       '2025-01-20', null,                              305),
  (12, 'Tan penny loafers',       'shoes',     '{brown}',       'Cobbler & Co',    '42',       '2024-12-12', null,                              280),
  (13, 'Black Chelsea boots',     'shoes',     '{black}',       'Cobbler & Co',    '42',       '2025-11-08', null,                              30),
  (14, 'Navy cap',                'accessory', '{navy}',        null,              'One size', null,         null,                              200),
  (15, 'Silver ring',             'accessory', '{silver}',      null,              '18 mm',    null,         'A gift; worn most days.',         240),
  (16, 'Canvas tote bag',         'accessory', '{cream}',       'Local market',    null,       '2025-06-21', null,                              180)
) as v(n, name, category, colors, brand, size, purchased, notes, added);

insert into outfit_logs (id, user_id, worn_date, occasion, rating, notes, photo_url, created_at)
select pg_temp.demo_id(2, n), pg_temp.demo_id(0, 1), current_date - days_ago, occasion, rating, notes,
  case when has_photo then pg_temp.photo_url('outfit-photos', pg_temp.demo_id(2, n)) end,
  (current_date - days_ago) + time '21:00'
from (values
  (1,  14, 'campus',   4, null,                                 true),
  (2,  13, 'work',     5, 'Two compliments on the shirt.',      true),
  (3,  12, 'casual',   4, null,                                 false),
  (4,  11, 'date',     5, 'Dinner out. The dress felt great.',  true),
  (5,  10, 'work',     3, 'Too much black; felt flat.',         false),
  (6,  9,  'campus',   4, null,                                 false),
  (7,  8,  'travel',   5, 'Comfortable for a long train ride.', false),
  (8,  7,  'work',     4, null,                                 true),
  (9,  6,  'festival', 5, 'Perfect for the outdoor stage.',     false),
  (10, 5,  'work',     4, null,                                 false),
  (11, 4,  'casual',   3, 'Easy, but a bit plain.',             false),
  (12, 3,  'formal',   4, 'Engagement dinner.',                 true),
  (13, 2,  'campus',   4, null,                                 false),
  (14, 1,  'casual',   4, 'Errands and coffee.',                true)
) as v(n, days_ago, occasion, rating, notes, has_photo);

insert into outfit_log_items (outfit_log_id, clothing_item_id)
select pg_temp.demo_id(2, n), pg_temp.demo_id(1, unnest(items))
from (values
  (1, '{1,5,11,14}'::int[]), (2, '{4,6,12,15}'), (3, '{3,7,11,16}'), (4, '{8,12,15}'),
  (5, '{2,7,12,15}'), (6, '{4,5,11,14}'), (7, '{2,5,9,11,16}'), (8, '{1,6,12,15}'),
  (9, '{8,9,11,14}'), (10, '{4,7,12}'), (11, '{2,5,11,16}'), (12, '{4,7,12,15}'),
  (13, '{3,6,11,14}'), (14, '{1,7,11,16}')
) as v(n, items);

-- The weekend lookbook breaks its own two-accessory rule on purpose, so the rule warning shows.
insert into lookbooks (id, user_id, name, description, requirements, created_at, updated_at)
select pg_temp.demo_id(3, n), pg_temp.demo_id(0, 1), name, description, requirements::jsonb,
  now() - make_interval(days => added), now() - make_interval(days => added)
from (values
  (1, 'Office smart', 'Polished but comfortable for long workdays.',
      '{"min_accessories": 1, "min_colors": 3, "required_categories": ["top", "bottom", "shoes"]}', 40),
  (2, 'Weekend in the city', 'Relaxed layers for walking all day.',
      '{"min_accessories": 2, "min_colors": 4}', 12)
) as v(n, name, description, requirements, added);

insert into lookbook_items (lookbook_id, clothing_item_id, layer_order)
select pg_temp.demo_id(3, n), pg_temp.demo_id(1, item), position - 1
from (values (1, '{4,6,12,15}'::int[]), (2, '{3,5,9,11,14}')) as v(n, items),
  unnest(items) with ordinality as u(item, position);

insert into laundry_sessions (id, user_id, location_name, start_date, end_date, price, weight_kg, status, notes, created_at)
select pg_temp.demo_id(4, n), pg_temp.demo_id(0, 1), location, current_date - started, current_date - ended,
  price, weight, status, notes, (current_date - started) + time '09:00'
from (values
  (1, 'Corner Laundromat',   10, 8,         14.00, 3.1, 'completed', 'All back, neatly folded.'),
  (2, 'Bubbles Wash & Fold', 2,  null::int, 9.50,  2.4, 'ongoing',   'Ready in three days.')
) as v(n, location, started, ended, price, weight, status, notes);

insert into laundry_items (session_id, clothing_item_id, returned)
select pg_temp.demo_id(4, n), pg_temp.demo_id(1, unnest(items)), returned
from (values (1, '{1,3,6,8}'::int[], true), (2, '{2,4,5}', false)) as v(n, items, returned);
