"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import {
  PageHeading,
  Empty,
  AddLink,
  ErrorBox,
  Button,
} from "../components/ui";
import {
  getProfile,
  getProperties,
  getCollections,
  getEvents,
  getReviews,
} from "../services/data";
import { ReviewLinesSkeleton, RowsSkeleton, Sk } from "../components/Skeletons";
import { copyLink, price } from "../lib/utils";
export default function Dashboard() {
  const p = useQuery({ queryKey: ["profile"], queryFn: getProfile });
  const properties = useQuery({
    queryKey: ["properties"],
    queryFn: getProperties,
  });
  const collections = useQuery({
    queryKey: ["collections"],
    queryFn: getCollections,
  });
  const events = useQuery({ queryKey: ["events"], queryFn: getEvents });
  const reviews = useQuery({ queryKey: ["reviews"], queryFn: getReviews });
  const rows = (properties.data || []).filter((item) => item.catalog_ready);
  const stats = [
    {
      label: "Productos activos",
      loading: properties.isLoading,
      value: properties.isSuccess
        ? rows.filter(
            (r) =>
              !r.archived && ["disponible", "reservada"].includes(r.status),
          ).length
        : null,
    },
    {
      label: "Agotados",
      loading: properties.isLoading,
      value: properties.isSuccess
        ? rows.filter((r) => r.status === "vendida" || r.stock === 0).length
        : null,
    },
    {
      label: "Visitas al catálogo",
      loading: events.isLoading,
      value: events.isSuccess
        ? (events.data || []).filter((e) => e.kind === "portfolio").length
        : null,
    },
    {
      label: "Clics a WhatsApp",
      loading: events.isLoading,
      value: events.isSuccess
        ? (events.data || []).filter((e) => e.kind === "whatsapp").length
        : null,
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="SOBRE TU ESCRITORIO"
        title={p.isLoading ? <>Hola, <Sk inline w={96} h={26} /></> : `Hola${p.data?.first_name ? `, ${p.data.first_name}` : ""}.`}
        description="Tu catálogo, las consultas y lo que sigue. Todo a mano."
        action={
          <AddLink to="/dashboard/productos/nueva">Agregar producto</AddLink>
        }
      />
      {p.isError && <ErrorBox error={p.error} />}
      {p.data && !p.data.published && (
        <div className="dashboard-welcome">
          <div>
            <h3>Tu catálogo todavía está puertas adentro.</h3>
            <p>
              Completá tu perfil y publicá tu catálogo para empezar a
              compartirlo.
            </p>
          </div>
          <Link
            className="btn btn-light"
            href={
              p.data.onboarding_step < 4
                ? "/onboarding"
                : "/dashboard/portfolio"
            }
          >
            Preparar mi catálogo <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
      <div className="stats-grid">
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <div>
              <span>{s.label}</span>
            </div>
            <strong>{s.loading ? <Sk inline w={52} h={26} /> : s.value ?? "—"}</strong>
            <small>
              {s.loading ? "Cargando" : s.value === null ? "No disponible por ahora" : "Datos de tu cuenta"}
            </small>
          </div>
        ))}
      </div>
      <p className="metric-note">
        Las visitas y los clics son aproximados; se reducen repeticiones y bots
        conocidos. Retención: 365 días.
      </p>
      <div className="quick-actions">
        <Link href="/dashboard/colecciones/nueva">
          Crear colección <span aria-hidden="true">↗</span>
        </Link>
        <Button
          className="btn-outline"
          disabled={!p.data?.published}
          onClick={() =>
            copyLink(`/${p.data!.username}`)
              .then(() => toast.success("Enlace copiado."))
              .catch(() => toast.error("No pudimos copiarlo."))
          }
        >
          Copiar mi enlace
        </Button>
        <span>{collections.isLoading ? <Sk inline w={14} h={10} /> : collections.data?.length ?? "—"} colecciones creadas</span>
      </div>
      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-heading">
            <h2>Tus últimos productos</h2>
            <Link href="/dashboard/productos">
              Ver todos <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {properties.isError ? (
            <ErrorBox error={properties.error} />
          ) : properties.isLoading ? (
            <RowsSkeleton />
          ) : rows.length ? (
            <div className="recent-list">
              {rows.slice(0, 4).map((r) => (
                <Link key={r.id} href={`/dashboard/productos/${r.id}`}>
                  <div className="recent-image">
                    {r.images[0]?.url && <img src={r.images[0].url} alt="" />}
                  </div>
                  <div>
                    <strong>{r.title}</strong>
                    <small>{r.brand} · {r.model}</small>
                  </div>
                  <span>{price(r.price, r.currency)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <Empty
              title="Acá va tu primer producto"
              description="Empezá por el modelo, el precio y el estado. Podés guardar un borrador y seguir después."
              action={
                <AddLink to="/dashboard/productos/nueva">
                  Agregar producto
                </AddLink>
              }
            />
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Últimas reseñas</h2>
          </div>
          {reviews.isError ? (
            <ErrorBox error={reviews.error} />
          ) : reviews.isLoading ? (
            <ReviewLinesSkeleton />
          ) : reviews.data?.length ? (
            reviews.data.slice(0, 3).map((r) => (
              <div className="review-snippet" key={r.id}>
                <span className="stars">{"★".repeat(r.rating)}</span>
                <p>{r.body}</p>
                <small>
                  {r.display_name} ·{" "}
                  {r.verified ? "Relación verificada" : "Sin verificar"}
                </small>
              </div>
            ))
          ) : (
            <Empty
              title="Que lo cuenten tus clientes"
              description="Invitá a un cliente a compartir su experiencia."
              action={
                <Link className="text-link" href="/dashboard/resenas">
                  Solicitar una reseña <span aria-hidden="true">↗</span>
                </Link>
              }
            />
          )}
        </section>
      </div>
    </>
  );
}
