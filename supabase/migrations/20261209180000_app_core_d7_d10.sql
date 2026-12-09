-- App core v0.9, sección 2.3 (D7 a D10, José, 9 dic). Migración nueva: la de la fase 1 ya está aplicada (F3).

-- ─── D7 y D8: el perfil nace con nombre y mayor de edad, y el nivel llega después ─────────────────
-- NombrePila (2.3): 1 a 20 caracteres, solo letras y, entre ellas, espacio, guion o apóstrofo. El mismo patrón
-- vive en src/lib/datos/nombre.ts.

-- Sin perfiles todavía en producción (2.2: ninguna pantalla los creaba), así que no hay filas que arreglar.
alter table public.perfiles drop constraint if exists perfiles_nombre_pila_check;
alter table public.perfiles alter column nombre_pila set not null;
alter table public.perfiles add constraint perfiles_nombre_pila_check check (
  char_length(nombre_pila) between 1 and 20
  and nombre_pila ~ '^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+([ ''’-][A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+)*$'
);
-- Entre «¿Cómo te llamamos?» y el nivel, el nivel está vacío (2.3).
alter table public.perfiles alter column nivel drop not null;

-- Sin nivel no se queda (R16 de conexión): ni crear un plan ni apuntarse.
create or replace function public.puedo_quedar(formato text) returns boolean
language sql stable as $$
  select coalesce(
    (select nivel is not null from public.perfiles where id = auth.uid())
    and (public.mi_estado() = 'activa' or (public.mi_estado() = 'pausa_pareja' and formato <> 'pareja')),
    false)
$$;

-- ─── Conocerse (D9 y D10) ────────────────────────────────────────────────────────────────────────

-- Dos cuentas se conocen si comparten o han compartido un plan: las dos con inscripción (en cualquier estado), o
-- una lo creó u organiza y la otra tiene inscripción. Es el único sitio donde se mira; el chat y el sí mutuo se
-- suman aquí con la migración que cree sus tablas (2.3).
create function public.se_conocen(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  with en_plan (plan_id, perfil_id) as (
    select plan_id, perfil_id from public.inscripciones
    union select id, creado_por from public.planes
    union select id, organiza from public.planes where organiza is not null
  )
  select a is not null and b is not null and a <> b and exists (
    select 1 from en_plan x join en_plan y on y.plan_id = x.plan_id
    where x.perfil_id = a and y.perfil_id = b
      and exists (select 1 from public.inscripciones i where i.plan_id = x.plan_id and i.perfil_id in (a, b))
  )
$$;

-- `se_conocen` no se da al cliente (diría si dos cuentas cualesquiera se conocen); `nos_conocemos`, solo sobre ti.
create function public.nos_conocemos(otra uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.se_conocen(auth.uid(), otra)
$$;

-- La regla de `planes_leer` en un sitio, para que la política y `perfiles_visibles` digan lo mismo.
create function public.plan_visible(plan uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.planes p
    where p.id = plan and (
      public.es_equipo()
      or (public.puedo_ver_planes() and (p.creado_por = auth.uid() or public.estoy_en_plan(p.id)))
      or (
        public.puedo_ver_planes()
        and not public.bloqueo_con(p.creado_por)
        and (p.organiza is null or not public.bloqueo_con(p.organiza))
        and not public.bloqueo_en_plan(p.id)
      )
    )
  )
$$;

drop policy planes_leer on public.planes;
create policy planes_leer on public.planes for select to authenticated using (public.plan_visible(id));

-- ─── D9: avisos ──────────────────────────────────────────────────────────────────────────────────

alter table public.avisos drop constraint if exists avisos_categoria_check;
alter table public.avisos add constraint avisos_categoria_check check (categoria in (
  'incomodidad', 'insistencia', 'sexual', 'dinero_datos', 'identidad', 'violencia', 'otra', 'filtro_automatico', 'avisos_falsos'
));
-- Ni el filtro del chat ni los avisos falsos los crea el cliente.
drop policy avisos_crear on public.avisos;
create policy avisos_crear on public.avisos for insert to authenticated
  with check (de = auth.uid() and categoria not in ('filtro_automatico', 'avisos_falsos'));

-- Al llegar un aviso: el límite de 5 al día (día de Madrid) y, si es urgente y quien avisa no se conoce con la
-- persona, prioridad alta y sin medida automática (2.3).
create or replace function public.aviso_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  -- Los automáticos (filtro del chat, avisos falsos) no llevan `de`; el cliente no puede crearlos (avisos_crear).
  if new.categoria in ('filtro_automatico', 'avisos_falsos') then
    new.de := null;
  elsif auth.uid() is not null then
    new.de := auth.uid();
  end if;
  if new.de is not null and (
    select count(*) from public.avisos
    where de = new.de and (llego at time zone 'Europe/Madrid')::date = (now() at time zone 'Europe/Madrid')::date
  ) >= 5 then
    raise exception 'limite_avisos' using errcode = 'P0001';
  end if;
  new.prioridad := public.prioridad_de(new.categoria);
  if new.prioridad = 'urgente' and not public.se_conocen(new.de, new.sobre) then
    new.prioridad := 'alta';
  end if;
  new.llego := now();
  new.estado := 'abierto';
  return new;
end $$;

-- La medida automática (1.3), salvo con un urgente que bajó a alta por no conocerse (F6): ese no cambia nada.
create or replace function public.aviso_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if public.prioridad_de(new.categoria) = 'urgente' and new.prioridad <> 'urgente' then
    return null;
  end if;
  update public.perfiles set estado = public.estado_tras_aviso(estado, new.prioridad) where id = new.sobre;
  return null;
end $$;

-- Avisos falsos (D9): la decisión lo marca, solo con «ninguna».
alter table public.decisiones add column aviso_falso boolean not null default false;
alter table public.decisiones add constraint decisiones_aviso_falso_check check (not aviso_falso or medida = 'ninguna');

-- Con el segundo aviso falso de la misma persona, un aviso sobre ella para decidir con N1. El equipo no sabe qué
-- avisos fueron (S4): el automático no lleva `de` ni enlaza los falsos.
create or replace function public.decision_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare quien uuid; autor uuid;
begin
  update public.avisos set estado = 'cerrado' where id = new.aviso_id returning sobre, de into quien, autor;
  update public.perfiles set estado = public.estado_tras_decision(estado, new.medida) where id = quien;
  if new.aviso_falso and autor is not null
     and (select count(*) from public.decisiones d join public.avisos a on a.id = d.aviso_id where d.aviso_falso and a.de = autor) >= 2
     and not exists (select 1 from public.avisos where sobre = autor and categoria = 'avisos_falsos' and estado <> 'cerrado') then
    insert into public.avisos (de, sobre, categoria, texto, prioridad) values (null, autor, 'avisos_falsos', 'Avisos falsos repetidos (N1).', 'normal');
  end if;
  return null;
end $$;

grant insert (aviso_id, medida, norma, motivo, aviso_falso) on public.decisiones to authenticated;

-- ─── D10: lo que se ve de otra persona ───────────────────────────────────────────────────────────

-- Tu perfil y, de las cuentas visibles sin bloqueo, solo quien sale en un plan que ves o se conoce contigo (2.3, F7).
-- El sí mutuo se suma con su tabla. Sin sesión, nada (F1).
create or replace view public.perfiles_visibles with (security_barrier) as
  select p.id, p.nombre_pila, p.nivel, p.barrio, public.identidad_comprobada(p.id) as identidad_comprobada
  from public.perfiles p
  where auth.uid() is not null
    and (
      p.id = auth.uid()
      or (
        p.visible and p.estado in ('activa', 'pausa_pareja') and not public.bloqueo_con(p.id)
        and (
          public.nos_conocemos(p.id)
          or exists (
            select 1 from public.planes pl
            where public.plan_visible(pl.id)
              and (pl.creado_por = p.id or pl.organiza = p.id
                   or exists (select 1 from public.inscripciones i where i.plan_id = pl.id and i.perfil_id = p.id and i.estado = 'dentro'))
          )
        )
      )
    );

-- ─── Funciones nuevas: ninguna sin sesión (F4) ───────────────────────────────────────────────────

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.es_equipo(), public.mi_estado(), public.bloqueo_con(uuid), public.estoy_en_plan(uuid), public.bloqueo_en_plan(uuid),
  public.identidad_comprobada(uuid), public.sobre_de_aviso(uuid), public.ids_avisos_sobre_mi(), public.puedo_ver_planes(),
  public.puedo_quedar(text), public.salir_del_plan(uuid), public.plan_visible(uuid), public.nos_conocemos(uuid)
to authenticated;
