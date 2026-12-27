"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button, Logo } from "../../components/ui";
import { ContactCard } from "../../components/ContactCard";
import { SUPPORT_EMAIL } from "../../lib/contact";

const copy = {
  arrepentimiento: {
    title: "Botón de arrepentimiento",
    text: "Si contrataste Premium hace 10 días corridos o menos, podés arrepentirte y pedir la revocación de la contratación.",
    action: "Arrepentirme de la contratación",
  },
  baja: {
    title: "Botón de baja de servicio",
    text: "Pedí la baja de tu suscripción Premium para que no haya nuevos cobros. Tus productos no se borran.",
    action: "Pedir la baja",
  },
};
export default function ConsumerRequest({ kind }: { kind: keyof typeof copy }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [code, setCode] = useState("");
  const { title, text, action } = copy[kind];
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/consumidor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, name: form.get("name"), email: form.get("email"), detail: form.get("detail") }),
      });
      const result = await response.json();
      if (!response.ok) setError(result.message);
      else setCode(result.code);
    } catch { setError(`No pudimos conectarnos. Intentá de nuevo o escribinos a ${SUPPORT_EMAIL}.`); }
    finally { setBusy(false); }
  }
  return (
    <main className="container legal-page consumer-page">
      <Logo />
      <Link className="back-link" href="/">Volver al inicio</Link>
      <h1>{title}</h1>
      {code ? (
        <div className="success-panel" role="status">
          <Check size={28} aria-hidden="true" />
          <h2>Registramos tu pedido</h2>
          <p>Tu código de gestión es <strong>{code}</strong>. Guardalo: sirve como constancia de tu solicitud.</p>
          <p>Vamos a procesarlo y escribirte al email que nos dejaste.</p>
        </div>
      ) : (
        <>
          <p>{text}</p>
          <p>No hace falta que inicies sesión ni que expliques el motivo.</p>
          <form className="form-panel" onSubmit={submit}>
            <label>Nombre y apellido<input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
            <label>Email de tu cuenta de Propi<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
            <label>Comentario (opcional)<textarea name="detail" rows={3} maxLength={600} /></label>
            {error && <p className="field-error" role="alert">{error}</p>}
            <Button type="submit" busy={busy}>{action}</Button>
          </form>
        </>
      )}
      <ContactCard />
    </main>
  );
}
