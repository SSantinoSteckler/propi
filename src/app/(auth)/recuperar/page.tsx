import { redirect } from "next/navigation";
import { EMAIL_ACCESS } from "@/lib/config";
import Auth from "@/screens/Auth";
export const metadata = { title: "Recuperar acceso | Cato" };
export default function Page() {
  if (!EMAIL_ACCESS) redirect("/login");
  return <Auth mode="recuperar" />;
}
