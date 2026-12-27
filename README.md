# Propi

Catálogos online para vendedores de iPhones, celulares, electrodomésticos y accesorios en Argentina. El vendedor carga productos, comparte su enlace y recibe consultas por WhatsApp. Mercado Pago cobra **solo la suscripción a Propi**; los productos no se cobran en la plataforma.

Next.js 16, React 19, TypeScript, Supabase Auth/PostgreSQL/Storage y Mercado Pago para los planes Free/Premium.

## Funciones

- Catálogo público con búsqueda y filtros por categoría, condición, marca y precio.
- Fichas con marca, modelo, capacidad, RAM, salud de batería, color, condición, garantía, accesorios, stock y hasta 15 fotos.
- Condiciones: nuevo en caja, semitester, usado y reacondicionado.
- Consultas por WhatsApp con el enlace del producto, colecciones compartibles, reseñas y métricas básicas.
- Free: hasta 5 productos publicados y una colección activa. Premium: hasta 1.000 productos y 1.000 colecciones activas, con color y portada personalizados.
- Login con email o Google, recuperación de contraseña y suscripción a Premium con Mercado Pago.

## Desarrollo local

Usá Node.js 22.12 o posterior. En PowerShell, ejecutá `npm.cmd` y `npx.cmd` si la política del sistema bloquea los scripts `.ps1`.

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run db:start
npx.cmd supabase status
npm.cmd run db:reset
npm.cmd run dev
```

Copiá la URL, la clave pública y la clave secreta de Supabase local a `.env.local`. La aplicación abre en `http://localhost:3100`. El seed local contiene tiendas y productos ficticios sin cuentas con las que se pueda iniciar sesión.

Para probar el código:

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:db
npm.cmd run build
```

Las pruebas de navegador usan Playwright. Si no está instalado Chromium pero tenés Chrome, configurá `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` con la ruta de `chrome.exe` antes de ejecutar `npm.cmd run test:e2e`.

## Migración desde el portfolio inmobiliario

La migración [202612260001_product_catalog.sql](supabase/migrations/202612260001_product_catalog.sql) agrega las columnas de producto y conserva IDs, imágenes, colecciones, cuentas, eventos y facturación. Las propiedades inmobiliarias previas quedan guardadas con `catalog_ready=false` y no aparecen en el nuevo catálogo público. No se convierten automáticamente porque los campos de un inmueble no tienen una correspondencia fiable con marca, modelo o batería.

Los productos nuevos se guardan con `catalog_ready=true`. La migración actualiza las funciones públicas, las reglas de acceso a fotos y los límites Free/Premium para contar solo productos del nuevo catálogo. El nombre físico `properties` se mantiene por compatibilidad con las relaciones e historial existentes.

Antes de publicar en un entorno remoto, aplicá la migración a una copia de la base y comprobá las tiendas existentes. El build de Next necesita que la migración esté aplicada antes de servir el nuevo panel. No ejecutes `db reset` sobre datos útiles. El despliegue remoto y los cambios de base remota no se ejecutan automáticamente desde este repositorio.

## Pagos

La facturación existente de Premium se conserva: `/dashboard/billing`, checkout de suscripción, webhook y conciliación. Los importes y planes se configuran según [docs/MERCADOPAGO.md](docs/MERCADOPAGO.md). El catálogo no crea preferencias de compra ni procesa pagos por productos.

## Rutas principales

- `/`: presentación del producto.
- `/registro`, `/login`, `/onboarding`: cuenta y configuración de la tienda.
- `/dashboard/productos`: administración del catálogo.
- `/dashboard/portfolio`: perfil y publicación del catálogo (ruta interna conservada).
- `/:username`: catálogo público.
- `/:username/producto/:slug`: ficha pública.
- `/c/:token`: colección no listada.
- `/ejemplo`: tienda ficticia sin contacto real.

Las rutas antiguas de `/propiedad` y `/dashboard/propiedades` siguen disponibles temporalmente para no romper enlaces anteriores; la interfaz nueva enlaza a `/producto` y `/dashboard/productos`.

## Seguridad y operación

Supabase RLS aísla tiendas y productos por propietario. Las fotos están en un bucket privado y se sirven con URLs temporales cuando el recurso es público. Los borradores y los productos antiguos sin convertir permanecen privados. El vendedor es responsable de la veracidad de precio, stock, condición y garantía, y de contar con derechos sobre fotos y descripciones.

Para el despliegue, configurar Auth, URLs de redirección, SMTP, claves de Supabase y Mercado Pago. Las instrucciones de facturación y transición de esquemas están en `docs/`. Verificar backups de PostgreSQL y Storage antes de migrar una base con datos reales.
