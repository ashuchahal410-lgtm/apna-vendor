create extension if not exists pgcrypto;

create table if not exists public.app_users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_app_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.app_users(id, role)
  values (new.id, 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_app_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.app_users
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create table if not exists public.vendor_profiles (
  id uuid primary key default gen_random_uuid(),
  demo_key integer unique not null,
  name text not null,
  owner_name text not null,
  category text not null,
  icon text not null,
  phone text,
  email text,
  address text,
  latitude double precision,
  longitude double precision,
  available boolean not null default true,
  price text,
  operating_hours text,
  moving boolean not null default false,
  blocked_at timestamptz,
  blocked_reason text,
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  demo_key integer references public.vendor_profiles(demo_key) on delete set null,
  author_name text not null default 'Guest',
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 3 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  demo_key integer references public.vendor_profiles(demo_key) on delete set null,
  reason text not null check (char_length(reason) between 3 and 1000),
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.app_users enable row level security;
alter table public.vendor_profiles enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;

drop policy if exists "app_users own record" on public.app_users;
create policy "app_users own record" on public.app_users
  for select to authenticated
  using (id = auth.uid());

drop policy if exists "public profiles" on public.vendor_profiles;
create policy "public profiles" on public.vendor_profiles
  for select to anon, authenticated
  using (blocked_at is null);

drop policy if exists "admins list profiles" on public.vendor_profiles;
create policy "admins list profiles" on public.vendor_profiles
  for select to authenticated
  using (public.is_admin());

drop policy if exists "admins block profiles" on public.vendor_profiles;
create policy "admins block profiles" on public.vendor_profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins delete profiles" on public.vendor_profiles;
create policy "admins delete profiles" on public.vendor_profiles
  for delete to authenticated
  using (public.is_admin());

drop policy if exists "public submit reviews" on public.reviews;
create policy "public submit reviews" on public.reviews
  for insert to anon, authenticated
  with check (rating between 1 and 5 and char_length(comment) between 3 and 1000);

drop policy if exists "admins read reviews" on public.reviews;
create policy "admins read reviews" on public.reviews
  for select to authenticated
  using (public.is_admin());

drop policy if exists "public submit reports" on public.reports;
create policy "public submit reports" on public.reports
  for insert to anon, authenticated
  with check (char_length(reason) between 3 and 1000);

drop policy if exists "admins read reports" on public.reports;
create policy "admins read reports" on public.reports
  for select to authenticated
  using (public.is_admin());

drop policy if exists "admins update reports" on public.reports;
create policy "admins update reports" on public.reports
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.block_vendor_profile(p_demo_key integer, p_blocked boolean, p_reason text default null)
returns public.vendor_profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  updated public.vendor_profiles;
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  update public.vendor_profiles
  set blocked_at = case when p_blocked then now() else null end,
      blocked_reason = case when p_blocked then nullif(trim(p_reason), '') else null end,
      updated_at = now()
  where demo_key = p_demo_key
  returning * into updated;

  if updated.id is null then
    raise exception 'vendor profile not found';
  end if;

  return updated;
end;
$$;

create or replace function public.delete_vendor_profile(p_demo_key integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  delete from public.vendor_profiles
  where demo_key = p_demo_key;

  if not found then
    raise exception 'vendor profile not found';
  end if;
end;
$$;

revoke all on function public.delete_vendor_profile(integer) from public;
grant execute on function public.delete_vendor_profile(integer) to authenticated;

revoke all on function public.block_vendor_profile(integer, boolean, text) from public;
grant execute on function public.block_vendor_profile(integer, boolean, text) to authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

insert into public.vendor_profiles (demo_key,name,owner_name,category,icon,phone,email,address,latitude,longitude,available,price,operating_hours,moving)
values
(1,'Sharma Fresh Sabzi','Rakesh Sharma','vegetables','🥦','+91 98765 40001','sharma.fresh@example.demo','Sector 14, near HUDA Market',28.4595,77.0266,true,'₹20–₹100','6:00 AM – 10:00 PM',false),
(2,'Meena Phalwala','Meena Devi','fruits','🍎','+91 98765 40002','meena.fruits@example.demo','Old Railway Road',28.4621,77.0302,true,'₹30–₹150','7:00 AM – 8:00 PM',true),
(3,'Mochi Ram Lal','Ram Lal','cobbler','👞','+91 98765 40003','ramlal.mochi@example.demo','Sector 15 market',28.4548,77.0318,true,'₹30–₹200','9:00 AM – 7:00 PM',false),
(4,'Gurgaon Momos Corner','Suresh Kumar','street-food','🥟','+91 98765 40004','momos.corner@example.demo','Sector 12 chowk',28.4567,77.0208,true,'₹20–₹100','4:00 PM – 11:00 PM',false),
(5,'Kuldeep Fruit Cart','Kuldeep Singh','fruits','🍊','+91 98765 40005','kuldeep.fruits@example.demo','Sushant Lok',28.4662,77.0218,false,'₹30–₹140','6:30 AM – 9:00 PM',true),
(6,'Chai & Pakoda Junction','Bablu Yadav','tea','☕','+91 98765 40006','bablu.chai@example.demo','Sector 15 bus stand',28.4518,77.0362,true,'₹10–₹80','7:00 AM – 9:30 PM',false),
(7,'Goyal Sabzi Centre','Pawan Goyal','vegetables','🥬','+91 98765 40007','goyal.sabzi@example.demo','Sector 14 Dayal Market',28.4608,77.0381,true,'₹25–₹120','6:30 AM – 9:30 PM',false),
(8,'Kisan Hari Sabzi','Mohan Lal','vegetables','🫛','+91 98765 40008','kisan.hari@example.demo','Sector 16 roadside',28.4658,77.0338,false,'₹20–₹90','7:00 AM – 8:00 PM',true),
(9,'Ritu Fruit House','Ritu Sharma','fruits','🍉','+91 98765 40009','ritu.fruit@example.demo','Sector 12, Bhim Nagar',28.4498,77.0241,true,'₹40–₹180','8:00 AM – 9:00 PM',false),
(10,'Janta Mochi Shop','Vijay Kumar','cobbler','👢','+91 98765 40010','janta.mochi@example.demo','Civil Lines chowk',28.4526,77.0169,true,'₹40–₹220','10:00 AM – 8:00 PM',false),
(11,'Nanu Chain & Zip Repair','Nanu Khan','zip-lock','🔗','+91 98765 40011','nanu.repair@example.demo','Sector 15 Market',28.4579,77.0345,true,'₹30–₹150','9:00 AM – 8:00 PM',false),
(12,'Mobile Zipwala','Imran Sheikh','zip-lock','🧷','+91 98765 40012','imran.zip@example.demo','Sohna Road',28.4674,77.0277,true,'₹20–₹120','10:00 AM – 7:30 PM',true),
(13,'Suraj Bartan Repair','Suraj Prakash','utensils','🍲','+91 98765 40013','suraj.bartan@example.demo','Rajiv Nagar',28.4632,77.0182,true,'₹50–₹300','9:00 AM – 6:30 PM',false),
(14,'Kalaiya Metal Mender','Shiv Ram','utensils','🥘','+91 98765 40014','shiv.metal@example.demo','Old Gurugram',28.4511,77.0404,false,'₹80–₹350','10:00 AM – 6:00 PM',false),
(15,'Neha Boutique Tailor','Neha Sharma','tailor','🧵','+91 98765 40015','neha.tailor@example.demo','Sector 14 Shopping Lane',28.4494,77.0332,true,'₹100–₹800','9:30 AM – 8:00 PM',false),
(16,'Rafiq Tailoring Point','Rafiq Ahmed','tailor','✂️','+91 98765 40016','rafiq.tailor@example.demo','Shivaji Nagar',28.4638,77.0242,true,'₹80–₹700','10:00 AM – 9:00 PM',false),
(17,'Desi Cycle Works','Ajay Kumar','cycle','🚲','+91 98765 40017','ajay.cycle@example.demo','Near Gurgaon Bus Stand',28.4584,77.0228,true,'₹50–₹500','8:00 AM – 8:00 PM',false),
(18,'Soni Cycle Mechanic','Gopal Soni','cycle','🛠️','+91 98765 40018','gopal.cycle@example.demo','Sector 17 Road',28.4681,77.0327,true,'₹40–₹450','9:00 AM – 7:00 PM',true),
(19,'Sharma Electric Works','Deepak Sharma','electrical','⚡','+91 98765 40019','deepak.electric@example.demo','Sector 15 Part 1',28.4557,77.0271,true,'₹150–₹1,500','8:00 AM – 9:00 PM',false),
(20,'Gurugram Wireman','Arjun Yadav','electrical','🔌','+91 98765 40020','arjun.wire@example.demo','Jacobpura',28.4604,77.0412,true,'₹100–₹1,200','7:30 AM – 8:30 PM',true),
(21,'Dilli Hatti Chaat','Sunny Gupta','street-food','🥙','+91 98765 40021','sunny.chaat@example.demo','Sector 14 Park',28.4646,77.0201,true,'₹30–₹150','3:00 PM – 10:30 PM',true),
(22,'Raju Kachori Wala','Raju Verma','street-food','🫓','+91 98765 40022','raju.kachori@example.demo','Old DLF Colony',28.4479,77.0288,false,'₹20–₹100','8:00 AM – 12:00 PM',false),
(23,'Anand General Store','Anand Bansal','general','🛒','+91 98765 40023','anand.store@example.demo','Sector 14 Market',28.4612,77.0294,true,'₹10–₹500','7:00 AM – 10:00 PM',false),
(24,'Gaonwala Fresh Milk','Dinesh Jat','milk','🥛','+91 98765 40024','dinesh.milk@example.demo','Sector 15 Extension',28.4535,77.0391,true,'₹25–₹120','5:30 AM – 9:00 AM',true)
on conflict (demo_key) do nothing;
