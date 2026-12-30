-- Dagkaart met ochtend- en avondcheck, en het dagritme met aanpasbare tijden.
create table if not exists day_check (
  day date primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists rhythm (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
