import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicPortfolio } from "@/lib/public-data";
import { publicMetadata, webOrigin } from "@/lib/seo";
import { ProductView } from "@/screens/Catalog";
import JsonLd from "@/components/JsonLd";
type Props = { params: Promise<{ username: string; slug: string }> };
async function listing(params: Props["params"]) {
  const { username, slug } = await params;
  const data = await getPublicPortfolio(username);
  const property = data?.properties.find((p) => p.slug === slug);
  return { data, property };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data, property: p } = await listing(params);
  if (!data || !p)
    return publicMetadata({
      title: "Producto no disponible | Propi",
      noindex: true,
    });
  const a = data.profile;
  return publicMetadata({
    title: `${p.title} | ${a.first_name} ${a.last_name}`,
    description: p.description,
    path: `/${a.username}/producto/${p.slug}`,
    image: p.images.length
      ? `/api/og?username=${encodeURIComponent(a.username)}&slug=${encodeURIComponent(p.slug)}`
      : undefined,
  });
}
export default async function Page({ params }: Props) {
  const { data, property: p } = await listing(params);
  if (!data || !p) notFound();
  const url = `${webOrigin()}/${data.profile.username}/producto/${p.slug}`;
  return (
    <>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.title,
          description: p.description,
          url,
          image: p.images.length
            ? `${webOrigin()}/api/og?username=${encodeURIComponent(data.profile.username)}&slug=${encodeURIComponent(p.slug)}`
            : undefined,
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: p.currency,
            url,
            availability: p.stock > 0 && p.status !== "vendida" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          },
          brand: { "@type": "Brand", name: p.brand },
          model: p.model,
          itemCondition: p.condition === "nuevo" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
        }}
      />
      <ProductView product={p} profile={data.profile} demo={false} preview={false} />
    </>
  );
}
