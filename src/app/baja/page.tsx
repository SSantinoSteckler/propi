import ConsumerRequest from "@/features/consumer/ConsumerRequest";
export const metadata = {
  title: "Botón de baja de servicio | Propi",
  alternates: { canonical: "/baja" },
};
export default function Page() {
  return <ConsumerRequest kind="baja" />;
}
