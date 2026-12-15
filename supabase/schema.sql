-- EasyPost: tabela de compradores (preenchida pelo webhook da Kiwify)
-- Rode no Supabase: SQL Editor > New query > cole e execute.

create table if not exists public.buyers (
  email       text primary key,
  name        text,
  status      text not null default 'active' check (status in ('active', 'revoked')),
  order_id    text,
  product_id  text,
  last_event  text,
  raw         jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Só o servidor (chave service_role) acessa essa tabela.
alter table public.buyers enable row level security;

-- Para liberar alguém manualmente (ex.: venda fora da Kiwify):
-- insert into public.buyers (email, status) values ('cliente@email.com', 'active')
--   on conflict (email) do update set status = 'active', updated_at = now();

-- Gerador de Artes: quantas artes cada pessoa gerou por dia (limite ART_DAILY_LIMIT)
create table if not exists public.art_usage (
  key         text not null,          -- e-mail do usuário
  day         date not null,
  count       int  not null default 0,
  updated_at  timestamptz not null default now(),
  primary key (key, day)
);
alter table public.art_usage enable row level security;
