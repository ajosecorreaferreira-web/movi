-- App core v0.9, sección 2.3 (D7 a D10, José, 9 dic). Migración nueva: la de la fase 1 ya está aplicada (F3).

-- ─── D7 y D8: el perfil nace con nombre y mayor de edad, y el nivel llega después ─────────────────
-- NombrePila (2.3): 1 a 20 caracteres, solo letras y, entre ellas, espacio, guion o apóstrofo. El mismo patrón
-- vive en src/lib/datos/nombre.ts.

-- Sin perfiles todavía en producción (2.2: ninguna pantalla los creaba), así que no hay filas que arreglar.
alter table public.perfiles drop constraint if exists perfiles_nombre_pila_check;
-- Por si alguna cuenta llegó a crear su perfil antes de esta migración: que el cambio no falle (la persona lo
-- corrige en Yo › Tu ficha).
update public.perfiles set nombre_pila = 'Sin nombre'
where nombre_pila is null or char_length(nombre_pila) > 20
   or nombre_pila !~ '^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+([ ''’-][A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+)*$';
alter table public.perfiles alter column nombre_pila set not null;
alter table public.perfiles add constraint perfiles_nombre_pila_check check (
  char_length(nombre_pila) between 1 and 20
  and nombre_pila ~ '^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+([ ''’-][A-Za-zÀ-ÖØ-öø-ÿĀ-ž]+)*$'
);
-- Entre «¿Cómo te llamamos?» y el nivel, el nivel está vacío (2.3).
alter table public.perfiles alter column nivel drop not null;

-- Una vez elegido, el nivel se cambia pero no se vacía.
create function public.perfil_antes() returns trigger
language plpgsql as $$
begin
  new.nivel := coalesce(new.nivel, old.nivel);
  return new;
end $$;
create trigger perfil_antes before update on public.perfiles for each row execute function public.perfil_antes();

-- Sin nivel no se queda (R16 de conexión): ni crear un plan ni apuntarse.
create or replace function public.puedo_quedar(formato text) returns boolean
language sql stable as $$
  select coalesce(
    (select nivel is not null from public.perfiles where id = auth.uid())
    and (public.mi_estado() = 'activa' or (public.mi_estado() = 'pausa_pareja' and formato <> 'pareja')),
    false)
$$;

-- ─── Conocerse (D9, D10 y D11) ───────────────────────────────────────────────────────────────────

-- Dos cuentas se conocen (2.3, D11) si:
--   · tuvieron un chat abierto: una quedada en pareja aceptada (una la creó u organiza, la otra se apuntó). En Movi
--     el chat se abre con ella; cuando haya tabla de chat (fase 2), la migración que la cree la suma aquí;
--   · o compartieron una sesión con asistencia registrada: en el mismo plan, al menos una con `ha_venido` y la otra
--     también vino o lo creó u organiza.
-- Apuntarse a un plan de grupo, sin más, no cuenta. Es el único sitio donde se mira.
create function public.se_conocen(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  with presente (plan_id, perfil_id, vino) as (
    select plan_id, perfil_id, true from public.inscripciones where estado = 'ha_venido'
    union all select id, creado_por, false from public.planes
    union all select id, organiza, false from public.planes where organiza is not null
  )
  select a is not null and b is not null and a <> b and (
    exists (
      select 1 from public.planes p join public.inscripciones i on i.plan_id = p.id
      where p.formato = 'pareja'
        and ((a in (p.creado_por, p.organiza) and i.perfil_id = b) or (b in (p.creado_por, p.organiza) and i.perfil_id = a))
    )
    or exists (
      select 1 from presente x join presente y on y.plan_id = x.plan_id
      where x.perfil_id = a and y.perfil_id = b and (x.vino or y.vino)
    )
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

-- Contra la carrera del límite (v0.10): cada aviso de una persona lleva su día de Madrid y su número (1 a 5), únicos
-- por persona y día. Aunque dos avisos lleguen a la vez, el sexto no cabe.
alter table public.avisos add column dia date;
alter table public.avisos add column numero smallint check (numero between 1 and 5);
create unique index avisos_limite_diario on public.avisos (de, dia, numero) where de is not null;

-- Al llegar un aviso: el límite de 5 al día y, si quien avisa no se conoce con la persona, un urgente pasa a alta
-- (2.3). La medida automática la decide aviso_despues.
create or replace function public.aviso_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  -- Los automáticos (filtro del chat, avisos falsos) no llevan `de`; el cliente no puede crearlos (avisos_crear).
  if new.categoria in ('filtro_automatico', 'avisos_falsos') then
    new.de := null;
  elsif auth.uid() is not null then
    new.de := auth.uid();
  end if;
  if new.de is not null then
    -- Un candado por persona, solo para contar: dos avisos suyos a la vez cuentan uno detrás de otro. Es un candado
    -- de aviso (advisory), no de fila: no choca con la pausa que aviso_despues pone en el perfil de la otra persona
    -- (dos personas que se avisan a la vez no se bloquean entre sí). Si aun así dos contaran igual, el índice único
    -- avisos_limite_diario rechaza el segundo.
    perform pg_advisory_xact_lock(hashtextextended('avisos:' || new.de::text, 0));
    new.dia := (now() at time zone 'Europe/Madrid')::date;
    select count(*) + 1 into new.numero from public.avisos where de = new.de and dia = new.dia;
    if new.numero > 5 then
      raise exception 'limite_avisos' using errcode = 'P0001';
    end if;
  else
    new.dia := null;
    new.numero := null;
  end if;
  new.prioridad := public.prioridad_de(new.categoria);
  if new.prioridad = 'urgente' and not public.se_conocen(new.de, new.sobre) then
    new.prioridad := 'alta';
  end if;
  -- El aviso automático de avisos falsos no aparece al momento: si saliera en la cola justo al marcar un aviso como
  -- falso, el equipo sabría quién lo escribió (S4). Llega entre 24 y 72 horas después, a una hora al azar.
  new.llego := case when new.categoria = 'avisos_falsos' then now() + interval '24 hours' + random() * interval '48 hours' else now() end;
  new.estado := 'abierto';
  return new;
end $$;

-- La cola del equipo, sin lo que aún no ha llegado (los automáticos de avisos falsos, S4).
create or replace view public.cola_equipo with (security_barrier) as
  select a.id, a.categoria, a.texto, a.prioridad, a.estado, a.plan_id, a.sobre, a.llego,
         (select count(distinct x.de) from public.avisos x where x.sobre = a.sobre and x.estado <> 'cerrado')::int as personas_distintas
  from public.avisos a
  where public.es_equipo() and a.llego <= now();

-- La medida automática (1.3), solo si quien avisa se conoce con la persona (F6, D11): ni pausa preventiva ni pausa
-- de pareja por el aviso de un desconocido. Los automáticos (sin `de`) son de prioridad normal: no tienen medida.
create or replace function public.aviso_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.se_conocen(new.de, new.sobre) then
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
