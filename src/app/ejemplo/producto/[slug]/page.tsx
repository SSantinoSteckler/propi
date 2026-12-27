import { notFound } from "next/navigation";
import { ProductView } from "@/screens/Catalog";
import { demoProfile, demoProperties } from "@/lib/demo";
export const metadata = {
  title: "Producto ficticio de ejemplo | Propi",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = demoProperties.find((p) => p.slug === slug);
  if (!property) notFound();
  return (
    <ProductView product={property} profile={demoProfile} demo preview={false} />
  );
}
