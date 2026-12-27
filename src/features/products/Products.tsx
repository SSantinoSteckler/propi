"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Archive, Copy, ExternalLink, Package, Pencil, Search, Trash2 } from "lucide-react";
import { getProperties, getProfile, saveProperty, deleteProperty, duplicateProperty } from "../../services/data";
import { PageHeading, AddLink, Empty, Loading, ErrorBox } from "../../components/ui";
import { price, errorMessage, statusLabel } from "../../lib/utils";

export default function Products() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("activas");
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["properties"], queryFn: getProperties });
  const profile = useQuery({ queryKey: ["profile"], queryFn: getProfile });
  const mutation = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: () => { client.invalidateQueries({ queryKey: ["properties"] }); toast.success("Catálogo actualizado."); },
    onError: (error) => { client.invalidateQueries({ queryKey: ["properties"] }); toast.error(errorMessage(error)); },
  });
  const rows = (query.data || []).filter((item) => item.catalog_ready &&
    (filter === "archivadas" ? item.archived : !item.archived &&
      (filter === "activas" || filter === item.status)) &&
    `${item.title} ${item.brand} ${item.model}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <PageHeading eyebrow="TU VIDRIERA" title="Mis productos" description="Organizá lo que tenés para ofrecer y compartí tu catálogo."
      action={<AddLink to="/dashboard/productos/nueva">Agregar producto</AddLink>} />
    <div className="list-toolbar"><div className="search-field"><Search size={17} /><input aria-label="Buscar productos" placeholder="Buscar por marca o modelo..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      <select aria-label="Filtrar productos" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="activas">Todos los activos</option>{Object.entries(statusLabel).filter(([key]) => key !== "alquilada").map(([key, label]) => <option key={key} value={key}>{label}</option>)}<option value="archivadas">Archivados</option>
      </select></div>
    {query.isLoading ? <Loading /> : query.isError ? <ErrorBox error={query.error} /> : !rows.length ?
      <Empty title={search ? "No encontramos coincidencias" : "Tu catálogo empieza acá"} description="Agregá un producto o cambiá el filtro."
        action={<AddLink to="/dashboard/productos/nueva">Agregar producto</AddLink>} /> :
      <div className="manage-grid">{rows.map((item) => <article className="manage-property" key={item.id}>
        <Link className="manage-photo" href={`/dashboard/productos/${item.id}`}>{item.images[0]?.url ? <img src={item.images[0].url} alt={item.images[0].alt || item.title} /> : <div className="product-placeholder"><Package size={35} /><span>Sin foto</span></div>}
          <span className={`status-badge status-${item.status}`}>{item.archived ? "Archivado" : item.stock === 0 ? "Agotado" : statusLabel[item.status]}</span></Link>
        <div className="manage-info"><span className="property-price">{price(item.price, item.currency)}</span><h3>{item.title}</h3><p>{item.brand} · {item.model} · {item.condition === "nuevo" ? "Nuevo en caja" : item.condition}</p><small>{item.stock} unidad{item.stock === 1 ? "" : "es"} disponible{item.stock === 1 ? "" : "s"}</small>
          <div className="manage-actions"><Link className="btn btn-outline btn-small" href={`/dashboard/productos/${item.id}`}><Pencil size={14} /> Editar</Link>
            <button className="icon-btn" aria-label={`Duplicar ${item.title}`} disabled={mutation.isPending} onClick={() => mutation.mutate(() => duplicateProperty(item))}><Copy size={16} /></button>
            <button className="icon-btn" aria-label={item.archived ? "Restaurar producto" : "Archivar producto"} disabled={mutation.isPending} onClick={() => mutation.mutate(() => saveProperty({ archived: !item.archived }, item.id))}><Archive size={16} /></button>
            <button className="icon-btn danger" aria-label={`Eliminar ${item.title}`} disabled={mutation.isPending} onClick={() => { if (window.confirm("¿Eliminar este producto y sus fotos?")) mutation.mutate(() => deleteProperty(item.id)); }}><Trash2 size={16} /></button>
            {profile.data?.published && !item.archived && ["disponible", "reservada", "vendida"].includes(item.status) &&
              <Link className="icon-btn" aria-label="Ver ficha pública" href={`/${profile.data.username}/producto/${item.slug}`} target="_blank"><ExternalLink size={16} /></Link>}
          </div></div></article>)}</div>}
  </>;
}
