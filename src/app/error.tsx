"use client";
import { Button } from "../components/ui";
import { SUPPORT_EMAIL } from "../lib/contact";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container section">
      <h1>No pudimos cargar esta página.</h1>
      <p>
        Intentá nuevamente en unos minutos. Si el problema continúa, escribinos a{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
      <Button onClick={reset}>Volver a intentar</Button>
    </main>
  );
}
