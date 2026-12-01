create table if not exists products (
  id text primary key,
  slug text not null unique,
  name text not null,
  summary text not null,
  description text not null,
  price_inr integer not null,
  audience text not null,
  kind text not null,
  silhouette text not null,
  fabric text not null,
  colors jsonb not null,
  sizes jsonb not null,
  motif text not null,
  featured boolean not null default false,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_price_check check (price_inr between 500 and 80000),
  constraint products_audience_check check (audience in ('unisex', 'men', 'women')),
  constraint products_kind_check check (kind in ('harem-pants', 'top')),
  constraint products_status_check check (status in ('draft', 'published'))
);

create index if not exists products_status_idx on products (status);
create index if not exists products_audience_idx on products (audience);
create index if not exists products_kind_idx on products (kind);

create table if not exists orders (
  id text primary key,
  buyer_name text not null,
  email text not null default '',
  phone text not null,
  city text not null,
  note text not null default '',
  items jsonb not null,
  total_inr integer not null,
  created_at timestamptz not null default now(),
  constraint orders_total_check check (total_inr >= 0)
);

insert into products (
  id, slug, name, summary, description, price_inr, audience, kind, silhouette, fabric, colors, sizes, motif, featured, status
) values
(
  '6f1c0a10-0000-4000-8000-000000000001',
  'dune-taper',
  'Dune Taper',
  'Sand handloom cotton with a quiet taper at the ankle.',
  $$A unisex harem with room through the thigh and a cuff that settles on the ankle. The cotton is handloom, matte, and heavy enough to hold a line in the heat. Wear it with the camp shirt or nothing louder than a tank.$$,
  4290, 'unisex', 'harem-pants', 'Tapered cuff', 'Handloom cotton',
  '["Sand","Stone"]'::jsonb, '["XS","S","M","L","XL","XXL"]'::jsonb,
  'dune', true, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000002',
  'courtyard-drop',
  'Courtyard Drop',
  'Stonewashed linen with a low, easy crotch and a full leg.',
  $$The signature drop. Linen washed until the crease forgets itself, then cut so the crotch sits low without pooling. It is the piece the rest of Balsee is built around: unisex, unhurried, and serious about cloth.$$,
  4890, 'unisex', 'harem-pants', 'Drop crotch', 'Stonewashed linen',
  '["Olive","Undyed"]'::jsonb, '["XS","S","M","L","XL","XXL"]'::jsonb,
  'olive', true, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000003',
  'sail-wide',
  'Sail Wide',
  'Fluid viscose that opens like a sail from hip to hem.',
  $$A wide harem for movement. Viscose takes the drape further than cotton, so the leg swings when you walk and goes quiet when you stop. Unisex, with a soft cuff that keeps the volume from running away.$$,
  4590, 'unisex', 'harem-pants', 'Wide sail', 'Fluid viscose',
  '["Monsoon","Ink"]'::jsonb, '["XS","S","M","L","XL","XXL"]'::jsonb,
  'monsoon', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000004',
  'noon-crop',
  'Noon Crop',
  'Khadi cropped above the ankle, elastic where it matters.',
  $$Shorter than the full harem, still generous through the seat. Khadi cotton has a dry hand and a little slub. The crop is the warm-weather answer when a long cuff feels like too much cloth.$$,
  3990, 'unisex', 'harem-pants', 'Cropped', 'Khadi cotton',
  '["Ivory","Sand"]'::jsonb, '["XS","S","M","L","XL","XXL"]'::jsonb,
  'ivory', true, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000005',
  'ink-high-rise',
  'Ink High Rise',
  'A higher waist in cupro, cut for women, ink blue.',
  $$Cupro hangs closer to silk than to cotton. This high rise sits at the natural waist, then releases into a harem leg. The ink dye is even, the hand is cool, and the piece is cut on a women's block.$$,
  4690, 'women', 'harem-pants', 'High rise', 'Cupro',
  '["Ink","Stone"]'::jsonb, '["XS","S","M","L","XL"]'::jsonb,
  'indigo', true, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000006',
  'saffron-pleat',
  'Saffron Pleat',
  'Fine pleats through the hip, then a harem release.',
  $$Pleats give the front a pressed start. Past the hip the leg remembers it is a harem: full, then gathered. Viscose in saffron, cut for women who want colour without a print.$$,
  4490, 'women', 'harem-pants', 'Pleated', 'Fluid viscose',
  '["Saffron","Sand"]'::jsonb, '["XS","S","M","L","XL"]'::jsonb,
  'saffron', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000007',
  'harbor-taper',
  'Harbor Taper',
  'A men''s taper in undyed handloom, straighter through the seat.',
  $$The men's block keeps a longer rise and a cleaner seat, then uses the same ankle taper as Dune. Handloom cotton, undyed, with a brass warmth once it has been in the sun.$$,
  4190, 'men', 'harem-pants', 'Tapered cuff', 'Handloom cotton',
  '["Undyed","Brass"]'::jsonb, '["S","M","L","XL","XXL"]'::jsonb,
  'brass', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000008',
  'monsoon-drop',
  'Monsoon Drop',
  'Linen drop-crotch on the men''s block, deep monsoon green.',
  $$Room where a trouser usually argues with you. The drop is low, the linen is stonewashed, and the colour is the green of a wet courtyard. Cut for men, easy over a camp shirt.$$,
  4390, 'men', 'harem-pants', 'Drop crotch', 'Stonewashed linen',
  '["Monsoon","Black"]'::jsonb, '["S","M","L","XL","XXL"]'::jsonb,
  'monsoon', true, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000009',
  'clay-wide',
  'Clay Wide',
  'Wide-sail linen in clay, cut for women.',
  $$The wide sail on a women's high-enough rise. Stonewashed linen in clay, full from the hip, finished with a narrow cuff so the hem stays put on a scooter or a studio floor.$$,
  4790, 'women', 'harem-pants', 'Wide sail', 'Stonewashed linen',
  '["Clay","Sand"]'::jsonb, '["XS","S","M","L","XL"]'::jsonb,
  'clay', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000010',
  'studio-tank',
  'Studio Tank',
  'A long tank in ivory handloom, armhole cut close.',
  $$The top that disappears under the volume of a harem and still looks considered alone. Handloom cotton, a deep armhole, a hem that covers the waistband. Cut for women.$$,
  2290, 'women', 'top', 'Tank', 'Handloom cotton',
  '["Ivory","Undyed"]'::jsonb, '["XS","S","M","L","XL"]'::jsonb,
  'ivory', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000011',
  'camp-collar',
  'Camp Collar',
  'An open-collar shirt in sand cotton, cut for men.',
  $$Camp collar, one chest pocket, sleeves that end on the forearm. The cotton matches Dune Taper so a shirt and a harem can read as one cloth. No lining, no shine.$$,
  3290, 'men', 'top', 'Camp shirt', 'Handloom cotton',
  '["Sand","Undyed"]'::jsonb, '["S","M","L","XL","XXL"]'::jsonb,
  'dune', true, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000012',
  'boxy-knit',
  'Boxy Knit',
  'A square unisex jersey top with a dry hand.',
  $$Not a t-shirt. The body is boxy, the shoulder is dropped a finger's width, and the jersey is compact enough to sit over high-rise harems without clinging. Unisex.$$,
  2790, 'unisex', 'top', 'Boxy', 'Cotton jersey',
  '["Olive","Black"]'::jsonb, '["XS","S","M","L","XL","XXL"]'::jsonb,
  'olive', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000013',
  'wrap-top',
  'Wrap Top',
  'Cupro wrap with a true tie, cut for women.',
  $$A short wrap in the same cupro family as Ink High Rise. The tie is a tie, not a fake knot. It closes over the waistband of a harem and leaves the collarbone bare.$$,
  3490, 'women', 'top', 'Wrap', 'Cupro',
  '["Clay","Saffron"]'::jsonb, '["XS","S","M","L","XL"]'::jsonb,
  'clay', false, 'published'
),
(
  '6f1c0a10-0000-4000-8000-000000000014',
  'air-tunic',
  'Air Tunic',
  'A khadi tunic long enough to layer over every harem.',
  $$Side slits, a straight body, and khadi that breathes. Unisex, and long enough that a full harem leg starts below the hem. The piece to publish a new colour in, when the studio is ready.$$,
  3190, 'unisex', 'top', 'Tunic', 'Khadi cotton',
  '["Brass","Ivory"]'::jsonb, '["XS","S","M","L","XL","XXL"]'::jsonb,
  'brass', false, 'published'
);
