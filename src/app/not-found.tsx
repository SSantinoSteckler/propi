import Link from "next/link";
import { Empty, Logo } from "../components/ui";
export default function NotFoundPage() {
  return <main className="container section"><Logo /><Empty title="No encontramos esta página"
    description="El enlace puede haber cambiado o el catálogo no está publicado."
    action={<Link className="btn" href="/">Volver al inicio</Link>} /></main>;
}
