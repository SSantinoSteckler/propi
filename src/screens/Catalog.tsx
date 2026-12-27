"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { BatteryFull, CheckCircle2, ChevronLeft, ChevronRight, Package, Share2, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "../components/ProductCard";
import { ThemeToggle } from "../features/theme/ThemeProvider";
import { Empty, ErrorBox, Logo } from "../components/ui";
import { ProductSkeleton } from "../components/Skeletons";
import { getProfile, getProperty, track } from "../services/data";
import { price, siteUrl, whatsapp } from "../lib/utils";
import type { Profile, Property, PublicCollection, PublicPortfolio } from "../types/domain";

const categories: Record<Property["category"], string> = {
  iphone: "iPhone", celular: "Celulares", electrodomestico: "Electrodomésticos", accesorio: "Accesorios", otro: "Otros",
};
const conditions: Record<Property["condition"], string> = {
  nuevo: "Nuevo en caja", semitester: "Semitester", usado: "Usado", reacondicionado: "Reacondicionado",
};

function DemoBanner() { return <div className="demo-banner">CATÁLOGO DE EJEMPLO · Tienda, precios y opiniones ficticios. <Link href="/registro">Creá el tuyo ↗</Link></div>; }
function Header() { return <header className="public-nav container"><Logo /><div className="public-nav-actions"><ThemeToggle /><Link href="/registro">Crear mi catálogo ↗</Link></div></header>; }
function Footer() { return <footer className="public-footer container"><Logo /><p>Tu vidriera digital, siempre disponible.</p><Link href="/privacidad">Privacidad</Link></footer>; }
function Seller({ profile }: { profile: Profile }) { return <span>{profile.agency || `${profile.first_name} ${profile.last_name}`} · {profile.city}, {profile.province}</span>; }

function Contact({ profile, product, demo = false }: { profile: Profile; product?: Property; demo?: boolean }) {
  if (demo || !profile.whatsapp) return <span className="btn btn-outline demo-contact">Contacto deshabilitado en el ejemplo</span>;
  const message = product
    ? `Hola, vi ${product.title} en tu catálogo (${siteUrl()}/${profile.username}/producto/${product.slug}). ¿Sigue disponible?`
    : `Hola, vi tu catálogo y quisiera hacerte una consulta.`;
  return <a className="btn" href={whatsapp(profile.whatsapp, message)} target="_blank" rel="noopener noreferrer"
    onClick={() => track(profile.username, "whatsapp", product?.slug)}>Consultar por WhatsApp ↗</a>;
}
async function share() {
  try { if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else { await navigator.clipboard.writeText(location.href); toast.success("Enlace copiado."); } }
  catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("No se pudo compartir."); }
}

export function CatalogView({ data, demo = false }: { data: PublicPortfolio; demo?: boolean }) {
  const profile = data.profile;
  const [category, setCategory] = useState("todos");
  const [condition, setCondition] = useState("todos");
  const [brand, setBrand] = useState("todas");
  const [search, setSearch] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [filters, setFilters] = useState(false);
  useEffect(() => { if (!demo) track(profile.username, "portfolio"); }, [profile.username, demo]);
  const rows = data.properties.filter((item) =>
    (category === "todos" || item.category === category) &&
    (condition === "todos" || item.condition === condition) &&
    (brand === "todas" || item.brand === brand) &&
    `${item.title} ${item.brand} ${item.model}`.toLowerCase().includes(search.toLowerCase()) &&
    (!min || (item.currency === currency && item.price >= Number(min))) &&
    (!max || (item.currency === currency && item.price <= Number(max))));
  return <div className="portfolio-page catalog-page" style={{ "--brand": profile.color } as React.CSSProperties}>
    {demo && <DemoBanner />}<Header />
    <div className="portfolio-cover catalog-cover">{data.cover_url ? <img src={data.cover_url} alt="Portada de la tienda" /> :
      <div className="cover-pattern"><span>Elegí bien.<br />Comprá con confianza.</span><Package size={118} strokeWidth={0.7} /></div>}</div>
    <main className="container portfolio-container">
      <section className="agent-intro catalog-intro"><div className="agent-heading"><div className="agent-avatar">
        {data.avatar_url ? <img src={data.avatar_url} alt="Logo de la tienda" /> : <span>{profile.agency ? profile.agency.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase() : profile.first_name.slice(0, 2).toUpperCase()}</span>}
      </div><div className="agent-top-actions"><button className="btn btn-outline btn-small" onClick={share}><Share2 size={15} /> Compartir</button><Contact profile={profile} demo={demo} /></div></div>
        <span className="eyebrow">CATÁLOGO ONLINE · ARGENTINA</span><h1>{profile.agency || `${profile.first_name} ${profile.last_name}`}</h1>
        <p className="agent-location">{profile.city}, {profile.province}</p><p className="agent-bio">{profile.bio}</p>
        <div className="social-links">{profile.instagram && <a href={`https://www.instagram.com/${profile.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer" onClick={() => track(profile.username, "social")}>Instagram ↗</a>}
          {profile.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" onClick={() => track(profile.username, "social")}>Sitio web ↗</a>}</div>
      </section>
      <section className="portfolio-catalog"><div className="section-heading"><div><span className="eyebrow">PRODUCTOS DISPONIBLES</span><h2>Encontrá lo que buscás.</h2></div><span>{data.properties.length} productos</span></div>
        <div className="catalog-search-row"><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar marca, modelo o producto..." aria-label="Buscar productos" />
          <button className="btn btn-outline btn-small" aria-expanded={filters} onClick={() => setFilters(!filters)}><SlidersHorizontal size={16} /> Filtros</button></div>
        <div className="portfolio-filter-bar"><div className="segmented">{[["todos", "Todos"], ["iphone", "iPhone"], ["celular", "Celulares"], ["electrodomestico", "Electrodomésticos"], ["accesorio", "Accesorios"], ...(data.properties.some((item) => item.category === "otro") ? [["otro", "Otros"]] : [])].map(([value, label]) =>
          <button key={value} className={category === value ? "active" : ""} onClick={() => setCategory(value)}>{label}</button>)}</div></div>
        {filters && <div className="filters-panel"><label>Condición<select value={condition} onChange={(e) => setCondition(e.target.value)}><option value="todos">Todas</option>{Object.entries(conditions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Marca<select value={brand} onChange={(e) => setBrand(e.target.value)}><option value="todas">Todas</option>{Array.from(new Set(data.properties.map((item) => item.brand).filter(Boolean))).map((value) => <option key={value}>{value}</option>)}</select></label>
          <label>Moneda<select value={currency} onChange={(e) => setCurrency(e.target.value)}><option>USD</option><option>ARS</option></select></label>
          <label>Precio desde<input type="number" min={0} value={min} onChange={(e) => setMin(e.target.value)} /></label><label>Precio hasta<input type="number" min={0} value={max} onChange={(e) => setMax(e.target.value)} /></label></div>}
        {rows.length ? <div className="card-grid">{rows.map((item) => <ProductCard key={item.id} product={item} username={profile.username} demo={demo} />)}</div> :
          <Empty title="No encontramos productos" description="Probá otra búsqueda o consultá por WhatsApp." />}</section>
      {data.reviews.length > 0 && <section className="public-reviews"><span className="eyebrow">OPINIONES</span><h2>Lo que dicen nuestros clientes.</h2><div className="reviews-public-grid">
        {data.reviews.map((review) => <article className="panel" key={review.id}><span className="stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><p>“{review.body}”</p><strong>{review.display_name}</strong></article>)}</div></section>}
      <section className="public-contact"><div><span className="eyebrow">¿TENÉS UNA DUDA?</span><h2>Consultanos por tu próximo producto.</h2><p>Disponibilidad, estado y accesorios: te respondemos por WhatsApp.</p></div><Contact profile={profile} demo={demo} /></section>
    </main><Footer />
  </div>;
}

export function ProductView({ product, profile, demo = false, preview = false }: { product: Property; profile: Profile; demo?: boolean; preview?: boolean }) {
  const [index, setIndex] = useState(0);
  useEffect(() => { if (!demo && !preview) track(profile.username, "property", product.slug); }, [profile.username, product.slug, demo, preview]);
  const details: [string, string | number | null][] = [
    ["Marca", product.brand], ["Modelo", product.model], ["Condición", conditions[product.condition]],
    ["Almacenamiento", product.storage_gb ? `${product.storage_gb} GB` : null], ["RAM", product.ram_gb ? `${product.ram_gb} GB` : null],
    ["Potencia", product.power_watts ? `${product.power_watts} W` : null], ["Capacidad", product.capacity_liters ? `${product.capacity_liters} litros` : null],
    ["Eficiencia energética", product.energy_rating || null],
    ["Salud de batería", product.battery_health ? `${product.battery_health}%` : null], ["Color", product.color_name || null],
    ["Garantía", product.warranty_months ? `${product.warranty_months} meses` : "Consultar"],
    ["Caja", product.box_included ? "Incluida" : "No incluida"], ["Cargador", product.charger_included ? "Incluido" : "No incluido"],
    ["Accesorios", product.accessories || null], ["Stock", product.stock > 0 ? `${product.stock} disponible${product.stock > 1 ? "s" : ""}` : "Agotado"],
  ];
  return <div className="property-page product-page">{demo && <DemoBanner />}{preview && <div className="demo-banner">Vista previa privada · Este producto aún no se publica.</div>}<Header />
    <main className="container"><Link className="back-link" href={preview ? `/dashboard/productos/${product.id}` : demo ? "/ejemplo" : `/${profile.username}`}>← {preview ? "Volver al editor" : "Volver al catálogo"}</Link>
      <div className="property-title-row"><div><span className="eyebrow">{categories[product.category]} · {conditions[product.condition]} · {product.status === "vendida" || product.stock === 0 ? "Agotado" : "Disponible"}</span><h1>{product.title}</h1><p className="property-location"><Seller profile={profile} /></p></div>
        <button className="btn btn-outline" onClick={share}><Share2 size={16} /> Compartir</button></div>
      <div className="property-gallery product-gallery">{product.images[index]?.url ? <img src={product.images[index].url} alt={product.images[index].alt || product.title} /> : <div className="product-placeholder"><Package size={70} /><span>Fotos próximamente</span></div>}
        {product.images.length > 1 && <><button className="gallery-prev icon-btn" aria-label="Foto anterior" onClick={() => setIndex((i) => (i - 1 + product.images.length) % product.images.length)}><ChevronLeft /></button><button className="gallery-next icon-btn" aria-label="Siguiente foto" onClick={() => setIndex((i) => (i + 1) % product.images.length)}><ChevronRight /></button></>}
        <span className="gallery-count">{product.images.length ? index + 1 : 0} / {product.images.length}</span></div>
      {product.images.length > 1 && <div className="gallery-thumbs">{product.images.map((image, i) => <button key={image.id} className={index === i ? "active" : ""} aria-label={`Ver foto ${i + 1}`} onClick={() => setIndex(i)}>{image.url && <img src={image.url} alt={image.alt || `Foto ${i + 1}`} />}</button>)}</div>}
      <div className="property-detail-columns"><div><div className="detail-features"><span><CheckCircle2 size={16} /> {conditions[product.condition]}</span>{product.battery_health && <span><BatteryFull size={16} /> Batería {product.battery_health}%</span>}{product.warranty_months > 0 && <span>Garantía {product.warranty_months} meses</span>}</div>
        <section><h2>Sobre este producto</h2><p className="preserve-lines">{product.description}</p></section>
        <section><h2>Características</h2><dl className="details-grid">{details.filter(([, value]) => value !== null).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
        {product.technical_specs && <section><h2>Ficha técnica y observaciones</h2><p className="preserve-lines">{product.technical_specs}</p></section>}
      </div><aside className="property-contact-card"><span>Precio publicado</span><h2>{price(product.price, product.currency)}</h2><hr /><strong>{profile.agency || `${profile.first_name} ${profile.last_name}`}</strong>
        <p>{profile.city}, {profile.province}</p>{product.stock === 0 || product.status === "vendida"
          ? <span className="btn btn-outline demo-contact">Producto agotado</span>
          : <Contact profile={profile} product={product} demo={demo || preview} />}
        <small>Confirmá precio, disponibilidad y condiciones con el vendedor antes de comprar. La plataforma no cobra este producto.</small></aside></div>
    </main><Footer /></div>;
}

export function ProductPreview() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({ queryKey: ["product-preview", id], queryFn: async () => {
    const [profile, product] = await Promise.all([getProfile(), getProperty(id)]); return { profile, product }; }});
  if (query.isLoading) return <div className="container section"><ProductSkeleton /></div>;
  if (query.isError) return <ErrorBox error={query.error} />;
  if (!query.data) return null;
  return <ProductView product={query.data.product} profile={query.data.profile} preview />;
}

export function CollectionView({ data, demo = false }: { data: PublicCollection; demo?: boolean }) {
  useEffect(() => { if (!demo) track(data.profile.username, "collection", undefined, data.collection.token); }, [data.profile.username, data.collection.token, demo]);
  return <div className="catalog-page">{demo && <DemoBanner />}<Header /><main className="container public-collection"><div className="collection-public-heading"><span className="eyebrow">SELECCIÓN ESPECIAL</span><h1>{data.collection.name}</h1><p>{data.collection.description}</p><small>Preparada por {data.profile.agency || data.profile.first_name}</small></div>
    <div className="notice">Esta selección no aparece en buscadores. Cualquiera con el enlace puede verla y compartirla.</div>
    {data.properties.length ? <div className="card-grid">{data.properties.map((item) => <ProductCard key={item.id} product={item} username={data.profile.username} demo={demo} />)}</div> : <Empty title="No hay productos disponibles" description="Consultá por otras opciones." />}
    <section className="public-contact"><div><h2>¿Te interesa algún producto?</h2><Seller profile={data.profile} /></div><Contact profile={data.profile} demo={demo} /></section></main><Footer /></div>;
}
