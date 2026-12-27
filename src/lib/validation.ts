import { z } from "zod";
// Spanish fallback for every rule without its own message.
z.setErrorMap((issue, ctx) => {
  if (issue.code === "too_small")
    return {
      message:
        issue.type === "string"
          ? `Completá este dato (mínimo ${issue.minimum} caracteres).`
          : `El valor mínimo es ${issue.inclusive ? issue.minimum : "mayor a " + issue.minimum}.`,
    };
  if (issue.code === "too_big")
    return {
      message:
        issue.type === "string"
          ? `Usá hasta ${issue.maximum} caracteres.`
          : `El valor máximo es ${issue.maximum}.`,
    };
  if (issue.code === "invalid_type")
    return {
      message:
        issue.expected === "number" || issue.expected === "integer"
          ? "Ingresá un número entero válido."
          : "Completá este dato.",
    };
  if (issue.code === "custom") return { message: ctx.defaultError };
  return { message: "Revisá este dato." };
});
export const reserved = [
  "dashboard",
  "login",
  "registro",
  "recuperar",
  "actualizar-clave",
  "onboarding",
  "c",
  "r",
  "api",
  "ejemplo",
  "ejemplo-coleccion",
  "privacidad",
  "terminos",
  "assets",
  "arrepentimiento",
  "baja",
  "demo",
  "admin",
  "propi",
  "cato",
  "soporte",
  "ayuda",
  "contacto",
  "planes",
  "precios",
  "blog",
  "www",
];
export const usernameSchema = z
  .string()
  .min(3, "Usá al menos 3 caracteres.")
  .max(48)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Usá letras minúsculas, números y guiones.",
  )
  .refine((v) => !reserved.includes(v), "Este nombre está reservado.");
export const authSchema = z.object({
  email: z.string().email("Ingresá un email válido."),
  password: z.string().min(8, "Usá al menos 8 caracteres.").max(128),
});
export const profileSchema = z.object({
  first_name: z.string().min(2, "Ingresá tu nombre.").max(80),
  last_name: z.string().min(2, "Ingresá tu apellido.").max(80),
  username: usernameSchema,
  bio: z.string().max(600),
  city: z.string().min(2, "Ingresá tu ciudad o localidad."),
  province: z.string().min(2, "Ingresá tu provincia."),
  whatsapp: z
    .string()
    .regex(
      /^\+?[1-9][0-9]{9,14}$/,
      "Usá código de país y número, sin espacios. Ej.: 5491123456789.",
    ),
  agency: z.string().max(120),
  professional_mode: z.enum(["independiente", "corredor", "colaborador"]),
  license: z.string().max(120),
  jurisdiction: z.string().max(160),
  responsible_broker: z.string().max(200),
  instagram: z
    .string()
    .max(80)
    .regex(/^@?[a-zA-Z0-9._]*$/, "Ingresá solo tu usuario de Instagram."),
  website: z.union([z.literal(""), z.string().url().startsWith("https://")], {
    errorMap: () => ({ message: "Ingresá la dirección completa, empezando con https://" }),
  }),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  show_closed: z.boolean(),
});
export const propertySchema = z
  .object({
    title: z
      .string()
      .min(5, "Usá un título de al menos 5 caracteres.")
      .max(160),
    description: z
      .string()
      .min(20, "Contanos un poco más: mínimo 20 caracteres.")
      .max(8000),
    category: z.enum(["iphone", "celular", "electrodomestico", "accesorio", "otro"]),
    brand: z.string().min(2, "Ingresá la marca.").max(80),
    model: z.string().min(2, "Ingresá el modelo.").max(120),
    condition: z.enum(["nuevo", "semitester", "usado", "reacondicionado"]),
    storage_gb: z.coerce.number().int().positive().nullable(),
    ram_gb: z.coerce.number().int().positive().nullable(),
    power_watts: z.coerce.number().int().positive().nullable(),
    capacity_liters: z.coerce.number().positive().nullable(),
    energy_rating: z.string().max(20),
    battery_health: z.coerce.number().int().min(1).max(100).nullable(),
    color_name: z.string().max(80),
    stock: z.coerce.number().int().min(0),
    warranty_months: z.coerce.number().int().min(0).max(120),
    box_included: z.boolean(),
    charger_included: z.boolean(),
    accessories: z.string().max(500),
    technical_specs: z.string().max(3000),
    price: z.coerce.number().positive("Ingresá un precio mayor a cero."),
    currency: z.enum(["USD", "ARS"]),
    status: z.enum([
      "borrador",
      "disponible",
      "reservada",
      "vendida",
      "alquilada",
      "pausada",
    ]),
  })
  .refine((v) => v.battery_health === null || v.category === "iphone" || v.category === "celular", {
    path: ["battery_health"],
    message: "La salud de batería corresponde a celulares.",
  });
export const reviewSchema = z.object({
  display_name: z.string().min(2).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().min(20, "Escribí al menos 20 caracteres.").max(2000),
  privacy: z.literal(true, {
    errorMap: () => ({
      message: "Necesitamos tu consentimiento para publicar la reseña.",
    }),
  }),
  honeypot: z.string().max(0),
});
