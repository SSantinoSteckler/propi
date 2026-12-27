import ConsumerRequest from "@/features/consumer/ConsumerRequest";
export const metadata = {
  title: "Botón de arrepentimiento | Propi",
  alternates: { canonical: "/arrepentimiento" },
};
export default function Page() {
  return <ConsumerRequest kind="arrepentimiento" />;
}
