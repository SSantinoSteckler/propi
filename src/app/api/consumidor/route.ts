import { createHmac } from "node:crypto";
import { SITE_URL } from "@/lib/config";
import { handleConsumerRequest } from "@/lib/consumer/requests";
import { adminDb } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function POST(request: Request) {
  return handleConsumerRequest(request, {
    origin: SITE_URL,
    allow: async (ip) => {
      // Se guarda un resumen de la IP, nunca la IP.
      const key = createHmac("sha256", process.env.SUPABASE_SECRET_KEY || "").update(`consumidor|${ip}`).digest("hex").slice(0, 32);
      const { data, error } = await adminDb().rpc("billing_rate_limit", { p_key: `consumer:${key}`, p_limit: 5, p_seconds: 600 });
      if (error) throw error;
      return Boolean(data);
    },
    save: async (row) => {
      const { error } = await adminDb().from("consumer_requests").insert(row);
      if (error) throw error;
    },
  });
}
