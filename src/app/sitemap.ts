import type { MetadataRoute } from "next";
import { publicDb } from "@/lib/public-data";
import { webOrigin } from "@/lib/seo";
const STATIC = ["/", "/terminos", "/privacidad", "/arrepentimiento", "/baja"];
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const client = publicDb();
  if (!client) return STATIC.map((path) => ({ url: webOrigin() + path }));
  const { data, error } = await client.rpc("public_sitemap");
  if (error) throw error;
  return [...STATIC, ...(data as { path: string }[]).map((x) => x.path)].map(
    (path) => ({ url: webOrigin() + path }),
  );
}
