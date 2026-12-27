"use client";

import Link from "next/link";
import { BatteryFull, HardDrive, Package } from "lucide-react";
import type { Property } from "../types/domain";
import { price } from "../lib/utils";

const conditions: Record<Property["condition"], string> = {
  nuevo: "Nuevo en caja", semitester: "Semitester", usado: "Usado", reacondicionado: "Reacondicionado",
};

export function ProductCard({ product, username, demo = false }: { product: Property; username: string; demo?: boolean }) {
  return <Link className="property-card product-card" href={demo ? `/ejemplo/producto/${product.slug}` : `/${username}/producto/${product.slug}`}>
    <div className="property-photo product-photo">
      {product.images[0]?.url ? <img src={product.images[0].url} alt={product.images[0].alt || product.title} loading="lazy" /> :
        <div className="product-placeholder"><Package size={48} strokeWidth={1.2} /><span>Foto próximamente</span></div>}
      <span className="property-badge">{product.status === "vendida" || product.stock === 0 ? "Agotado" : conditions[product.condition]}</span>
    </div>
    <div className="property-info">
      <span className="property-type">{product.brand || "Producto"} · {product.model || product.category}</span>
      <h3>{product.title}</h3>
      <div className="property-price">{price(product.price, product.currency)}</div>
      <div className="property-features">
        {product.storage_gb && <span><HardDrive size={14} /> {product.storage_gb} GB</span>}
        {product.battery_health && <span><BatteryFull size={14} /> {product.battery_health}% batería</span>}
        {product.warranty_months > 0 && <span>{product.warranty_months} meses de garantía</span>}
      </div>
    </div>
  </Link>;
}
