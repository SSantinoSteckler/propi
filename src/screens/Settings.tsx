"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { PageHeading } from "../components/ui";
import { BILLING_ENABLED, EMAIL_ACCESS } from "../lib/config";
import { Sk } from "../components/Skeletons";
import { getPlan } from "../services/data";
import { useAuth } from "../features/auth/AuthProvider";
import { ContactCard } from "../components/ContactCard";
export default function Settings() {
  const { session } = useAuth();
  const plan = useQuery({ queryKey: ["plan"], queryFn: getPlan, enabled: BILLING_ENABLED });
  return (
    <>
      <PageHeading
        title="Configuración"
        description="Lo esencial para administrar tu espacio."
      />
      <section className="form-panel">
        <h2>Tu cuenta</h2>
        <label>
          Email
          <input value={session?.user.email || ""} readOnly />
        </label>
        <p className="form-note">
          Este email es privado y no se muestra en tu catálogo.
        </p>
        {EMAIL_ACCESS && (
          <Link className="btn btn-outline" href="/recuperar">
            Cambiar contraseña
          </Link>
        )}
      </section>
      {BILLING_ENABLED && <section className="form-panel settings-plan">
        <div>
        <span className="eyebrow">Tu plan actual</span>
        <h2>
          {plan.isLoading
            ? <Sk inline w={72} h={20} />
            : plan.data?.plan === "pro"
              ? "Premium"
              : "Free"}
        </h2>
        <p>
          {plan.isLoading
            ? <Sk inline w="70%" h={11} />
            : plan.data?.plan === "pro"
            ? "Hasta 1.000 productos y colecciones, colores y portada personalizados."
            : "Un catálogo, hasta 5 productos publicados, una colección activa, reseñas y métricas básicas."}
        </p>
        </div>
        <Link className="btn btn-outline" href="/dashboard/billing">Ver planes y facturación</Link>
      </section>}
      <section className="form-panel">
        <h2>Tus datos</h2>
        <p>
          Podés despublicar tu catálogo desde Mi tienda. Para solicitudes
          sobre datos o moderación, escribinos por el canal de contacto de abajo.
        </p>
        <Link className="text-link settings-link" href="/privacidad">
          Consultar política de privacidad
        </Link>
      </section>
      <ContactCard />
    </>
  );
}
