import { redirect } from "next/navigation";
import { BILLING_ENABLED } from "@/lib/config";
export default function Layout({ children }: { children: React.ReactNode }) {
  if (!BILLING_ENABLED) redirect("/dashboard");
  return children;
}
