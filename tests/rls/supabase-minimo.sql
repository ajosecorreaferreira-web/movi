-- Lo mínimo de Supabase para probar las migraciones en PGlite (app core 2.2, AC2).
-- Imita lo que da Supabase: los roles, auth.users, auth.uid() y los permisos por defecto en `public`,
-- que dan todo a `anon` y `authenticated` (por eso la migración los quita).

create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

create schema auth;
create table auth.users (id uuid primary key, email text);

create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;

alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
