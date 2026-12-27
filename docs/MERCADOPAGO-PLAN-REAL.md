# Preparación del plan real

El administrador verifica por GET que el token identifica al vendedor esperado,
de Argentina, y que su marcador de cuenta ficticia coincide con el entorno.
No publica variables en Vercel ni modifica `.env.local`. Detener Next.js mientras
el archivo local tenga el token real combinado con la configuración de prueba.

## SQL pendiente de autorización

Archivo: `supabase/migrations/202610200004_plan_registry_scope.sql`.

Solo cambia el registro administrativo `public.billing_plan_registry`:

- Agrega `environment` (por defecto `legacy`) y `seller_id` (por defecto NULL).
- Reemplaza el CHECK que obligaba a usar `key='premium'` por un CHECK que también
  permite `premium:<entorno>:<vendedor>`, con vendedor ficticio restringido a test.
- Agrega unicidad de `(environment, seller_id)`; conserva la unicidad del ID remoto.
- Conserva la fila `premium`, su ID, sus fechas y su estado de creación. No afirma
  que el vendedor de una fila heredada haya sido verificado ni la reclasifica.
- Conserva RLS y permisos: solo administración; sin acceso anon/authenticated.
- No cambia RPCs, suscripciones, pagos, entitlements ni publicaciones.

Es transaccional, con espera por locks de 3 segundos y límite por sentencia de
15 segundos. No contiene DROP TABLE, TRUNCATE, DELETE ni UPDATE de filas.
El DROP CONSTRAINT solo reemplaza el CHECK anterior dentro de la transacción.
Si falla, ejecutar ROLLBACK en esa sesión y revisar la causa; no repetir a ciegas.
El código anterior puede seguir consultando/escribiendo la fila `premium`.
Las versiones desplegadas no necesitan este cambio para servir la aplicación:
solo el nuevo administrador de planes requiere aplicarlo antes de escribir.

**No ejecutar Expand ni Contract. No aplicar este SQL remoto sin autorización.**

Verificación de lectura antes:

```sql
SELECT key, provider_plan_id, creation_started, created_at
FROM public.billing_plan_registry ORDER BY key;
```

Después, comparar esos mismos campos en la fila `premium`, y consultar:

```sql
SELECT key, environment, seller_id, provider_plan_id, creation_started
FROM public.billing_plan_registry ORDER BY key;
SELECT relrowsecurity
FROM pg_class WHERE oid = 'public.billing_plan_registry'::regclass;
SELECT role_name,
  has_table_privilege(role_name, 'public.billing_plan_registry', 'SELECT') AS can_read,
  has_table_privilege(role_name, 'public.billing_plan_registry', 'INSERT') AS can_insert,
  has_table_privilege(role_name, 'public.billing_plan_registry', 'UPDATE') AS can_update
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS roles(role_name);
```

RLS debe seguir en true; anon/authenticated sin permisos y service_role con ellos.
La fila heredada tendrá environment=legacy y seller_id=NULL. Se conserva intacta.

## Comandos administrativos

El Access Token se carga de `.env.local`; nunca se pasa como argumento. Los flags
solo fijan el alcance de esta ejecución y la URL pública, sin editar variables.
El ID del vendedor real se confirmó manualmente mediante `/users/me`.

Consultas/vista previa antes de autorizar recursos:

```powershell
npm.cmd run billing:plan -- --verify-seller --environment production --seller-id 1355208203
npm.cmd run billing:plan -- --search --environment production --seller-id 1355208203
npm.cmd run billing:plan -- --dry-run --environment production --seller-id 1355208203 --site-url https://propi-psi.vercel.app
```

Antes de crear, revisar `MERCADOPAGO_PRO_PLAN_ID` local: no puede seguir apuntando
al plan ficticio. Si lo hace, guardar su ID por separado y quitar esa asignación
local tras revisión; el script no la ignora ni la cambia automáticamente.
Las variables de Vercel se mantienen sin cambios hasta una activación posterior.

**Solo después de autorizar/aplicar el SQL y autorizar la creación:**

```powershell
npm.cmd run billing:plan -- --create --environment production --seller-id 1355208203 --site-url https://propi-psi.vercel.app
```

Verifica la identidad antes de escribir. Bajo lock por vendedor/entorno busca
todos los resultados de `/preapproval_plan/search?q=Propi Premium` sin excluir
planes inactivos. Si hay un plan exacto y válido lo reutiliza; si hay varios o
uno incompatible, se detiene y requiere revisión, sin crear un reemplazo.
Solo una búsqueda completa sin candidatos permite un POST a `/preapproval_plan`.

La solicitud crea `Propi Premium`, ARS 14900 cada 1 mes, sin prueba gratuita,
con retorno `https://propi-psi.vercel.app/dashboard/billing/return`.
La fila nueva será `premium:production:1355208203`. El intento se guarda antes del
POST y el ID antes del GET de validación. Un fallo ambiguo impide otro POST;
revisar `--search` y usar `--adopt ID` explícitamente si corresponde. No sobrescribe
un ID ya registrado. No crea compradores, suscripciones ni cobros.

El resultado imprime el ID no secreto para configurar más adelante en
`MERCADOPAGO_PRO_PLAN_ID`. Validación posterior de solo lectura:

```powershell
npm.cmd run billing:plan -- --environment production --seller-id 1355208203 --site-url https://propi-psi.vercel.app
```

Referencia: [buscar planes](https://www.mercadopago.com.ar/developers/es/reference/online-payments/subscriptions/search-preapproval-plan/get),
[crear plan](https://www.mercadopago.com.ar/developers/es/reference/online-payments/subscriptions/create-preapproval-plan/post).
