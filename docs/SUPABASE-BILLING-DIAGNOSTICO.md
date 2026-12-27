# Diagnóstico de Facturación en Vercel

La implementación con `sb_secret_` ya normaliza el último transporte del SDK:
la clave va solo en `apikey`, se elimina Authorization y se fija un User-Agent
de servidor. Con una clave legacy JWT se conserva el Bearer administrativo.
No se utiliza la sesión del usuario como credencial administrativa. No cambiar
estos mecanismos ni desactivar RLS para diagnosticar un 401.

Referencia: [migración de API keys de Supabase](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys).

El log `supabase_admin_auth` solo se emite si Supabase responde 401 o 403. Si la
RPC responde 200 y Propi rechaza después la cuenta ficticia con 403, ese log no
debe aparecer. Tampoco cubre fallos de red, RPC inexistente ni todas las causas
que el servidor resumía como DATABASE_UNAVAILABLE.

## Cambio mínimo preparado

Los fallos de status, después de autenticar al usuario, mantienen sus códigos HTTP y mensajes, y ahora incluyen
`diagnostic.version = billing-db-v2` en el JSON. Se informa:

- Commit y entorno del despliegue, si Vercel los proporciona en runtime.
- Presencia y tipo de clave, sin valor, hash ni fragmentos de ella.
- Operación fija, HTTP original de Supabase y código PostgREST de una lista cerrada.
- Categoría fija de rechazo, sin mensajes originales, hints, tokens ni datos de usuario.

El clasificador usa el error ya devuelto por el SDK. No añade consultas, rutas,
variables, llamadas a Mercado Pago, escrituras ni cambios de permisos.
Las respuestas siguen con Cache-Control: no-store. La información adicional
corresponde a errores del servidor o al bloqueo de ámbito; no se publica para
solicitudes sin autenticar. No se cambia qué cuenta puede leer o contratar.

## Verificación

Primero consultar el JSON actual de GET /api/billing/status en Network del
navegador. Si el 403 ya contiene `BILLING_SCOPE_MISMATCH` con la cuenta ficticia,
la consulta administrativa pasó y el bloqueo es correcto. No mover esa cuenta
a producción ni concederle Premium real.

Si continúa un 503, publicar el diagnóstico solo tras autorización. Después
esperar el despliegue Ready y reproducir con la cuenta ficticia designada. Su
control se ejecuta antes del rate limit y de cualquier sincronización. Copiar
únicamente Response/Respuesta del request, no sus headers, cookies o tokens.

| Resultado | Interpretación y acción |
| --- | --- |
| BILLING_SCOPE_MISMATCH / 403 | Base consultada; usuario reservado para test, rechazado en producción como corresponde. |
| BILLING_NOT_CONFIGURED | Falta alguna configuración requerida; no demuestra clave inválida. |
| INVALID_ADMIN_CONFIGURATION | Formato administrativo inválido o clave del tipo incorrecto; no se debe enviar así. |
| API_KEY_REJECTED / upstreamStatus 401 | Supabase declaró la API key inválida; comprobar proyecto, vigencia y valor usado por ese despliegue. |
| JWT_REJECTED / upstreamStatus 401 | Revisar tipo de clave y el diagnóstico de encabezados; nunca enviar sb_secret como JWT. |
| BROWSER_CONTEXT_REJECTED | Proveedor declaró uso de navegador; revisar User-Agent del request real. |
| AUTH_REJECTION_UNSPECIFIED | 401/403 sin motivo reconocido: no atribuir automáticamente a credencial inválida. |
| INSUFFICIENT_PERMISSIONS / 42501 | Comprobar permisos de la RPC y rol con SQL de lectura; no desactivar RLS. |
| RPC_NOT_AVAILABLE / PGRST202 | Función/firma ausente o caché de esquema; inventariar, no volver a ejecutar migraciones a ciegas. |
| CONNECTION_FAILED / upstreamStatus 0 | No hubo respuesta HTTP válida; revisar conectividad y timeout. |
| UPSTREAM_UNAVAILABLE / upstreamStatus 5xx | Error del servicio remoto; conservar restricciones y volver a diagnosticar. |

Comparar `deploymentCommit` con el commit Ready de Production. Si falta version
billing-db-v2, esa respuesta no contiene esta implementación. Un commit null
significa que Vercel no proporcionó la variable, no prueba por sí solo una
versión vieja. Las variables de Settings pueden diferir del snapshot del
despliegue: no cambiar secretos ni redeployar sin revisar el despliegue afectado.

La pantalla pública del vendedor no demuestra que un comprador real pueda
contratar. No iniciar pagos ni considerar habilitado el lanzamiento comercial
hasta resolver el error y verificar con una cuenta no reservada para test.
