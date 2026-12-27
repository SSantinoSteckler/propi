// Configuración local compartida por enlaces, SEO y validación de origen.
// Registro e ingreso con email y contraseña. Necesita un SMTP propio en Supabase
// para confirmar cuentas y recuperar claves; hasta entonces se usa solo Google.
export const EMAIL_ACCESS = process.env.NEXT_PUBLIC_EMAIL_ACCESS === "1";
// Planes pagos. Apagado durante el lanzamiento: se ocultan las pantallas de pago y no
// se aceptan contrataciones. Para reactivar, ver docs/PLANES-PAGOS.md.
export const BILLING_ENABLED = process.env.NEXT_PUBLIC_BILLING === "1";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3100";

// Dirección anterior: las páginas redirigen a SITE_URL y /api sigue respondiendo,
// porque Mercado Pago envía ahí los avisos de pago.
export const LEGACY_HOST = "propi-psi.vercel.app";
