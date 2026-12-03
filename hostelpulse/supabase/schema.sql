-- Run this SQL in your Supabase Project -> SQL Editor

-- 1. Dish Ratings (per device per dish)
create table if not exists dish_ratings (
  id uuid default gen_random_uuid() primary key,
  dish_id text not null,
  device_id text not null,
  stars int check (stars >= 0 and stars <= 5) default 0,
  tags text[] default '{}',
  photo_url text,
  created_at timestamptz default now(),
  unique(dish_id, device_id)
);

-- 2. User Dish Suggestions
create table if not exists dish_suggestions (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  votes int default 1,
  created_at timestamptz default now()
);

-- 3. Complaints
create table if not exists complaints (
  id uuid default gen_random_uuid() primary key,
  category text not null,
  title text not null,
  body text default '',
  location text default 'Hostel',
  photo_url text,
  votes int default 1,
  status text default 'seen',
  created_at timestamptz default now()
);

-- 4. NGL Anonymous Chat Messages
create table if not exists ngl_messages (
  id uuid default gen_random_uuid() primary key,
  alias text not null,
  text text default '',
  photo_url text,
  reactions jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- 5. Noticeboard
create table if not exists notices (
  id uuid default gen_random_uuid() primary key,
  tag text not null,
  title text not null,
  body text default '',
  photo_url text,
  created_at timestamptz default now()
);

-- 6. Lost & Found
create table if not exists lost_found (
  id uuid default gen_random_uuid() primary key,
  type text not null,
  name text not null,
  loc text default 'Hostel',
  details text default '',
  img_url text,
  claimed boolean default false,
  created_at timestamptz default now()
);

-- 7. App Reviews
create table if not exists app_reviews (
  id uuid default gen_random_uuid() primary key,
  rating int check (rating >= 1 and rating <= 5) not null,
  text text not null,
  created_at timestamptz default now()
);

-- 8. Downloadable App Upvotes (1 per device)
create table if not exists app_upvotes (
  device_id text primary key,
  created_at timestamptz default now()
);

-- 9. App Config (dynamic menu, hostel access code, etc.)
create table if not exists app_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- Enable Row Level Security (RLS) with open anonymous policies for hostel students
alter table dish_ratings enable row level security;
alter table dish_suggestions enable row level security;
alter table complaints enable row level security;
alter table ngl_messages enable row level security;
alter table notices enable row level security;
alter table lost_found enable row level security;
alter table app_reviews enable row level security;
alter table app_upvotes enable row level security;
alter table app_config enable row level security;

create policy "Public read/write dish_ratings" on dish_ratings for all using (true) with check (true);
create policy "Public read/write dish_suggestions" on dish_suggestions for all using (true) with check (true);
create policy "Public read/write complaints" on complaints for all using (true) with check (true);
create policy "Public read/write ngl_messages" on ngl_messages for all using (true) with check (true);
create policy "Public read/write notices" on notices for all using (true) with check (true);
create policy "Public read/write lost_found" on lost_found for all using (true) with check (true);
create policy "Public read/write app_reviews" on app_reviews for all using (true) with check (true);
create policy "Public read/write app_upvotes" on app_upvotes for all using (true) with check (true);
create policy "Public read/write app_config" on app_config for all using (true) with check (true);

-- Enable Realtime for live updates across all students
alter publication supabase_realtime add table dish_ratings, dish_suggestions, complaints, ngl_messages, notices, lost_found, app_reviews, app_upvotes, app_config;

-- Storage bucket for uploaded photos
insert into storage.buckets (id, name, public) values ('hostel-photos', 'hostel-photos', true)
on conflict (id) do nothing;

create policy "Public upload hostel-photos" on storage.objects for insert with check (bucket_id = 'hostel-photos');
create policy "Public read hostel-photos" on storage.objects for select using (bucket_id = 'hostel-photos');
