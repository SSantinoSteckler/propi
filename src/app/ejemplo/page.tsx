import { CatalogView } from "@/screens/Catalog";
import { demoPortfolio } from "@/lib/demo";
export const metadata = {
  title: "Catálogo de ejemplo | Cato",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <CatalogView data={demoPortfolio} demo />;
}
