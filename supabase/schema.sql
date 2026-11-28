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
