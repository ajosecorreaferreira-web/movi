-- App core v0.11, sección 2.3 (D13 y D14, José, 9 dic). Migración nueva: la de D7 a D10 ya está aplicada (F3).

-- ─── D14: apuntarse a un plan en pareja abierto no es conocerse ─────────────────────────────────
-- Solo cuentan una quedada aceptada (chat abierto) o una sesión compartida con asistencia (D11). En la base de datos aún
-- no hay nada que diga que una quedada se aceptó: la inscripción solo dice que alguien se apuntó. Hasta que exista la
-- tabla del chat (fase 2), que abre la quedada aceptada (R18 de conexión), se conocen solo quienes compartieron una
-- sesión con la asistencia registrada. La migración que cree el chat lo suma aquí.
create or replace function public.se_conocen(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  with presente (plan_id, perfil_id, vino) as (
    select plan_id, perfil_id, true from public.inscripciones where estado = 'ha_venido'
    union all select id, creado_por, false from public.planes
    union all select id, organiza, false from public.planes where organiza is not null
  )
  select a is not null and b is not null and a <> b and exists (
    select 1 from presente x join presente y on y.plan_id = x.plan_id
    where x.perfil_id = a and y.perfil_id = b and (x.vino or y.vino)
  )
$$;

-- ─── D13: avisos infundados ─────────────────────────────────────────────────────────────────────
-- Nunca se sanciona solo. El equipo cierra un aviso como «infundado» (la decisión lo registra, solo con «ninguna»).
alter table public.decisiones rename column aviso_falso to infundado;
alter table public.decisiones rename constraint decisiones_aviso_falso_check to decisiones_infundado_check;

-- Una decisión con medida sobre una revisión de avisos infundados cita N1 (1.6), sin decir de qué aviso se trata: el
-- caso no enlaza los avisos (S4).
create or replace function public.decision_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from public.avisos where id = new.aviso_id and estado <> 'cerrado') then
    raise exception 'El aviso ya está cerrado' using errcode = 'check_violation';
  end if;
  if new.medida <> 'ninguna' and new.norma is distinct from 'N1'
     and exists (select 1 from public.avisos where id = new.aviso_id and categoria = 'avisos_falsos') then
    raise exception 'norma_n1' using errcode = 'check_violation';
  end if;
  new.equipo_id := auth.uid();
  new.fecha := now();
  return new;
end $$;

-- Con 3 avisos infundados de la misma persona en 30 días se abre una revisión de quien avisó: un caso en la cola del
-- equipo, sobre ella, sin `de` y sin enlace a los avisos. Sigue llegando entre 24 y 72 h después (aviso_antes, S4).
create or replace function public.decision_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare quien uuid; autor uuid;
begin
  update public.avisos set estado = 'cerrado' where id = new.aviso_id returning sobre, de into quien, autor;
  update public.perfiles set estado = public.estado_tras_decision(estado, new.medida) where id = quien;
  if new.infundado and autor is not null
     and (select count(*) from public.decisiones d join public.avisos a on a.id = d.aviso_id
          where d.infundado and a.de = autor and d.fecha > now() - interval '30 days') >= 3
     and not exists (select 1 from public.avisos where sobre = autor and categoria = 'avisos_falsos' and estado <> 'cerrado') then
    insert into public.avisos (de, sobre, categoria, texto, prioridad)
    values (null, autor, 'avisos_falsos', '3 avisos infundados en 30 días (N1).', 'normal');
  end if;
  return null;
end $$;

-- La persona sobre la que se avisó no recibe nada nunca de un aviso infundado (S4): ni la decisión, ni el id del
-- aviso, ni una revisión que pedir. Si el aviso la pausó (urgente), el id ya lo tenía y se queda.
drop policy decisiones_leer on public.decisiones;
create policy decisiones_leer on public.decisiones for select to authenticated
  using (public.es_equipo() or (public.sobre_de_aviso(aviso_id) = auth.uid() and not infundado));

create or replace function public.ids_avisos_sobre_mi() returns uuid[]
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(array_agg(a.id order by a.llego), '{}') from public.avisos a
  where a.sobre = auth.uid()
    and (a.prioridad = 'urgente' or exists (select 1 from public.decisiones d where d.aviso_id = a.id and not d.infundado))
$$;

drop policy revisiones_pedir on public.revisiones;
create policy revisiones_pedir on public.revisiones for insert to authenticated with check (
  perfil_id = auth.uid() and (
    (decision_id is not null and exists (
      select 1 from public.decisiones d where d.id = decision_id and not d.infundado and public.sobre_de_aviso(d.aviso_id) = auth.uid()))
    or (aviso_id is not null and public.sobre_de_aviso(aviso_id) = auth.uid() and public.mi_estado() = 'pausa_preventiva'
        and not exists (select 1 from public.decisiones d where d.aviso_id = revisiones.aviso_id))
  )
);

grant insert (aviso_id, medida, norma, motivo, infundado) on public.decisiones to authenticated;
