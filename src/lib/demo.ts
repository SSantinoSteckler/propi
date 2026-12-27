import type { Profile, Property, PublicPortfolio } from "../types/domain";

export const demoProfile: Profile = {
  id: "demo-seller", first_name: "Nico", last_name: "Pérez", username: "nova-tech",
  bio: "iPhones, celulares y tecnología seleccionada. Equipos nuevos en caja, semitester y usados con información clara sobre su estado. Consultanos por WhatsApp.",
  city: "Buenos Aires", province: "CABA", whatsapp: "", agency: "NOVA TECH",
  professional_mode: "independiente", license: "", jurisdiction: "", responsible_broker: "",
  instagram: "", website: "", color: "#203859", avatar_path: null, cover_path: null,
  published: true, show_closed: true, onboarding_step: 4, created_at: "2026-10-01T12:00:00Z",
};

// Fotos: Thai Nguyen y Sahej Brar (Unsplash), webber Amir (Pexels). Detalle en public/demo/CREDITOS.md.
function applianceIllustration(color: string) {
  const shape = `<rect x="108" y="71" width="224" height="272" rx="22" fill="#f4f6f8" stroke="#d0d7df" stroke-width="6"/><rect x="126" y="92" width="188" height="168" rx="8" fill="#1b283e"/><circle cx="220" cy="299" r="26" fill="#d7dee6" stroke="#a6b4c3" stroke-width="5"/><circle cx="285" cy="299" r="10" fill="#d7dee6" stroke="#a6b4c3" stroke-width="3"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f2f5f8"/><stop offset="1" stop-color="#dce5ee"/></linearGradient><linearGradient id="screen" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#1a253d"/></linearGradient></defs><rect width="440" height="440" fill="url(#bg)"/><circle cx="340" cy="90" r="120" fill="#ffffff" opacity=".3"/><ellipse cx="220" cy="384" rx="129" ry="17" fill="#23334a" opacity=".12"/>${shape}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const catalog = [
  { title: "iPhone 15 Pro Max 256 GB · Titanio natural", photo: "/demo/iphone-15-pro-max.webp", category: "iphone", brand: "Apple", model: "iPhone 15 Pro Max", condition: "semitester", storage_gb: 256, battery_health: 98, color_name: "Titanio natural", price: 890, color: "#8b9fba" },
  { title: "iPhone 13 128 GB · Medianoche", photo: "/demo/iphone-13.webp", category: "iphone", brand: "Apple", model: "iPhone 13", condition: "usado", storage_gb: 128, battery_health: 87, color_name: "Medianoche", price: 450, color: "#435b8a" },
  { title: "Samsung Galaxy S24 Ultra 256 GB · Titanio gris", photo: "/demo/galaxy-s24-ultra.webp", category: "celular", brand: "Samsung", model: "Galaxy S24 Ultra", condition: "nuevo", storage_gb: 256, battery_health: null, color_name: "Titanio gris", price: 920, color: "#9a9ba7" },
  { title: "Cafetera automática compacta", photo: null, category: "electrodomestico", brand: "Nova", model: "Compact 20", condition: "nuevo", storage_gb: null, battery_health: null, color_name: "Blanco", price: 155, color: "#c8d2dd" },
] as const;

export const demoProperties: Property[] = catalog.map((item, index) => ({
  id: `demo-product-${index + 1}`, owner_id: demoProfile.id, slug: `demo-product-${index + 1}`,
  title: item.title, description: "PRODUCTO FICTICIO DE DEMOSTRACIÓN. Esta ficha muestra cómo se presenta un producto en el catálogo. La imagen es ilustrativa y el precio no representa una oferta real.",
  catalog_ready: true, category: item.category, brand: item.brand, model: item.model, condition: item.condition,
  storage_gb: item.storage_gb, ram_gb: null, battery_health: item.battery_health, color_name: item.color_name,
  power_watts: index === 3 ? 1350 : null, capacity_liters: index === 3 ? 1.2 : null, energy_rating: "",
  stock: index === 3 ? 2 : 1, warranty_months: index === 1 ? 3 : 6, box_included: index !== 1,
  charger_included: index === 3, accessories: index === 0 ? "Cable USB-C" : "", technical_specs: "Ficha ilustrativa de ejemplo.",
  type: "otro", operation: "venta", price: item.price, currency: "USD", province: "Argentina", city: "Online",
  neighborhood: "", address: "", show_address: false, total_area: 1, covered_area: 0,
  rooms: 0, bedrooms: 0, bathrooms: 0, garages: 0, age: null,
  status: "disponible", archived: false, created_at: "2026-10-01T12:00:00Z",
  images: [{ id: `demo-image-${index}`, property_id: `demo-product-${index + 1}`, owner_id: demoProfile.id,
    path: "", position: 0, alt: item.photo ? item.title : `Ilustración de ${item.title}`, url: item.photo ?? applianceIllustration(item.color) }],
}));

export const demoPortfolio: PublicPortfolio = {
  profile: demoProfile, properties: demoProperties, reviews: [{
    id: "demo-review", owner_id: demoProfile.id, display_name: "Cliente de ejemplo", rating: 5,
    body: "Reseña ficticia para mostrar el diseño de la sección de opiniones.", response: null,
    status: "published", verified: false, created_at: "2026-10-01T12:00:00Z",
  }], demo: true,
};
