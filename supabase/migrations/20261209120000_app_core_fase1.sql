-- App core fase 1 real (specs/app-core/spec.md v0.8, 2.1 y 2.2).
-- Tablas de 2.1 con RLS (A1, F1). El cliente nunca cambia estados ni tablas del equipo (F2).
-- Una migración aplicada no se edita: los cambios van en una nueva (F3).

-- ─── Tablas ────────────────────────────────────────────────────────────────

create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre_pila text check (nombre_pila is null or char_length(nombre_pila) between 1 and 40), -- D7
  creada timestamptz not null default now(),
  nivel text not null check (nivel in ('activo', 'en_marcha', 'en_forma', 'potencia', 'elite')),
  -- A2: la zona, nunca la ubicación exacta. Sin elegir, la zona del piloto (sección 4).
  barrio text not null default 'Las Rozas',
  celda text not null default 'las-rozas',
  mayor_de_edad boolean not null check (mayor_de_edad), -- 1.4
  estado text not null default 'activa' check (estado in ('activa', 'pausa_preventiva', 'pausa_pareja', 'suspendida', 'baja')),
  visible boolean not null default true,
  avisos_push boolean not null default true,
  avisos_correo boolean not null default true,
  puntos_y_logros boolean not null default true,
  posparto boolean
);

-- Quién es del equipo (A1: las tablas del equipo solo se leen con el rol `equipo`).
create table public.equipo (
  perfil_id uuid primary key references public.perfiles (id) on delete cascade
);

create table public.identidades (
  perfil_id uuid primary key references public.perfiles (id) on delete cascade,
  comprobada boolean not null default true check (comprobada),
  via text not null check (via in ('proveedor', 'recepcion')),
  fecha timestamptz not null default now(),
  recepcion_id uuid
);

create table public.locales (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  cif text not null,
  tipo text not null check (tipo in ('gimnasio', 'box', 'estudio', 'municipal')),
  estado text not null default 'solicitud' check (estado in ('solicitud', 'activo', 'pausa')),
  acuerdo_firmado timestamptz,
  recepcion boolean not null default false
);

create table public.planes (
  id uuid primary key default gen_random_uuid(),
  formato text not null check (formato in ('pareja', 'grupo_pequeno', 'clase_local', 'instalacion_municipal')),
  creado_por uuid not null references public.perfiles (id) on delete cascade,
  organiza uuid references public.perfiles (id) on delete set null,
  punto_id text,
  local_id uuid references public.locales (id),
  inicio timestamptz not null,
  minutos integer not null check (minutos between 5 and 240),
  entreno_id text not null,
  plazas integer not null check (plazas between 2 and 50),
  check (formato <> 'pareja' or plazas = 2),
  nivel text not null check (nivel in ('activo', 'en_marcha', 'en_forma', 'potencia', 'elite')),
  -- Solo en pareja (R1 de conexión).
  solo_identidad_comprobada boolean not null default false check (not solo_identidad_comprobada or formato = 'pareja'),
  estado text not null default 'abierto' check (estado in ('abierto', 'lleno', 'pospuesta_identidad', 'cancelado', 'hecho')),
  repite_de uuid references public.planes (id) on delete set null
);

create table public.inscripciones (
  plan_id uuid not null references public.planes (id) on delete cascade,
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  estado text not null default 'dentro' check (estado in ('dentro', 'salio', 'ha_venido', 'no_vino')),
  variante text,
  primary key (plan_id, perfil_id)
);

create table public.bloqueos (
  de uuid not null references public.perfiles (id) on delete cascade,
  a uuid not null references public.perfiles (id) on delete cascade,
  fecha timestamptz not null default now(),
  primary key (de, a),
  check (de <> a)
);

create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  -- Quién avisó. Solo lo lee esa persona (S4): ni la cola del equipo ni la persona denunciada.
  de uuid references public.perfiles (id) on delete set null,
  sobre uuid not null references public.perfiles (id),
  categoria text not null check (categoria in ('incomodidad', 'insistencia', 'sexual', 'dinero_datos', 'identidad', 'violencia', 'otra', 'filtro_automatico')),
  texto text check (texto is null or char_length(texto) <= 1000), -- «Cuéntanos» (R25 de conexión)
  prioridad text not null check (prioridad in ('urgente', 'alta', 'normal')),
  estado text not null default 'abierto' check (estado in ('abierto', 'en_revision', 'cerrado')),
  plan_id uuid references public.planes (id) on delete set null,
  llego timestamptz not null default now(),
  check (de is null or de <> sobre)
);

create table public.decisiones (
  id uuid primary key default gen_random_uuid(),
  aviso_id uuid not null references public.avisos (id),
  medida text not null check (medida in ('ninguna', 'aviso', 'pausa_pareja_7', 'pausa_pareja_30', 'suspension', 'baja')),
  norma text check (norma in ('N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8')),
  motivo text not null,
  equipo_id uuid not null references public.perfiles (id),
  fecha timestamptz not null default now(),
  -- Toda medida cita una norma de 1.6; «sin medidas», ninguna.
  check ((medida = 'ninguna') = (norma is null))
);

-- Una revisión por decisión; la de una pausa preventiva apunta al aviso (1.3, v0.7).
create table public.revisiones (
  id uuid primary key default gen_random_uuid(),
  decision_id uuid references public.decisiones (id),
  aviso_id uuid references public.avisos (id),
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(texto) <= 1000),
  estado text not null default 'abierta' check (estado in ('abierta', 'mantenida', 'cambiada')),
  creada timestamptz not null default now(),
  check ((decision_id is null) <> (aviso_id is null))
);
create unique index revisiones_una_por_decision on public.revisiones (decision_id) where decision_id is not null;
create unique index revisiones_una_por_pausa on public.revisiones (aviso_id) where aviso_id is not null;

create table public.avisos_pruebas (
  aviso_id uuid not null references public.avisos (id),
  chat_id text not null,
  copiado timestamptz not null default now(),
  primary key (aviso_id, chat_id)
);

create table public.suscripciones (
  endpoint text primary key,
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  p256dh text not null,
  auth text not null
);

create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  perfil_id uuid references public.perfiles (id) on delete set null,
  fecha timestamptz not null default now(),
  datos jsonb
);

create table public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  motivo text not null check (motivo in (
    'cita_manana', 'persona_confirma', 'propuesta_siguiente', 'vuelta',
    'apuntado_a_tu_plan', 'te_proponen', 'respuesta_propuesta', 'dia_antes', 'quedada_en_curso',
    'plan_cancelado', 'si_mutuo', 'sellos_nuevos', 'te_guardo_tu_parte', 'decision_aviso')),
  canal text not null check (canal in ('push', 'correo')),
  enviada timestamptz not null default now(),
  con_persona boolean not null default true
);

create table public.sesiones (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  plan_id uuid references public.planes (id) on delete set null,
  por_mi_cuenta boolean not null default false,
  fecha timestamptz not null default now(),
  minutos integer not null check (minutos >= 0),
  ritmo text not null check (ritmo in ('suave', 'moderado')),
  a_la_vez integer not null default 0,
  aire_libre integer not null default 0,
  semana integer not null default 0,
  perfil text[] not null default '{}'
);

-- ─── Funciones de apoyo (security definer: leen sin pasar por RLS, devuelven solo un sí o un no) ──

create function public.es_equipo() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.equipo where perfil_id = auth.uid())
$$;

create function public.mi_estado() returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select estado from public.perfiles where id = auth.uid()
$$;

-- Bloqueo en un sentido u otro entre la cuenta y otra persona (1.1).
create function public.bloqueo_con(otra uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.bloqueos
    where (de = auth.uid() and a = otra) or (de = otra and a = auth.uid())
  )
$$;

create function public.estoy_en_plan(plan uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.inscripciones where plan_id = plan and perfil_id = auth.uid() and estado = 'dentro')
$$;

-- Alguien con quien hay bloqueo ya está en el plan (1.1).
create function public.bloqueo_en_plan(plan uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.inscripciones i
    where i.plan_id = plan and i.estado = 'dentro' and i.perfil_id <> auth.uid() and public.bloqueo_con(i.perfil_id)
  )
$$;

create function public.identidad_comprobada(perfil uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.identidades where perfil_id = perfil)
$$;

create function public.sobre_de_aviso(aviso uuid) returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select sobre from public.avisos
  where id = aviso and (sobre = auth.uid() or de = auth.uid() or public.es_equipo())
$$;

-- Los avisos sobre la cuenta que tuvieron consecuencia (decisión o pausa preventiva): solo los ids, para ligar
-- decisiones y la revisión de una pausa preventiva. Nunca quién avisó ni qué dijo, ni los avisos sin medida (S4).
create function public.ids_avisos_sobre_mi() returns uuid[]
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(array_agg(a.id order by a.llego), '{}') from public.avisos a
  where a.sobre = auth.uid()
    and (a.prioridad = 'urgente' or exists (select 1 from public.decisiones d where d.aviso_id = a.id))
$$;

-- La cuenta puede ver planes: la pausa preventiva, la suspensión y la baja no (1.3).
create function public.puedo_ver_planes() returns boolean
language sql stable as $$
  select coalesce(public.mi_estado() in ('activa', 'pausa_pareja'), false)
$$;

-- La cuenta puede quedar en este formato: con pausa de pareja, solo en grupo (1.3).
create function public.puedo_quedar(formato text) returns boolean
language sql stable as $$
  select coalesce(public.mi_estado() = 'activa' or (public.mi_estado() = 'pausa_pareja' and formato <> 'pareja'), false)
$$;

-- ─── Reglas de 1.3, las mismas que la demo (src/lib/datos/reglas.ts) ──────────

create function public.prioridad_de(categoria text) returns text
language sql immutable as $$
  select case
    when categoria in ('violencia', 'sexual') then 'urgente'
    when categoria in ('identidad', 'dinero_datos') then 'alta'
    else 'normal'
  end
$$;

create function public.estado_tras_aviso(actual text, prioridad text) returns text
language sql immutable as $$
  select case
    when actual in ('suspendida', 'baja') then actual
    when prioridad = 'urgente' then 'pausa_preventiva'
    when prioridad = 'alta' and actual = 'activa' then 'pausa_pareja'
    else actual
  end
$$;

-- La medida del equipo nunca rebaja una suspensión ni una baja que vengan de otra decisión.
create function public.estado_tras_decision(actual text, medida text) returns text
language sql immutable as $$
  with g (estado, gravedad) as (values ('activa', 0), ('pausa_pareja', 1), ('pausa_preventiva', 1), ('suspendida', 3), ('baja', 4)),
  nuevo as (
    select case medida
      when 'pausa_pareja_7' then 'pausa_pareja'
      when 'pausa_pareja_30' then 'pausa_pareja'
      when 'suspension' then 'suspendida'
      when 'baja' then 'baja'
      else 'activa'
    end as estado
  )
  select case
    when (select gravedad from g where estado = actual) >= 3
     and (select gravedad from g where estado = actual) > (select gravedad from g, nuevo where g.estado = nuevo.estado)
    then actual
    else (select estado from nuevo)
  end
$$;

-- ─── Disparadores ──────────────────────────────────────────────────────────

-- Al llegar un aviso: quién, cuándo y la prioridad los pone la base de datos, nunca el cliente (F2).
create function public.aviso_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null then new.de := auth.uid(); end if;
  new.prioridad := public.prioridad_de(new.categoria);
  new.llego := now();
  new.estado := 'abierto';
  return new;
end $$;
create trigger aviso_antes before insert on public.avisos for each row execute function public.aviso_antes();

-- La medida automática (1.3): urgente, pausa preventiva; alta, pausa de pareja.
create function public.aviso_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update public.perfiles set estado = public.estado_tras_aviso(estado, new.prioridad) where id = new.sobre;
  return null;
end $$;
create trigger aviso_despues after insert on public.avisos for each row execute function public.aviso_despues();

create function public.decision_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from public.avisos where id = new.aviso_id and estado <> 'cerrado') then
    raise exception 'El aviso ya está cerrado' using errcode = 'check_violation';
  end if;
  new.equipo_id := auth.uid();
  new.fecha := now();
  return new;
end $$;
create trigger decision_antes before insert on public.decisiones for each row execute function public.decision_antes();

-- La decisión cierra el aviso y cambia el estado de la cuenta (1.3).
create function public.decision_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare quien uuid;
begin
  update public.avisos set estado = 'cerrado' where id = new.aviso_id returning sobre into quien;
  update public.perfiles set estado = public.estado_tras_decision(estado, new.medida) where id = quien;
  return null;
end $$;
create trigger decision_despues after insert on public.decisiones for each row execute function public.decision_despues();

create function public.revision_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    new.perfil_id := auth.uid();
    new.estado := 'abierta';
    new.creada := now();
  end if;
  return new;
end $$;
create trigger revision_antes before insert on public.revisiones for each row execute function public.revision_antes();

-- Revisión cambiada: la medida se retira y la cuenta vuelve a `activa` (1.3), salvo que el estado actual venga de
-- algo más grave que lo revisado (una suspensión o una baja de otra decisión no se rebajan).
create function public.revision_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare actual text; medida text;
begin
  if new.estado = 'cambiada' and old.estado = 'abierta' then
    select estado into actual from public.perfiles where id = new.perfil_id;
    if new.decision_id is null then
      if actual = 'pausa_preventiva' then
        update public.perfiles set estado = 'activa' where id = new.perfil_id;
      end if;
    else
      select d.medida into medida from public.decisiones d where d.id = new.decision_id;
      if not (actual = 'baja' and medida <> 'baja')
         and not (actual = 'suspendida' and medida not in ('suspension', 'baja')) then
        update public.perfiles set estado = 'activa' where id = new.perfil_id;
      end if;
    end if;
  end if;
  return null;
end $$;
create trigger revision_despues after update on public.revisiones for each row execute function public.revision_despues();

-- Apuntarse (7): el plan se bloquea mientras se cuentan las plazas, para que dos personas a la vez no pasen del
-- límite, y pasa a `lleno` con la última.
create function public.inscripcion_antes() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare cupo integer; dentro integer;
begin
  select plazas into cupo from public.planes where id = new.plan_id for update;
  select count(*) into dentro from public.inscripciones where plan_id = new.plan_id and estado = 'dentro';
  if dentro >= cupo then
    raise exception 'El plan está lleno' using errcode = 'check_violation';
  end if;
  if dentro + 1 = cupo then
    update public.planes set estado = 'lleno' where id = new.plan_id and estado = 'abierto';
  end if;
  return new;
end $$;
create trigger inscripcion_antes before insert on public.inscripciones for each row execute function public.inscripcion_antes();

-- Salir de un plan (7). Es la única forma de cambiar el estado de una inscripción desde el cliente: no se puede
-- volver a `dentro` ni tocar `ha_venido` o `no_vino` (R28 de conexión). Un plan lleno vuelve a abrirse.
create function public.salir_del_plan(plan uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update public.inscripciones set estado = 'salio' where plan_id = plan and perfil_id = auth.uid() and estado = 'dentro';
  if found then
    update public.planes set estado = 'abierto' where id = plan and estado = 'lleno' and inicio > now();
  end if;
end $$;

-- Bloquear cancela la quedada en pareja pendiente entre las dos cuentas (1.1).
create function public.bloqueo_despues() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update public.planes p set estado = 'cancelado'
  where p.formato = 'pareja' and p.estado in ('abierto', 'lleno', 'pospuesta_identidad') and p.inicio > now()
    and exists (select 1 from public.inscripciones i where i.plan_id = p.id and i.perfil_id = new.de and i.estado = 'dentro')
    and exists (select 1 from public.inscripciones i where i.plan_id = p.id and i.perfil_id = new.a and i.estado = 'dentro');
  return null;
end $$;
create trigger bloqueo_despues after insert on public.bloqueos for each row execute function public.bloqueo_despues();

-- ─── Vistas ────────────────────────────────────────────────────────────────

-- Lo que una persona ve de otra: nombre de pila, nivel, barrio y el sello (R15 y R16 de conexión).
-- Nunca el estado de la cuenta, la celda ni las preferencias. Sin bloqueos en ningún sentido (1.1).
create view public.perfiles_visibles with (security_barrier) as
  select p.id, p.nombre_pila, p.nivel, p.barrio, public.identidad_comprobada(p.id) as identidad_comprobada
  from public.perfiles p
  where auth.uid() is not null
    and (p.id = auth.uid() or (p.visible and p.estado in ('activa', 'pausa_pareja') and not public.bloqueo_con(p.id)));

-- La cola del equipo (12.1): sin `de` (S4). `personas_distintas` cuenta quién avisó sin decir quién (1.4).
create view public.cola_equipo with (security_barrier) as
  select a.id, a.categoria, a.texto, a.prioridad, a.estado, a.plan_id, a.sobre, a.llego,
         (select count(distinct x.de) from public.avisos x where x.sobre = a.sobre and x.estado <> 'cerrado')::int as personas_distintas
  from public.avisos a
  where public.es_equipo();

-- ─── RLS ───────────────────────────────────────────────────────────────────

alter table public.perfiles enable row level security;
alter table public.equipo enable row level security;
alter table public.identidades enable row level security;
alter table public.locales enable row level security;
alter table public.planes enable row level security;
alter table public.inscripciones enable row level security;
alter table public.bloqueos enable row level security;
alter table public.avisos enable row level security;
alter table public.decisiones enable row level security;
alter table public.revisiones enable row level security;
alter table public.avisos_pruebas enable row level security;
alter table public.suscripciones enable row level security;
alter table public.eventos enable row level security;
alter table public.notificaciones enable row level security;
alter table public.sesiones enable row level security;

create policy perfiles_leer on public.perfiles for select to authenticated using (id = auth.uid() or public.es_equipo());
create policy perfiles_crear on public.perfiles for insert to authenticated with check (id = auth.uid());
create policy perfiles_cambiar on public.perfiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy equipo_leer on public.equipo for select to authenticated using (perfil_id = auth.uid());

create policy identidades_leer on public.identidades for select to authenticated using (perfil_id = auth.uid() or public.es_equipo());

create policy locales_publicos on public.locales for select to anon using (estado = 'activo');
create policy locales_leer on public.locales for select to authenticated using (estado = 'activo' or public.es_equipo());
create policy locales_crear on public.locales for insert to authenticated with check (public.es_equipo());
create policy locales_cambiar on public.locales for update to authenticated using (public.es_equipo()) with check (public.es_equipo());

create policy planes_leer on public.planes for select to authenticated using (
  public.es_equipo()
  or (public.puedo_ver_planes() and (creado_por = auth.uid() or public.estoy_en_plan(id)))
  or (
    public.puedo_ver_planes()
    and not public.bloqueo_con(creado_por)
    and (organiza is null or not public.bloqueo_con(organiza))
    and not public.bloqueo_en_plan(id)
  )
);
create policy planes_crear on public.planes for insert to authenticated with check (
  creado_por = auth.uid() and (organiza is null or organiza = auth.uid()) and public.puedo_quedar(formato)
);
-- Quien crea el plan solo lo cambia mientras no esté cancelado o hecho, y solo puede dejarlo abierto o cancelarlo:
-- una quedada cancelada por un bloqueo no vuelve (1.1).
create policy planes_cambiar on public.planes for update to authenticated
  using (creado_por = auth.uid() and estado in ('abierto', 'lleno', 'pospuesta_identidad'))
  with check (creado_por = auth.uid() and estado in ('abierto', 'cancelado') and public.puedo_quedar(formato));

create policy inscripciones_leer on public.inscripciones for select to authenticated using (
  public.es_equipo() or (public.puedo_ver_planes() and (perfil_id = auth.uid() or public.estoy_en_plan(plan_id)))
);
create policy inscripciones_apuntarse on public.inscripciones for insert to authenticated with check (
  perfil_id = auth.uid() and estado = 'dentro'
  and exists (
    select 1 from public.planes p -- el plan pasa por la RLS de planes: si no lo ves, no te apuntas
    where p.id = plan_id and p.estado = 'abierto' and public.puedo_quedar(p.formato)
      and (not p.solo_identidad_comprobada or public.identidad_comprobada(auth.uid()))
  )
);
-- Solo la variante, y solo estando dentro. Salir va por `salir_del_plan()`.
create policy inscripciones_cambiar on public.inscripciones for update to authenticated
  using (perfil_id = auth.uid() and estado = 'dentro') with check (perfil_id = auth.uid() and estado = 'dentro');

create policy bloqueos_leer on public.bloqueos for select to authenticated using (de = auth.uid());
create policy bloqueos_crear on public.bloqueos for insert to authenticated with check (de = auth.uid());
create policy bloqueos_quitar on public.bloqueos for delete to authenticated using (de = auth.uid());

create policy avisos_leer on public.avisos for select to authenticated using (de = auth.uid());
create policy avisos_crear on public.avisos for insert to authenticated with check (de = auth.uid() and categoria <> 'filtro_automatico');

create policy decisiones_leer on public.decisiones for select to authenticated using (public.es_equipo() or public.sobre_de_aviso(aviso_id) = auth.uid());
create policy decisiones_crear on public.decisiones for insert to authenticated with check (public.es_equipo() and equipo_id = auth.uid());

create policy revisiones_leer on public.revisiones for select to authenticated using (perfil_id = auth.uid() or public.es_equipo());
create policy revisiones_pedir on public.revisiones for insert to authenticated with check (
  perfil_id = auth.uid() and (
    (decision_id is not null and exists (select 1 from public.decisiones d where d.id = decision_id and public.sobre_de_aviso(d.aviso_id) = auth.uid()))
    or (aviso_id is not null and public.sobre_de_aviso(aviso_id) = auth.uid() and public.mi_estado() = 'pausa_preventiva'
        and not exists (select 1 from public.decisiones d where d.aviso_id = revisiones.aviso_id))
  )
);
create policy revisiones_resolver on public.revisiones for update to authenticated
  using (public.es_equipo() and estado = 'abierta') with check (public.es_equipo() and estado in ('mantenida', 'cambiada'));

create policy avisos_pruebas_leer on public.avisos_pruebas for select to authenticated using (public.es_equipo());

create policy suscripciones_mias on public.suscripciones for all to authenticated using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());

create policy eventos_crear on public.eventos for insert to authenticated with check (perfil_id = auth.uid());
create policy eventos_leer on public.eventos for select to authenticated using (public.es_equipo());

create policy notificaciones_leer on public.notificaciones for select to authenticated using (perfil_id = auth.uid());

create policy sesiones_leer on public.sesiones for select to authenticated using (perfil_id = auth.uid() or public.es_equipo());
create policy sesiones_mias on public.sesiones for insert to authenticated with check (perfil_id = auth.uid());
create policy sesiones_cambiar on public.sesiones for update to authenticated using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
create policy sesiones_borrar on public.sesiones for delete to authenticated using (perfil_id = auth.uid());

-- ─── Permisos (F1, F2) ─────────────────────────────────────────────────────
-- Supabase da todo a `anon` y `authenticated` por defecto: se quita y se da solo lo que hace falta.

revoke all on all tables in schema public from anon, authenticated;

grant select (id, nombre, tipo, estado) on public.locales to anon; -- sin CIF ni acuerdo (F1)
grant select on public.perfiles_visibles to authenticated;
grant select on public.cola_equipo to authenticated;

grant select on public.perfiles to authenticated;
grant insert (id, nombre_pila, nivel, barrio, celda, mayor_de_edad, visible, avisos_push, avisos_correo, puntos_y_logros, posparto) on public.perfiles to authenticated;
grant update (nombre_pila, nivel, barrio, celda, visible, avisos_push, avisos_correo, puntos_y_logros, posparto) on public.perfiles to authenticated;

grant select on public.equipo, public.identidades, public.avisos_pruebas, public.notificaciones to authenticated;
grant select, insert, update on public.locales to authenticated;

grant select on public.planes to authenticated;
grant insert (formato, creado_por, organiza, punto_id, local_id, inicio, minutos, entreno_id, plazas, nivel, solo_identidad_comprobada, repite_de) on public.planes to authenticated;
grant update (punto_id, inicio, minutos, estado) on public.planes to authenticated;

grant select on public.inscripciones to authenticated;
grant insert (plan_id, perfil_id, estado, variante) on public.inscripciones to authenticated;
grant update (variante) on public.inscripciones to authenticated;

grant select, insert (de, a), delete on public.bloqueos to authenticated;

grant select on public.avisos to authenticated;
grant insert (sobre, categoria, texto, plan_id) on public.avisos to authenticated;

grant select on public.decisiones to authenticated;
grant insert (aviso_id, medida, norma, motivo) on public.decisiones to authenticated;

grant select on public.revisiones to authenticated;
grant insert (decision_id, aviso_id, texto) on public.revisiones to authenticated;
grant update (estado) on public.revisiones to authenticated;

grant select, insert, update, delete on public.suscripciones to authenticated;
grant insert (nombre, perfil_id, datos) on public.eventos to authenticated;
grant select on public.eventos to authenticated;
grant select, insert, update, delete on public.sesiones to authenticated;

-- Funciones: Supabase da `execute` a todo el mundo por defecto. Sin sesión, ninguna (F1). Con sesión, solo las que
-- usan las políticas y la capa `real`; los disparadores no se llaman a mano.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.es_equipo(), public.mi_estado(), public.bloqueo_con(uuid), public.estoy_en_plan(uuid), public.bloqueo_en_plan(uuid),
  public.identidad_comprobada(uuid), public.sobre_de_aviso(uuid), public.ids_avisos_sobre_mi(), public.puedo_ver_planes(),
  public.puedo_quedar(text), public.salir_del_plan(uuid)
to authenticated;
