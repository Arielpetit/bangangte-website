-- BEM : plateforme en ligne du Bureau municipal de l'emploi (opportunités pour les jeunes).
-- À lancer une fois dans Supabase > SQL Editor. Ne modifie aucune table existante.

create table if not exists public.bem_opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 1 and 120),
  type text not null default 'emploi' check (type in ('emploi', 'stage', 'formation', 'programme', 'evenement')),
  title_fr text not null check (char_length(title_fr) between 1 and 180),
  title_en text check (title_en is null or char_length(title_en) <= 180),
  summary_fr text not null default '' check (char_length(summary_fr) <= 400),
  summary_en text check (summary_en is null or char_length(summary_en) <= 400),
  description_fr text not null default '' check (char_length(description_fr) <= 6000),
  description_en text check (description_en is null or char_length(description_en) <= 6000),
  organization text not null default '' check (char_length(organization) <= 160),
  location text check (location is null or char_length(location) <= 200),
  eligibility_fr text check (eligibility_fr is null or char_length(eligibility_fr) <= 600),
  eligibility_en text check (eligibility_en is null or char_length(eligibility_en) <= 600),
  remuneration_fr text check (remuneration_fr is null or char_length(remuneration_fr) <= 200),
  remuneration_en text check (remuneration_en is null or char_length(remuneration_en) <= 200),
  deadline date,
  starts_at timestamptz,
  ends_at timestamptz,
  places int check (places is null or places > 0),
  apply_mode text not null default 'bem' check (apply_mode in ('bem', 'external')),
  apply_url text check (apply_url is null or char_length(apply_url) <= 400),
  featured boolean not null default false,
  source text not null default 'bem' check (source in ('bem', 'employer')),
  status text not null default 'pending' check (status in ('pending', 'published', 'closed', 'rejected')),
  -- Coordonnées de la personne qui propose l'offre : privées, jamais lisibles par le public.
  submitter_name text check (submitter_name is null or char_length(submitter_name) <= 120),
  submitter_phone text check (submitter_phone is null or char_length(submitter_phone) <= 40),
  submitter_email text check (submitter_email is null or char_length(submitter_email) <= 160),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bem_opportunities_list_idx on public.bem_opportunities (status, type, deadline);

create table if not exists public.bem_applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.bem_opportunities (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  phone text not null check (char_length(phone) between 5 and 40),
  email text check (email is null or char_length(email) <= 160),
  quartier text check (quartier is null or char_length(quartier) <= 120),
  age int check (age is null or age between 10 and 80),
  education text check (education is null or char_length(education) <= 120),
  message text check (message is null or char_length(message) <= 2000),
  consent boolean not null default false check (consent),
  status text not null default 'new' check (status in ('new', 'contacted', 'shortlisted', 'accepted', 'declined')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bem_applications_idx on public.bem_applications (opportunity_id, status, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['bem_opportunities', 'bem_applications'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
    execute format('alter table public.%1$s enable row level security', t);
  end loop;
end $$;

-- Offres : le public ne voit que les offres publiées ou clôturées, et pas les coordonnées privées (droits par colonne).
revoke select on public.bem_opportunities from anon;
grant select (id, slug, type, title_fr, title_en, summary_fr, summary_en, description_fr, description_en, organization, location,
  eligibility_fr, eligibility_en, remuneration_fr, remuneration_en, deadline, starts_at, ends_at, places, apply_mode, apply_url,
  featured, source, status, created_at, updated_at) on public.bem_opportunities to anon;

drop policy if exists "bem_opportunities public read" on public.bem_opportunities;
create policy "bem_opportunities public read" on public.bem_opportunities for select using (status in ('published', 'closed') or public.is_staff());
drop policy if exists "bem_opportunities public propose" on public.bem_opportunities;
create policy "bem_opportunities public propose" on public.bem_opportunities for insert to anon, authenticated
  with check (status = 'pending' and source = 'employer' and featured = false and notes is null);
drop policy if exists "bem_opportunities editor all" on public.bem_opportunities;
create policy "bem_opportunities editor all" on public.bem_opportunities for all using (public.is_editor()) with check (public.is_editor());

-- Candidatures : tout le monde peut postuler à une offre publiée, seuls les agents lisent et suivent.
drop policy if exists "bem_applications public insert" on public.bem_applications;
create policy "bem_applications public insert" on public.bem_applications for insert to anon, authenticated
  with check (status = 'new' and notes is null and consent and exists (select 1 from public.bem_opportunities o where o.id = opportunity_id and o.status = 'published'));
drop policy if exists "bem_applications staff read" on public.bem_applications;
create policy "bem_applications staff read" on public.bem_applications for select using (public.is_staff());
drop policy if exists "bem_applications staff update" on public.bem_applications;
create policy "bem_applications staff update" on public.bem_applications for update using (public.is_staff()) with check (public.is_staff());
drop policy if exists "bem_applications admin delete" on public.bem_applications;
create policy "bem_applications admin delete" on public.bem_applications for delete using (public.is_admin());
