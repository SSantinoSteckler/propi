"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BatteryFull, Check, Layers3, Menu, MessageCircle, Package, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { Logo } from "../components/ui";
import { ProductCard } from "../components/ProductCard";
import { ThemeToggle } from "../features/theme/ThemeProvider";
import { demoProperties, demoProfile } from "../lib/demo";
import { SUPPORT_EMAIL } from "../lib/contact";
import billingCatalog from "../lib/billing/catalog.json";

const steps = [
  { icon: Smartphone, title: "Cargá tus productos", text: "Mostrá modelo, capacidad, batería, condición, accesorios, stock y fotos en una ficha clara." },
  { icon: Layers3, title: "Armá tu vidriera", text: "Tu catálogo tiene un enlace propio, filtros y colecciones para compartir selecciones." },
  { icon: MessageCircle, title: "Cerrá por WhatsApp", text: "Cada consulta llega con el enlace del producto para que sepas qué le interesa al cliente." },
];

export default function Landing() {
  const [menu, setMenu] = useState(false);
  return <div className="tech-landing">
    <header className="landing-header"><div className="container nav"><Logo />
      <nav className={menu ? "nav-links open" : "nav-links"}><a href="#como-funciona" onClick={() => setMenu(false)}>Cómo funciona</a><a href="#catalogo" onClick={() => setMenu(false)}>El catálogo</a><a href="#planes" onClick={() => setMenu(false)}>Planes</a></nav>
      <div className="nav-actions"><ThemeToggle /><Link className="login-link" href="/login">Ingresar</Link><Link className="btn btn-small" href="/registro">Empezar gratis <ArrowRight size={15} /></Link>
        <button className="icon-btn mobile-menu" aria-label="Abrir menú" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu size={20} /></button></div></div></header>
    <main>
      <section className="tech-hero"><div className="container tech-hero-grid"><div className="tech-hero-copy"><h1>Vendé tecnología<br /><em>con un catálogo</em><br />que habla por vos.</h1>
        <p>iPhones, celulares y electrodomésticos. Nuevos en caja, semitester o usados: mostrales a tus clientes exactamente qué tenés, cuánto cuesta y en qué estado está.</p>
        <div className="hero-actions"><Link className="btn" href="/registro">Crear mi catálogo gratis <ArrowRight size={17} /></Link><Link className="text-link" href="/ejemplo">Ver catálogo de ejemplo ↗</Link></div>
        <div className="tech-hero-proof"><span><Check size={15} /> Sin tarjeta para empezar</span><span><Check size={15} /> Consultas por WhatsApp</span></div>
      </div><div className="tech-hero-visual"><div className="tech-orbit orbit-one" /><div className="tech-orbit orbit-two" />
        <div className="tech-product-stage"><div className="tech-device"><div className="tech-device-camera" /><div className="tech-device-glow" /><div className="tech-device-text">NOVA<br />TECH<span>CATÁLOGO 2026</span></div></div>
          <div className="tech-floating-card card-battery"><BatteryFull size={19} /><div><strong>98% batería</strong><small>Estado detallado</small></div></div>
          <div className="tech-floating-card card-condition"><Package size={19} /><div><strong>Semitester</strong><small>Condición clara</small></div></div>
          <div className="tech-floating-price">iPhone 15 Pro Max <strong>USD 890</strong></div></div>
      </div></div></section>
      <div className="tech-benefit-strip"><div className="container"><span><Zap size={18} /> Publicá en minutos</span><span><BatteryFull size={18} /> Mostrá batería y condición</span><span><MessageCircle size={18} /> Vendé por WhatsApp</span><span><ShieldCheck size={18} /> Tu catálogo, tu marca</span></div></div>
      <section className="container tech-section" id="como-funciona"><div className="tech-section-heading"><span className="eyebrow">HECHO PARA VENDEDORES DE TECNOLOGÍA</span><h2>Todo lo que un comprador quiere saber, en un solo link.</h2><p>Una ficha completa ayuda a responder las preguntas antes de que lleguen al chat.</p></div>
        <div className="tech-steps">{steps.map(({ icon: Icon, title, text }, index) => <article key={title}><div className="tech-step-icon"><Icon size={25} /></div><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="tech-showcase" id="catalogo"><div className="container"><div className="tech-showcase-heading"><div><span className="eyebrow">ASÍ SE VE TU CATÁLOGO</span><h2>Productos que se entienden a primera vista.</h2><p>Con precio, estado real, batería y características visibles desde la tarjeta.</p></div><Link className="btn btn-outline" href="/ejemplo">Explorar ejemplo ↗</Link></div>
        <div className="card-grid">{demoProperties.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} username={demoProfile.username} demo />)}</div></div></section>
      <section className="container tech-section tech-features"><div><span className="eyebrow">MÁS QUE UNA LISTA DE PRECIOS</span><h2>Un catálogo listo para compartir y mantener al día.</h2><p>Organizá tu stock, armá colecciones para clientes y actualizá disponibilidad sin volver a mandar fotos sueltas.</p><Link className="btn" href="/registro">Crear mi catálogo <ArrowRight size={17} /></Link></div>
        <div className="tech-feature-list"><div><Check /> Fichas de iPhone con capacidad y salud de batería</div><div><Check /> Estados: nuevo, semitester, usado y reacondicionado</div><div><Check /> Galería de hasta 15 fotos por producto</div><div><Check /> Filtros por categoría, marca, estado y precio</div><div><Check /> Colecciones para compartir por enlace</div><div><Check /> Métricas de visitas y clics a WhatsApp</div></div></section>
      <section className="tech-plans" id="planes"><div className="container"><div className="tech-section-heading"><span className="eyebrow">PLANES SIMPLES</span><h2>Empezá gratis. Crecé con tu catálogo.</h2></div><div className="tech-plan-grid">
        <article><span>FREE</span><h3>Para empezar</h3><strong>$0</strong><p>Hasta 5 productos publicados, una colección activa y tu enlace propio.</p><Link className="btn btn-outline" href="/registro">Crear cuenta gratis</Link></article>
        <article className="featured"><span>PREMIUM</span><h3>Para tu negocio</h3><strong>{new Intl.NumberFormat("es-AR", { style: "currency", currency: billingCatalog.currency, maximumFractionDigits: 0 }).format(billingCatalog.amount)} <small>/ mes</small></strong><p>Más productos y colecciones, color y portada personalizados. La suscripción se paga con Mercado Pago.</p><Link className="btn" href="/dashboard/billing">Ver Premium <ArrowRight size={16} /></Link></article>
      </div></div></section>
      <section className="tech-final"><div className="container"><span className="eyebrow">TU PRÓXIMA VENTA EMPIEZA ACÁ</span><h2>Dejá de buscar fotos en el chat.<br />Mandá tu catálogo.</h2><Link className="btn" href="/registro">Crear mi catálogo gratis <ArrowRight size={18} /></Link></div></section>
    </main><footer className="tech-footer container"><Logo /><span>Tu vidriera digital para vender tecnología.</span><div><Link href="/terminos">Términos</Link><Link href="/privacidad">Privacidad</Link><a href={`mailto:${SUPPORT_EMAIL}`}>Contacto</a></div>
      <div className="consumer-links"><Link className="btn btn-outline btn-small" href="/arrepentimiento">Botón de arrepentimiento</Link><Link className="btn btn-outline btn-small" href="/baja">Botón de baja de servicio</Link></div></footer>
  </div>;
}
