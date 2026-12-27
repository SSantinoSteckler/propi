"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Menu } from "lucide-react";
import { Logo } from "./ui";
import { Sk } from "./Skeletons";
import { getProfile, getPlan } from "../services/data";
import { BILLING_ENABLED } from "../lib/config";
import { db } from "../lib/supabase";
import { useProfileAvatar } from "../hooks/useProfileAvatar";
import { ThemeToggle } from "../features/theme/ThemeProvider";
const allLinks = [
  ["", "Resumen"],
  ["productos", "Mis productos"],
  ["colecciones", "Colecciones"],
  ["resenas", "Reseñas"],
  ["estadisticas", "Estadísticas"],
  ["portfolio", "Mi tienda"],
  ["billing", "Planes y facturación"],
  ["configuracion", "Configuración"],
] as const;
const links = allLinks.filter(([path]) => BILLING_ENABLED || path !== "billing");
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = useQuery({ queryKey: ["profile"], queryFn: getProfile });
  const plan = useQuery({ queryKey: ["plan"], queryFn: getPlan, enabled: BILLING_ENABLED });
  const avatar = useProfileAvatar(profile.data);
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const client = useQueryClient();
  return (
    <div className="dashboard-layout">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Logo />
        <nav>
          {links.map(([path, label]) => (
            <Link
              key={path}
              href={`/dashboard${path ? `/${path}` : ""}`}
              className={
                (
                  path === ""
                    ? pathname === "/dashboard"
                    : pathname === `/dashboard/${path}` ||
                      pathname.startsWith(`/dashboard/${path}/`)
                )
                  ? "active"
                  : ""
              }
              aria-current={
                (
                  path === ""
                    ? pathname === "/dashboard"
                    : pathname.startsWith(`/dashboard/${path}`)
                )
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {BILLING_ENABLED && <div className="plan-notice">
            <strong>
              Tu plan {plan.isLoading ? <Sk inline w={34} h={10} /> : plan.data?.plan === "pro" ? "Premium" : "Free"}
            </strong>
            <p>
              {plan.isLoading
                ? <><Sk inline w="95%" h={8} /><Sk inline w="60%" h={8} /></>
                : plan.data?.plan === "pro"
                ? "Más espacio para tu catálogo y personalización."
                : "Hasta 5 productos y una colección activa."}
            </p>
            <Link href="/dashboard/billing">
              Ver mi plan <span aria-hidden="true">↗</span>
            </Link>
          </div>}
          <button
            className="logout"
            onClick={async () => {
              const { error } = await db().auth.signOut();
              if (error) {
                toast.error("No se pudo cerrar la sesión.");
                return;
              }
              client.clear();
              router.push("/login");
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="icon-btn mobile-menu"
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>
          <span className="workspace-location">
            Mi escritorio <span aria-hidden="true">/</span>{" "}
            <strong>{links.find(([path]) => path && pathname.startsWith(`/dashboard/${path}`))?.[1] || "Resumen"}</strong>
          </span>
          <div>
            <ThemeToggle />
            {profile.data?.published && (
              <Link className="portfolio-shortcut" aria-label="Ver mi catálogo" href={`/${profile.data.username}`} target="_blank">
                Ver mi catálogo <span aria-hidden="true">↗</span>
              </Link>
            )}
            <Link
              href="/dashboard/portfolio"
              className="user-avatar"
              aria-label="Editar mi perfil"
              title={profile.data?.first_name ? `Perfil de ${profile.data.first_name}` : "Mi perfil"}
            >
              {avatar.data && failedAvatar !== avatar.data ? (
                <img
                  src={avatar.data}
                  alt="Tu foto de perfil"
                  onError={() => setFailedAvatar(avatar.data)}
                />
              ) : profile.isLoading ? (
                <Sk inline w="100%" h="100%" r={0} />
              ) : (
                <span>{`${profile.data?.first_name?.[0] || "P"}${profile.data?.last_name?.[0] || ""}`}</span>
              )}
            </Link>
          </div>
        </header>
        <main className="dashboard-content"><div className="view-enter" key={pathname}>{children}</div></main>
        <footer className="dashboard-footer">
          <strong>cato</strong>
        </footer>
      </div>
    </div>
  );
}
