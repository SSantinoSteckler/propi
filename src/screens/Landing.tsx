"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "../components/ui";
import { Shelf } from "../components/Shelf";
import { PhoneStage } from "../features/landing/PhoneStage";
import { ThemeToggle } from "../features/theme/ThemeProvider";
import { demoProperties } from "../lib/demo";
import { price } from "../lib/utils";
import { SUPPORT_EMAIL } from "../lib/contact";
import { BILLING_ENABLED } from "../lib/config";
import billingCatalog from "../lib/billing/catalog.json";

const picks = ["iPhone 14 Pro Max", "Artisan 4,8 L", "PlayStation 5 Digital", "Watch Series 8", "Barista Touch", "iPad Pro 11\"", "Clip 4", "Galaxy Z Flip5", "Serie D"]
  .flatMap((model) => demoProperties.find((item) => item.model === model) ?? []);
const facts = [["Batería", "98%"], ["Estado", "Semitester"], ["Capacidad", "256 GB"], ["Garantía", "6 meses"], ["Incluye", "Caja y cable USB-C"]];
const premium = new Intl.NumberFormat("es-AR", { style: "currency", currency: billingCatalog.currency, maximumFractionDigits: 0 }).format(billingCatalog.amount);

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const close = () => setMenu(false);
  return <div className="landing">
    <header className="landing-header"><div className="container nav"><Logo />
      <nav className={menu ? "nav-links open" : "nav-links"}><a href="#como-funciona" onClick={close}>Cómo funciona</a><a href="#catalogo" onClick={close}>El catálogo</a>{BILLING_ENABLED && <a href="#planes" onClick={close}>Planes</a>}</nav>
      <div className="nav-actions"><ThemeToggle /><Link className="login-link" href="/login">Ingresar</Link><Link className="btn btn-small" href="/registro">Empezar gratis</Link>
        <button className="icon-btn mobile-menu" aria-label="Abrir menú" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu size={20} /></button></div></div></header>
    <main>
      <PhoneStage>
        <h1>Vendé tecnología<br />con un solo link.</h1>
        <p>Un catálogo propio para celulares, electro y accesorios. Lo armás en minutos y las consultas te llegan por WhatsApp.</p>
        <div className="hero-actions"><Link className="btn" href="/registro">Crear mi catálogo gratis</Link><Link className="text-link" href="/ejemplo">Ver catálogo de ejemplo</Link></div>
      </PhoneStage>

      <section className="shelf" id="catalogo">
        <Shelf label="Productos de ejemplo" heading={<h2>De un iPhone a una cafetera. <span>Todo se ve bien.</span></h2>}>
          {picks.map((item) => <Link className="shelf-card" key={item.id} href={`/ejemplo/producto/${item.slug}`}>
            <img src={item.images[0].url} alt={item.images[0].alt} loading="lazy" />
            <span>{item.title.split(" · ")[0]}</span><small>{price(item.price, item.currency)}</small></Link>)}
        </Shelf>
      </section>

      <section className="facts"><div className="container facts-grid">
        <div className="facts-photo"><img src="/demo/iphone-15-pro-max-2.webp" alt="Cámaras de un iPhone 15 Pro Max en primer plano" loading="lazy" /></div>
        <div><h2>Que no te pregunten dos veces lo mismo.</h2>
          <dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <p>Hasta 15 fotos por producto, filtros por marca, estado y precio, y colecciones para mandarle a cada cliente lo que busca.</p></div>
      </div></section>

      {BILLING_ENABLED && <section className="pricing" id="planes"><div className="container">
        <h2>Empezá gratis. <span>Pagá cuando te quede chico.</span></h2>
        <div className="pricing-grid">
          <article><h3>Free</h3><strong>$0</strong><p>Hasta 5 productos publicados, una colección activa y tu propio link.</p><Link className="btn btn-outline" href="/registro">Crear cuenta gratis</Link></article>
          <article><h3>Premium</h3><strong>{premium} <small>por mes</small></strong><p>Más productos y colecciones, con tu color y tu portada. Se paga con Mercado Pago.</p><Link className="btn" href="/dashboard/billing">Ver Premium</Link></article>
        </div>
      </div></section>}

      <section className="closing"><h2>Dejá de buscar fotos en el chat.</h2>{!BILLING_ENABLED && <p>Gratis durante el lanzamiento, con todas las funciones.</p>}<Link className="btn" href="/registro">Crear mi catálogo gratis</Link></section>
    </main>
    <footer className="site-footer container"><Logo /><div><Link href="/terminos">Términos</Link><Link href="/privacidad">Privacidad</Link><a href={`mailto:${SUPPORT_EMAIL}`}>Contacto</a>{BILLING_ENABLED && <><Link href="/arrepentimiento">Botón de arrepentimiento</Link><Link href="/baja">Botón de baja de servicio</Link></>}</div></footer>
  </div>;
}
