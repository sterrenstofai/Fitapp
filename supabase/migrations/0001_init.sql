-- Thijs Fit: opslag voor data uit Health Auto Export (Apple Health, Apple Watch, MyFitnessPal via Health).
-- Voer dit één keer uit in de Supabase SQL-editor.

-- Losse metingen: stappen, gewicht, hartslag, HRV, voeding, enzovoort.
create table if not exists public.metric_samples (
  id bigint generated always as identity primary key,
  name text not null,                 -- bijv. step_count, weight_body_mass, protein
  units text,
  recorded_at timestamptz not null,
  qty double precision,               -- hoofdwaarde (bij hartslag: gemiddelde)
  source text not null default '',
  data jsonb not null,                -- de volledige meting zoals ontvangen
  received_at timestamptz not null default now(),
  unique (name, recorded_at, source)
);

create index if not exists metric_samples_name_time on public.metric_samples (name, recorded_at desc);

-- Workouts van de Apple Watch (krachttraining, hardlopen, ...).
create table if not exists public.workouts (
  id text primary key,
  name text not null,
  start_at timestamptz not null,
  end_at timestamptz,
  duration_s double precision,
  active_energy_kcal double precision,
  distance_km double precision,
  avg_heart_rate double precision,
  data jsonb not null,
  received_at timestamptz not null default now()
);

create index if not exists workouts_start on public.workouts (start_at desc);

-- Logboek van elke synchronisatie, handig om te zien welke metrics binnenkomen.
create table if not exists public.sync_log (
  id bigint generated always as identity primary key,
  received_at timestamptz not null default now(),
  metric_names text[] not null default '{}',
  samples integer not null default 0,
  workouts integer not null default 0,
  skipped integer not null default 0
);

-- Alleen de server (service role key) mag lezen en schrijven.
alter table public.metric_samples enable row level security;
alter table public.workouts enable row level security;
alter table public.sync_log enable row level security;
