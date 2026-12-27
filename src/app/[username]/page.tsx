import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicPortfolio } from "@/lib/public-data";
import { publicMetadata, webOrigin } from "@/lib/seo";
import { CatalogView } from "@/screens/Catalog";
import JsonLd from "@/components/JsonLd";
type Props = { params: Promise<{ username: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const data = await getPublicPortfolio(username);
  if (!data)
    return publicMetadata({
      title: "Catálogo no disponible | Propi",
      noindex: true,
    });
  const p = data.profile;
  return publicMetadata({
    title: `${p.agency || `${p.first_name} ${p.last_name}`} | Catálogo de productos`,
    description: p.bio,
    path: `/${p.username}`,
    image: p.avatar_path
      ? `/api/og?username=${encodeURIComponent(p.username)}`
      : undefined,
  });
}
export default async function Page({ params }: Props) {
  const { username } = await params;
  const data = await getPublicPortfolio(username);
  if (!data) notFound();
  const p = data.profile;
  return (
    <>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Store",
          url: `${webOrigin()}/${p.username}`,
          name: p.agency || `${p.first_name} ${p.last_name}`,
          description: p.bio,
          areaServed: "Argentina",
        }}
      />
      <CatalogView data={data} demo={false} />
    </>
  );
}
