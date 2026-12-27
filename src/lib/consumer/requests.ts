import { randomBytes } from "node:crypto";
import { z } from "zod";

export const consumerSchema = z.object({
  kind: z.enum(["arrepentimiento", "baja"]),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  detail: z.string().trim().max(600).default(""),
}).strict();
export type ConsumerRequest = z.infer<typeof consumerSchema>;
export const requestCode = (kind: ConsumerRequest["kind"]) =>
  `${kind === "baja" ? "BAJA" : "ARR"}-${randomBytes(5).toString("hex").toUpperCase()}`;

type Dependencies = {
  origin: string;
  allow: (key: string) => Promise<boolean>;
  save: (row: ConsumerRequest & { code: string }) => Promise<void>;
};
const reply = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** El código se informa solo después de guardar: nunca se confirma un pedido perdido. */
export async function handleConsumerRequest(request: Request, { origin, allow, save }: Dependencies) {
  if (request.headers.get("origin") !== origin)
    return reply({ message: "No pudimos validar el origen de la solicitud." }, 403);
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 4096) return reply({ message: "El mensaje es demasiado largo." }, 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return reply({ message: "Revisá los datos enviados." }, 400); }
  const parsed = consumerSchema.safeParse(body);
  if (!parsed.success) return reply({ message: "Revisá tu nombre y tu email." }, 400);
  try {
    const ip = (request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
    if (!(await allow(ip))) return reply({ message: "Recibimos varios pedidos seguidos. Esperá unos minutos o escribinos por email." }, 429);
    const code = requestCode(parsed.data.kind);
    await save({ ...parsed.data, code });
    return reply({ code }, 201);
  } catch {
    return reply({ message: "No pudimos registrar tu pedido. Intentá de nuevo o escribinos por email." }, 503);
  }
}
