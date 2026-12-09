# Supabase: cómo se aplican las migraciones

Proyecto `movi.deporte` (ref `adgrbgkhiptgmyzabtfu`, Zúrich). Migraciones en `supabase/migrations/`.
Una migración aplicada no se edita (F3 de app core): los cambios van en una migración nueva.

## Desde el Mac de José (hoy)

1. **Desconecta la VPN del trabajo.** Con ella puesta la CLI falla con «Transport error».
2. Desde la raíz del repo, ya en `main` y con la PR fusionada:

   ```sh
   npx supabase db push --remote
   ```

3. Comprueba que quedó aplicada (no pide contraseña):

   ```sh
   npx supabase migration list --remote
   npx supabase db query --remote --read-only "select c.relname as tabla, c.relrowsecurity as rls, (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as politicas from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind in ('r', 'p') order by 1;"
   ```

   Toda tabla de `public` debe salir con `rls = true` y al menos una política.
   Sin la CLI, pega la misma consulta en Supabase › SQL Editor.

## Que se apliquen solas al fusionar (integración de GitHub)

En Supabase › Project Settings › Integrations › GitHub:

- Repositorio: `ajosecorreaferreira-web/movi`.
- Supabase directory (ruta de trabajo): `.` (la carpeta `supabase/` está en la raíz).
- **Deploy to production**: activado, con rama de producción `main`.
- Automatic branching (una base por PR): opcional; crea bases de prueba y puede costar dinero.

Con eso, cada fusión en `main` aplica las migraciones nuevas. Comprueba después con `migration list`.
