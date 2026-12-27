"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import type { Property } from "../types/domain";
import { price } from "../lib/utils";

const conditions: Record<Property["condition"], string> = {
  nuevo: "Nuevo en caja", semitester: "Semitester", usado: "Usado", reacondicionado: "Reacondicionado",
};

export function ProductCard({ product, username, demo = false }: { product: Property; username: string; demo?: boolean }) {
  const soldOut = product.status === "vendida" || product.stock === 0;
  const details = [
    conditions[product.condition],
    product.storage_gb && `${product.storage_gb} GB`,
    product.battery_health && `Batería ${product.battery_health}%`,
  ].filter(Boolean).join(" · ");
  return <Link className={`product-card ${soldOut ? "is-sold" : ""}`} href={demo ? `/ejemplo/producto/${product.slug}` : `/${username}/producto/${product.slug}`}>
    <div className="product-photo">
      {product.images[0]?.url ? <img src={product.images[0].url} alt={product.images[0].alt || product.title} loading="lazy" /> :
        <div className="product-placeholder"><Package size={44} strokeWidth={1.2} /><span>Foto próximamente</span></div>}
      {soldOut && <span className="property-badge">Agotado</span>}
    </div>
    <h3>{product.title}</h3>
    <p>{details}</p>
    <strong>{price(product.price, product.currency)}</strong>
  </Link>;
}
