-- Corrections IA gardees et reutilisees. Accessible uniquement par la fonction "corriger" (cle de service).
create table if not exists public.diisoo_corrections (
  cle text primary key,
  qid text not null,
  reponse text not null,
  verdict text not null check (verdict in ('juste','presque','non')),
  message text not null default '',
  correction text not null default '',
  ia text not null default '',
  utilisations integer not null default 1,
  cree_le timestamptz not null default now()
);
create table if not exists public.diisoo_corrections_quota (
  jour date not null default current_date,
  qui text not null,
  n integer not null default 0,
  primary key (jour, qui)
);
alter table public.diisoo_corrections enable row level security;
alter table public.diisoo_corrections_quota enable row level security;
revoke all on public.diisoo_corrections, public.diisoo_corrections_quota from anon, authenticated;

-- Limite d'appels a l'IA : par appareil/adresse et au total, par jour.
create or replace function public.diisoo_corriger_quota(p_qui text, p_max integer, p_total integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare a integer; t integer;
begin
  insert into diisoo_corrections_quota(qui, n) values (p_qui, 1)
    on conflict (jour, qui) do update set n = diisoo_corrections_quota.n + 1 returning n into a;
  if a > p_max then return false; end if;
  insert into diisoo_corrections_quota(qui, n) values ('*total', 1)
    on conflict (jour, qui) do update set n = diisoo_corrections_quota.n + 1 returning n into t;
  return t <= p_total;
end $$;
revoke all on function public.diisoo_corriger_quota(text, integer, integer) from public, anon, authenticated;
