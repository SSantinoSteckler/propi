import { SITE_URL } from "./config";

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
/** Nombre de tienda para el link: hasta 48 caracteres, sin guion final. */
export const storeSlug = (s: string) => slugify(s).slice(0, 48).replace(/-$/, "");
export const price = (value: number, currency = "USD") =>
  `${currency === "USD" ? "USD" : "$"} ${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value)}`;
export const area = (value: number) =>
  `${new Intl.NumberFormat("es-AR").format(value)} m²`;
export const siteUrl = () => SITE_URL;
export const whatsapp = (phone: string, message: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
export async function copyLink(path: string) {
  await navigator.clipboard.writeText(`${siteUrl()}${path}`);
}
export const statusLabel: Record<string, string> = {
  borrador: "Borrador",
  disponible: "Disponible",
  reservada: "Reservada",
  vendida: "Agotado",
  alquilada: "Agotado",
  pausada: "Pausada",
};
const GENERIC_ERROR = "No pudimos completar la operación. Intentá nuevamente.";
// Supabase Auth and the browser report these in English.
const KNOWN_ERRORS: [RegExp, string][] = [
  [/invalid login/i, "Revisá tu email y contraseña."],
  [/email not confirmed/i, "Todavía no confirmaste tu email. Abrí el enlace que te enviamos (revisá también el correo no deseado)."],
  [/already (been )?registered|already exists/i, "Ya existe una cuenta con ese email. Ingresá o recuperá tu contraseña."],
  [/rate limit|too many requests|only request this after/i, "Hiciste varios intentos seguidos. Esperá unos minutos y probá de nuevo."],
  [/error sending .*email|email address not authorized/i, "No pudimos enviar el correo. Probá continuar con Google o intentá más tarde."],
  [/email address .*invalid|unable to validate email/i, "Ingresá un email válido."],
  [/different from the old password/i, "La nueva contraseña tiene que ser distinta de la anterior."],
  [/weak|password should/i, "Elegí una contraseña más segura: al menos 8 caracteres, con letras y números."],
  [/session missing|jwt expired|invalid refresh token|refresh token not found/i, "Tu sesión venció. Volvé a ingresar."],
  [/failed to fetch|networkerror|load failed/i, "No pudimos conectarnos. Revisá tu conexión e intentá de nuevo."],
];
export function errorMessage(error: unknown) {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error && "message" in error
        ? String(error.message)
        : GENERIC_ERROR;
  const known = KNOWN_ERRORS.find(([pattern]) => pattern.test(msg));
  if (known) return known[1];
  if (/unique|duplicate/i.test(msg))
    return "Ese link ya está en uso. Probá con otro, por ejemplo sumando tu ciudad.";
  // Database rules raise P0001 with Spanish copy; other coded errors are technical.
  const code =
    typeof error === "object" && error && "code" in error
      ? String(error.code)
      : "";
  if (/^(PGRST\w+|(?!P0001)[0-9A-Z]{5})$/.test(code)) return GENERIC_ERROR;
  return msg;
}
