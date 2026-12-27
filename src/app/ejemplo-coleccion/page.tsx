import { CollectionView } from "@/screens/Catalog";
import { demoProfile, demoProperties } from "@/lib/demo";
import type { PublicCollection } from "@/types/domain";
export const metadata = {
  title: "Colección de ejemplo | Cato",
  robots: { index: false, follow: false },
};
export default function Page() {
  const data = {
    collection: {
      name: "iPhones disponibles",
      description:
        "Una selección ficticia de demostración. Sin datos de clientes reales.",
      created_at: "2026-10-01T12:00:00Z",
      token: "demo",
    },
    profile: demoProfile,
    properties: demoProperties.filter((p) => p.category === "iphone" && p.stock > 0),
  } as PublicCollection;
  return <CollectionView data={data} demo />;
}
