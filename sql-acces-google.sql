-- Acces payants lies au compte Google
alter table public.acces_premium add column if not exists email text;

create or replace function public.mes_acces() returns jsonb
language sql stable security definer set search_path = public as $f$
  select jsonb_build_object(
    'premium', coalesce(bool_or(offre in ('premium','visa') and (jusqu_au is null or jusqu_au >= current_date)), false),
    'commercants', coalesce(bool_or(offre = 'commercants' and (jusqu_au is null or jusqu_au >= current_date)), false))
  from public.acces_premium
  where lower(email) = lower(auth.jwt() ->> 'email')
    and coalesce(auth.jwt() -> 'app_metadata' -> 'providers', '[]'::jsonb) ? 'google';
$f$;

revoke all on function public.mes_acces() from public, anon;
grant execute on function public.mes_acces() to authenticated;
revoke execute on function public.statut_acces(text) from public, anon, authenticated;

-- Acces de test du fondateur
update public.acces_premium set email = 'babacardioum477@gmail.com' where whatsapp = '+221772882109';
