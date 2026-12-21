-- Afvinken van sets, gebruikte kilo's en gegeten calorieën per dag.
create table if not exists set_log (
  day date not null,
  exercise text not null,
  set_no smallint not null,
  done_at timestamptz not null default now(),
  primary key (day, exercise, set_no)
);

create table if not exists weight_log (
  day date not null,
  exercise text not null,
  kg numeric(6, 2) not null,
  updated_at timestamptz not null default now(),
  primary key (day, exercise)
);

create table if not exists food_log (
  day date primary key,
  kcal integer,
  protein_g integer,
  updated_at timestamptz not null default now()
);
