"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Confirma el clic mientras el servidor prepara la ruta. Los catálogos públicos no usan
 * loading.tsx a propósito: empezar a transmitir la página fijaría un 200 y se perdería el 404.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const [from, setFrom] = useState<string | null>(null);
  const pending = from === pathname;

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      setFrom(location.pathname);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (from === null) return;
    if (from !== pathname) { setFrom(null); return; }
    // Si la navegación se cancela o falla, la barra no queda colgada.
    const timer = setTimeout(() => setFrom(null), 15000);
    return () => clearTimeout(timer);
  }, [from, pathname]);

  return pending ? <div className="nav-progress" aria-hidden="true"><span /></div> : null;
}
