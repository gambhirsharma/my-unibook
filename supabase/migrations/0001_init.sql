-- MyUniBook Phase 1 schema: profiles, universities, listings, listing images,
-- contact messages, storage buckets, and RLS policies.

-- ─────────────────────────────────────────────────────────────────────────
-- Extensions
-- ─────────────────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────
create type public.seller_type as enum ('individual', 'store');
create type public.listing_condition as enum ('new', 'used', 'worn_out');
create type public.listing_price_type as enum ('fixed', 'negotiable');
create type public.listing_type as enum ('sale', 'donation');
create type public.listing_status as enum ('active', 'sold', 'removed');

-- ─────────────────────────────────────────────────────────────────────────
-- Profiles (1:1 with auth.users)
-- ─────────────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  full_name text,
  phone text,
  address text,
  avatar_url text,
  seller_type public.seller_type not null default 'individual',
  bio text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Full row (incl. phone/address) is only selectable by authenticated users.
-- Anonymous visitors use the public_profiles view below instead, which
-- excludes contact details (mirrors the original site's "login to view
-- phone" gating).
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Public view: safe subset of profile columns, readable by anyone.
create view public.public_profiles
  with (security_invoker = true) as
select id, username, full_name, avatar_url, seller_type, bio, created_at
from public.profiles;

grant select on public.public_profiles to anon, authenticated;

-- Auto-create a profile row whenever a new auth user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
  candidate_username text;
  suffix int := 0;
begin
  base_username := lower(regexp_replace(split_part(new.email, '@', 1), '[^a-zA-Z0-9_]', '', 'g'));
  if base_username = '' then
    base_username := 'user';
  end if;

  candidate_username := base_username;
  while exists (select 1 from public.profiles where username = candidate_username) loop
    suffix := suffix + 1;
    candidate_username := base_username || suffix::text;
  end loop;

  insert into public.profiles (id, username, full_name)
  values (new.id, candidate_username, new.raw_user_meta_data ->> 'full_name');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────
-- Universities (listing categories)
-- ─────────────────────────────────────────────────────────────────────────
create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  created_at timestamptz not null default now()
);

alter table public.universities enable row level security;

create policy "universities_select_all"
  on public.universities for select
  to anon, authenticated
  using (true);

insert into public.universities (name, slug) values
  ('University of Rome Tor Vergata', 'university-of-rome-tor-vergata'),
  ('Sapienza University of Rome', 'sapienza-university-of-rome'),
  ('Roma Tre University', 'roma-tre-university'),
  ('LUISS University', 'luiss-university'),
  ('University of Cassino', 'university-of-cassino');

-- ─────────────────────────────────────────────────────────────────────────
-- Listings (books for sale or donation)
-- ─────────────────────────────────────────────────────────────────────────
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  university_id uuid references public.universities (id) on delete set null,
  title text not null,
  slug text not null unique,
  description text,
  price_cents integer not null default 0,
  price_type public.listing_price_type not null default 'fixed',
  condition public.listing_condition not null default 'used',
  listing_type public.listing_type not null default 'sale',
  status public.listing_status not null default 'active',
  tags text[] not null default '{}',
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint donation_is_free check (listing_type <> 'donation' or price_cents = 0)
);

create index listings_status_idx on public.listings (status);
create index listings_university_idx on public.listings (university_id);
create index listings_seller_idx on public.listings (seller_id);
create index listings_tags_idx on public.listings using gin (tags);

alter table public.listings enable row level security;

create policy "listings_select_active_or_own"
  on public.listings for select
  to anon, authenticated
  using (status = 'active' or seller_id = auth.uid());

create policy "listings_insert_own"
  on public.listings for insert
  to authenticated
  with check (seller_id = auth.uid());

create policy "listings_update_own"
  on public.listings for update
  to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid());

create policy "listings_delete_own"
  on public.listings for delete
  to authenticated
  using (seller_id = auth.uid());

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- Lets any visitor bump the view counter without granting general update
-- rights on other people's listings (RLS otherwise restricts updates to the
-- owning seller).
create function public.increment_listing_views(listing_slug text)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.listings
  set views = views + 1
  where slug = listing_slug and status = 'active';
end;
$$;

grant execute on function public.increment_listing_views(text) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- Listing images
-- ─────────────────────────────────────────────────────────────────────────
create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  storage_path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index listing_images_listing_idx on public.listing_images (listing_id);

alter table public.listing_images enable row level security;

create policy "listing_images_select_all"
  on public.listing_images for select
  to anon, authenticated
  using (true);

create policy "listing_images_insert_own"
  on public.listing_images for insert
  to authenticated
  with check (
    exists (
      select 1 from public.listings l
      where l.id = listing_id and l.seller_id = auth.uid()
    )
  );

create policy "listing_images_delete_own"
  on public.listing_images for delete
  to authenticated
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id and l.seller_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────────────────────
-- Contact messages (from the public /contact form)
-- ─────────────────────────────────────────────────────────────────────────
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "contact_messages_insert_anyone"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

-- ─────────────────────────────────────────────────────────────────────────
-- Storage buckets
-- ─────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true), ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

-- Files are stored under "<user_id>/<filename>" so ownership = path prefix.
create policy "avatars_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

create policy "avatars_owner_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars_owner_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars_owner_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "listing_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'listing-images');

create policy "listing_images_owner_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "listing_images_owner_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "listing_images_owner_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);
