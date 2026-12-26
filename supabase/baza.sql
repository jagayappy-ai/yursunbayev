-- Sayt bazasi. Supabase'dagi SQL Editor'da bir marta ishga tushiriladi, qayta yurgizsa ham buzilmaydi.

-- ---------- Admin ----------
create table if not exists public.adminlar (
  id uuid primary key references auth.users (id) on delete cascade
);
alter table public.adminlar enable row level security;
revoke all on public.adminlar from anon, authenticated;

create or replace function public.adminmi() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.adminlar where id = (select auth.uid())) $$;
revoke all on function public.adminmi() from public, anon;
grant execute on function public.adminmi() to authenticated;

-- ---------- Saytdagi matnlar: hammasi bitta qatorda ----------
create table if not exists public.kontent (
  id int primary key default 1 check (id = 1),
  malumot jsonb not null check (jsonb_typeof(malumot) = 'object'),
  yangilangan timestamptz not null default now()
);
alter table public.kontent enable row level security;
revoke all on public.kontent from anon, authenticated;
grant select on public.kontent to anon, authenticated;
grant insert, update on public.kontent to authenticated;

drop policy if exists "hamma o'qiydi" on public.kontent;
create policy "hamma o'qiydi" on public.kontent for select to anon, authenticated using (true);
drop policy if exists "admin qo'shadi" on public.kontent;
create policy "admin qo'shadi" on public.kontent for insert to authenticated with check ((select public.adminmi()));
drop policy if exists "admin o'zgartiradi" on public.kontent;
create policy "admin o'zgartiradi" on public.kontent for update to authenticated
  using ((select public.adminmi())) with check ((select public.adminmi()));

create or replace function public.vaqtni_yangila() returns trigger
language plpgsql set search_path = ''
as $$ begin new.yangilangan := clock_timestamp(); return new; end $$;
drop trigger if exists kontent_vaqti on public.kontent;
create trigger kontent_vaqti before update on public.kontent
  for each row execute function public.vaqtni_yangila();

-- ---------- Faqat admin ko'radigan sozlamalar ----------
create table if not exists public.sozlama (kalit text primary key, qiymat text not null);
alter table public.sozlama enable row level security;
revoke all on public.sozlama from anon, authenticated;
grant select on public.sozlama to authenticated;
drop policy if exists "admin o'qiydi" on public.sozlama;
create policy "admin o'qiydi" on public.sozlama for select to authenticated using ((select public.adminmi()));

-- ---------- Tashriflar: bir kishi bir kunda bitta qator ----------
create table if not exists public.tashriflar (
  kun date not null,
  kishi uuid not null,
  birinchi timestamptz not null default now(),
  oxirgi timestamptz not null default now(),
  ochish int not null default 1,
  turi text not null,
  qurilma text not null,
  tizim text not null,
  brauzer text not null,
  manba text not null,
  primary key (kun, kishi)
);
alter table public.tashriflar enable row level security;
revoke all on public.tashriflar from anon, authenticated;

create or replace function public.tashrif_yoz(
  kishi uuid, turi text, qurilma text, tizim text, brauzer text, manba text
) returns void
language plpgsql security definer set search_path = ''
as $$
declare bugun date := (now() at time zone 'Asia/Tashkent')::date;
begin
  if tashrif_yoz.kishi is null then return; end if;
  update public.tashriflar t set ochish = least(t.ochish + 1, 1000), oxirgi = now()
    where t.kun = bugun and t.kishi = tashrif_yoz.kishi;
  if found then return; end if;
  -- Kimdir atayin to'ldirib tashlamasligi uchun kunlik chegara
  if (select count(*) from public.tashriflar t where t.kun = bugun) >= 5000 then return; end if;
  insert into public.tashriflar (kun, kishi, turi, qurilma, tizim, brauzer, manba)
  values (
    bugun, tashrif_yoz.kishi,
    case when tashrif_yoz.turi in ('Telefon', 'Planshet', 'Kompyuter') then tashrif_yoz.turi else 'Boshqa' end,
    left(coalesce(nullif(trim(tashrif_yoz.qurilma), ''), 'Noma''lum'), 60),
    left(coalesce(nullif(trim(tashrif_yoz.tizim), ''), 'Noma''lum'), 40),
    left(coalesce(nullif(trim(tashrif_yoz.brauzer), ''), 'Noma''lum'), 40),
    left(coalesce(nullif(trim(tashrif_yoz.manba), ''), 'To''g''ridan-to''g''ri'), 80)
  ) on conflict do nothing;
end $$;
revoke all on function public.tashrif_yoz(uuid, text, text, text, text, text) from public;
grant execute on function public.tashrif_yoz(uuid, text, text, text, text, text) to anon, authenticated;

create or replace function public.statistika(kunlar int default 14) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  bugun date := (now() at time zone 'Asia/Tashkent')::date;
  boshi date := bugun - (least(greatest(kunlar, 1), 90) - 1);
begin
  if not public.adminmi() then raise exception 'ruxsat yo''q' using errcode = '42501'; end if;
  return jsonb_build_object(
    'jami', (select count(distinct t.kishi) from public.tashriflar t where t.kun >= boshi),
    'kunlik', (
      select jsonb_agg(jsonb_build_object('kun', k.kun, 'kishi', k.kishi, 'ochish', k.ochish) order by k.kun)
      from (
        select d::date as kun, count(t.kishi) as kishi, coalesce(sum(t.ochish), 0) as ochish
        from generate_series(boshi::timestamp, bugun::timestamp, interval '1 day') d
        left join public.tashriflar t on t.kun = d::date group by d
      ) k
    ),
    'bolimlar', (
      select coalesce(jsonb_object_agg(b.bolim, b.royxat), '{}') from (
        select s.bolim, jsonb_agg(jsonb_build_object('nom', s.nom, 'kishi', s.kishi) order by s.kishi desc, s.nom) as royxat
        from (
          select v.bolim, v.nom, count(distinct t.kishi) as kishi,
            row_number() over (partition by v.bolim order by count(distinct t.kishi) desc, v.nom) as orin
          from public.tashriflar t
          cross join lateral (values
            ('turi', t.turi), ('qurilma', t.qurilma), ('tizim', t.tizim), ('brauzer', t.brauzer), ('manba', t.manba)
          ) v (bolim, nom)
          where t.kun >= boshi group by v.bolim, v.nom
        ) s where s.orin <= 8 group by s.bolim
      ) b
    ),
    'oxirgilar', (
      select coalesce(jsonb_agg(to_jsonb(o) order by o.oxirgi desc), '[]') from (
        select t.oxirgi, t.ochish, t.turi, t.qurilma, t.tizim, t.brauzer, t.manba
        from public.tashriflar t where t.kun >= boshi order by t.oxirgi desc limit 30
      ) o
    )
  );
end $$;
revoke all on function public.statistika(int) from public, anon;
grant execute on function public.statistika(int) to authenticated;

-- ---------- Rasmlar ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rasmlar', 'rasmlar', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'];

drop policy if exists "rasmlar: admin" on storage.objects;
create policy "rasmlar: admin" on storage.objects for all to authenticated
  using (bucket_id = 'rasmlar' and (select public.adminmi()))
  with check (bucket_id = 'rasmlar' and (select public.adminmi()));

notify pgrst, 'reload schema';
