import type { Profile, Property, PublicPortfolio } from "../types/domain";

export const demoProfile: Profile = {
  id: "demo-seller", first_name: "Nico", last_name: "Pérez", username: "nova-tech",
  bio: "Celulares, tecnología y electro elegidos uno por uno. Revisamos cada equipo, te mostramos el estado real y te acompañamos después de la compra. Envíos a todo el país y retiro en Palermo.",
  city: "Buenos Aires", province: "CABA", whatsapp: "", agency: "NOVA TECH",
  professional_mode: "independiente", license: "", jurisdiction: "", responsible_broker: "",
  instagram: "", website: "", color: "#203859", avatar_path: null, cover_path: null,
  published: true, show_closed: true, onboarding_step: 4, created_at: "2026-10-01T12:00:00Z",
};

// Tienda, precios y opiniones ficticios. Origen de cada foto en public/demo/CREDITOS.md.
type DemoItem = Partial<Property> & Pick<Property, "title" | "category" | "brand" | "model" | "condition" | "price" | "description"> & { photos: string[] };

const catalog: DemoItem[] = [
  { title: "iPhone 15 Pro Max 256 GB · Titanio natural", photos: ["iphone-15-pro-max", "iphone-15-pro-max-2"], category: "iphone", brand: "Apple", model: "iPhone 15 Pro Max", condition: "semitester", storage_gb: 256, ram_gb: 8, battery_health: 98, color_name: "Titanio natural", price: 890, warranty_months: 6, accessories: "Cable USB-C y funda de regalo",
    description: "Impecable, sin marcas en pantalla ni en los bordes. Se usó pocas semanas como equipo de exhibición.\n\nLiberado para todas las compañías y listo para configurar con tu cuenta.", technical_specs: "Pantalla OLED de 6,7\" a 120 Hz\nChip A17 Pro\nCámara de 48 MP con zoom óptico 5x\nFace ID y True Tone funcionando" },
  { title: "iPhone 13 128 GB · Medianoche", photos: ["iphone-13"], category: "iphone", brand: "Apple", model: "iPhone 13", condition: "usado", storage_gb: 128, ram_gb: 4, battery_health: 87, color_name: "Medianoche", price: 450, warranty_months: 3, box_included: false,
    description: "Muy buen estado general, con un detalle mínimo en el marco inferior que no se nota con funda.\n\nTodo original: pantalla, batería y cámaras.", technical_specs: "Pantalla OLED de 6,1\"\nChip A15 Bionic\nCámara doble de 12 MP" },
  { title: "Samsung Galaxy S24 Ultra 256 GB · Titanio gris", photos: ["galaxy-s24-ultra"], category: "celular", brand: "Samsung", model: "Galaxy S24 Ultra", condition: "nuevo", storage_gb: 256, ram_gb: 12, color_name: "Titanio gris", price: 920, warranty_months: 12, stock: 3,
    description: "Nuevo en caja sellada, con S Pen incluido.\n\nLa mejor opción si buscás pantalla grande, cámara con mucho zoom y batería para todo el día.", technical_specs: "Pantalla AMOLED de 6,8\" a 120 Hz\nSnapdragon 8 Gen 3\nCámara principal de 200 MP\nBatería de 5.000 mAh" },
  { title: "Batidora planetaria Artisan · Aqua", photos: ["batidora", "batidora-2"], category: "electrodomestico", brand: "KitchenAid", model: "Artisan 4,8 L", condition: "nuevo", power_watts: 300, capacity_liters: 4.8, color_name: "Aqua", price: 620, warranty_months: 12, charger_included: false, accessories: "Batidor, paleta y gancho amasador",
    description: "Un clásico que dura toda la vida. Amasa, bate y monta sin esfuerzo, y queda hermosa en la mesada.\n\nViene con bowl de vidrio con medidas y tres accesorios.", technical_specs: "10 velocidades\nCuerpo de metal\nBowl de vidrio de 4,8 litros" },
  { title: "iPhone 14 Pro Max 256 GB · Morado oscuro", photos: ["iphone-14-pro-max", "iphone-14-pro-max-2"], category: "iphone", brand: "Apple", model: "iPhone 14 Pro Max", condition: "semitester", storage_gb: 256, ram_gb: 6, battery_health: 94, color_name: "Morado oscuro", price: 740, warranty_months: 6, stock: 2,
    description: "El color más buscado de la línea 14. Estado excelente, probado y revisado punto por punto.\n\nLos accesorios de la foto se venden por separado.", technical_specs: "Pantalla OLED de 6,7\" con Dynamic Island\nChip A16 Bionic\nCámara principal de 48 MP" },
  { title: "PlayStation 5 Digital + DualSense", photos: ["ps5", "ps5-2"], category: "otro", brand: "Sony", model: "PlayStation 5 Digital", condition: "nuevo", storage_gb: 825, color_name: "Blanco", price: 560, warranty_months: 12, stock: 2, charger_included: true, accessories: "Joystick DualSense, cable HDMI 2.1 y base",
    description: "Consola nueva, sellada, con un joystick incluido.\n\nEdición digital: los juegos se descargan desde la tienda, no usa discos.", technical_specs: "Hasta 4K a 120 Hz\nDisco SSD de 825 GB\nCompatible con la mayoría de los juegos de PS4" },
  { title: "Samsung Galaxy Z Flip5 256 GB · Grafito", photos: ["z-flip"], category: "celular", brand: "Samsung", model: "Galaxy Z Flip5", condition: "semitester", storage_gb: 256, ram_gb: 8, battery_health: 96, color_name: "Grafito", price: 520, warranty_months: 6,
    description: "Se pliega y entra en cualquier bolsillo. La pantalla exterior sirve para contestar mensajes, ver el calendario o sacarte selfies con la cámara principal.\n\nBisagra y pantalla interna perfectas.", technical_specs: "Pantalla plegable de 6,7\" a 120 Hz\nPantalla exterior de 3,4\"\nSnapdragon 8 Gen 2" },
  { title: "Apple Watch Series 8 45 mm · Medianoche", photos: ["watch-8", "watch-8-2"], category: "accesorio", brand: "Apple", model: "Watch Series 8", condition: "semitester", battery_health: 97, color_name: "Medianoche", price: 290, warranty_months: 6, charger_included: true, accessories: "Malla deportiva y cargador magnético",
    description: "Sin rayas en el cristal. Mide ritmo cardíaco, sueño y entrenamientos, y recibe las notificaciones de tu iPhone.\n\nSe entrega desvinculado y listo para usar.", technical_specs: "Caja de aluminio de 45 mm\nGPS\nResistente al agua hasta 50 metros" },
  { title: "Cafetera espresso con molinillo integrado", photos: ["cafetera"], category: "electrodomestico", brand: "Breville", model: "Barista Touch", condition: "nuevo", power_watts: 1680, capacity_liters: 2, color_name: "Acero", price: 780, warranty_months: 12, accessories: "Portafiltro, jarra de leche y tamper",
    description: "Café de especialidad en casa. Muele en el momento, regula la temperatura y espuma la leche.\n\nLa pantalla táctil te guía paso a paso, aunque nunca hayas usado una.", technical_specs: "Molinillo cónico integrado\nTanque de 2 litros\nVaporizador de leche automático" },
  { title: "iPhone 12 128 GB · Rojo", photos: ["iphone-12-rojo"], category: "iphone", brand: "Apple", model: "iPhone 12", condition: "usado", storage_gb: 128, ram_gb: 4, battery_health: 85, color_name: "Rojo", price: 340, warranty_months: 3, box_included: false,
    description: "Edición (PRODUCT)RED, cuidado y siempre con funda.\n\nIdeal como primer iPhone: rápido, con buena cámara y compatible con 5G. El reloj de la foto no está incluido.", technical_specs: "Pantalla OLED de 6,1\"\nChip A14 Bionic\nCámara doble de 12 MP" },
  { title: "Parlante JBL Flip 5 · Negro", photos: ["jbl-flip"], category: "accesorio", brand: "JBL", model: "Flip 5", condition: "nuevo", power_watts: 20, color_name: "Negro", price: 98, warranty_months: 6, stock: 5, charger_included: true, accessories: "Cable USB-C",
    description: "Sonido potente en un tamaño que entra en la mochila. Aguanta la pileta, la playa y la lluvia.", technical_specs: "Hasta 12 horas de batería\nResistente al agua IPX7\nBluetooth" },
  { title: "Google Pixel 7 Pro 128 GB · Nieve", photos: ["pixel-7-pro"], category: "celular", brand: "Google", model: "Pixel 7 Pro", condition: "semitester", storage_gb: 128, ram_gb: 12, battery_health: 95, color_name: "Nieve", price: 430, warranty_months: 6,
    description: "Para quienes priorizan la cámara. Android puro, sin aplicaciones de más.\n\nImportado, liberado y con el sistema actualizado.", technical_specs: "Pantalla OLED de 6,7\" a 120 Hz\nChip Tensor G2\nZoom óptico 5x" },
  { title: "Freidora de aire 5,5 L", photos: ["airfryer"], category: "electrodomestico", brand: "Philips", model: "Airfryer XL", condition: "nuevo", power_watts: 1700, capacity_liters: 5.5, color_name: "Negro", price: 145, warranty_months: 12, stock: 6,
    description: "Crocante por fuera, jugoso por dentro y con apenas una cucharada de aceite. Alcanza para cuatro personas.\n\nEl canasto se saca y va directo al lavavajillas.", technical_specs: "Temperatura de 80 a 200 °C\nTemporizador de 60 minutos\nCanasto antiadherente" },
  { title: "iPad Pro 11\" M2 128 GB + Pencil", photos: ["ipad"], category: "otro", brand: "Apple", model: "iPad Pro 11\"", condition: "semitester", storage_gb: 128, ram_gb: 8, battery_health: 98, color_name: "Gris espacial", price: 790, warranty_months: 6, charger_included: true, accessories: "Apple Pencil de segunda generación",
    description: "Para dibujar, estudiar o editar. Se vende con el lápiz, que se carga apoyándolo en el borde.\n\nLa notebook de la foto no está incluida.", technical_specs: "Pantalla de 11\" a 120 Hz\nChip M2\nFace ID" },
  { title: "Aspiradora robot con mapeo láser", photos: ["robot"], category: "electrodomestico", brand: "Dreame", model: "Serie D", condition: "nuevo", power_watts: 45, color_name: "Blanco", price: 310, warranty_months: 12, stock: 2, charger_included: true, accessories: "Base de carga y mopa",
    description: "Aspira y pasa el trapo sola. Arma un mapa de tu casa y vos elegís desde el celular qué ambientes limpiar.\n\nVuelve a la base cuando necesita cargarse.", technical_specs: "Navegación láser\nControl por aplicación\nFunción mopa" },
  { title: "Xiaomi 13T 256 GB · Negro", photos: ["xiaomi"], category: "celular", brand: "Xiaomi", model: "13T", condition: "nuevo", storage_gb: 256, ram_gb: 8, color_name: "Negro", price: 385, warranty_months: 12, stock: 4, charger_included: true, accessories: "Cargador rápido y funda",
    description: "Mucho equipo por lo que cuesta: pantalla súper fluida, carga rápida y cámara firmada por Leica.\n\nNuevo, sellado y en español.", technical_specs: "Pantalla AMOLED de 6,67\" a 144 Hz\nCarga rápida de 67 W\nCámara principal de 50 MP" },
  { title: "iPhone 12 Pro 128 GB · Azul pacífico", photos: ["iphone-12-pro", "iphone-12-pro-2"], category: "iphone", brand: "Apple", model: "iPhone 12 Pro", condition: "reacondicionado", storage_gb: 128, ram_gb: 6, battery_health: 100, color_name: "Azul pacífico", price: 410, warranty_months: 6, box_included: false,
    description: "Reacondicionado con batería nueva. Marco de acero y vidrio mate en muy buen estado.\n\nTe contamos qué se cambió y te mostramos el informe de revisión.", technical_specs: "Pantalla OLED de 6,1\"\nTriple cámara con LiDAR\nBatería reemplazada" },
  { title: "Set pava y tostadora · Azul y cobre", photos: ["desayuno"], category: "electrodomestico", brand: "Tower", model: "Cavaletto", condition: "nuevo", power_watts: 2200, capacity_liters: 1.7, color_name: "Azul y cobre", price: 165, warranty_months: 6, stock: 3,
    description: "Los dos juntos, para que el desayuno se vea tan bien como sabe. Un regalo que no falla.", technical_specs: "Pava de 1,7 litros con corte automático\nTostadora de 2 ranuras con 6 niveles" },
  { title: "AirPods con estuche de carga", photos: ["airpods"], category: "accesorio", brand: "Apple", model: "AirPods 2ª generación", condition: "nuevo", color_name: "Blanco", price: 135, warranty_months: 6, stock: 8, accessories: "Cable de carga",
    description: "Abrís el estuche y se conectan solos a tu iPhone. Livianos, cómodos y con más de 24 horas de uso sumando el estuche.", technical_specs: "Chip H1\nHasta 5 horas por carga\nMicrófono doble" },
  { title: "Joystick DualSense · Blanco", photos: ["dualsense"], category: "accesorio", brand: "Sony", model: "DualSense", condition: "nuevo", color_name: "Blanco", price: 88, warranty_months: 6, stock: 4,
    description: "El control original de PS5. También funciona en computadora y celular por Bluetooth.", technical_specs: "Vibración háptica\nGatillos adaptativos\nCarga por USB-C" },
  { title: "Cafetera retro 15 bares · Crema", photos: ["cafetera-retro"], category: "electrodomestico", brand: "Nova Home", model: "Retro 15", condition: "nuevo", power_watts: 1350, capacity_liters: 1.2, color_name: "Crema", price: 175, warranty_months: 12, stock: 2,
    description: "Espresso y capuchino con diseño de los años 50. Compacta, entra en cualquier cocina.", technical_specs: "15 bares de presión\nVaporizador de leche\nIndicador de temperatura" },
  { title: "Samsung Galaxy S23 128 GB · Crema", photos: ["galaxy-s23"], category: "celular", brand: "Samsung", model: "Galaxy S23", condition: "usado", storage_gb: 128, ram_gb: 8, battery_health: 91, color_name: "Crema", price: 395, warranty_months: 3, box_included: false,
    description: "Compacto y potente, para usar con una sola mano. Muy cuidado, sin golpes ni manchas en pantalla.", technical_specs: "Pantalla AMOLED de 6,1\" a 120 Hz\nSnapdragon 8 Gen 2\nTriple cámara de 50 MP" },
  { title: "Auriculares inalámbricos over-ear · Negro", photos: ["auriculares"], category: "accesorio", brand: "Nova Sound", model: "Studio One", condition: "nuevo", color_name: "Negro", price: 75, warranty_months: 6, stock: 5, accessories: "Cable auxiliar y bolsa de viaje",
    description: "Almohadillas suaves para usarlos todo el día, en la oficina o de viaje. Se pliegan y ocupan poco.", technical_specs: "Hasta 30 horas de batería\nMicrófono incorporado\nBluetooth" },
  { title: "Licuadora de mesa 1,5 L · Blanca", photos: ["licuadora"], category: "electrodomestico", brand: "Philips", model: "Daily 1,5 L", condition: "nuevo", power_watts: 600, capacity_liters: 1.5, color_name: "Blanco", price: 69, warranty_months: 12, stock: 4,
    description: "Licuados, sopas y salsas en segundos. Vaso fácil de lavar y base firme que no se mueve.", technical_specs: "Velocidades regulables y pulso\nCuchillas de acero inoxidable" },
  { title: "Parlante JBL Clip 4 · Negro", photos: ["jbl-clip"], category: "accesorio", brand: "JBL", model: "Clip 4", condition: "nuevo", power_watts: 5, color_name: "Negro", price: 62, warranty_months: 6, stock: 7, accessories: "Cable USB-C",
    description: "Se engancha en la mochila o en la bici y te acompaña a todos lados. Chiquito, pero suena en serio.", technical_specs: "Hasta 10 horas de batería\nResistente al agua y al polvo IP67" },
  { title: "Apple Watch 38 mm · Oro rosa", photos: ["watch-rosa"], category: "accesorio", brand: "Apple", model: "Watch 38 mm", condition: "usado", battery_health: 88, color_name: "Oro rosa", price: 120, warranty_months: 3, box_included: false, charger_included: true, accessories: "Malla deportiva rosa",
    description: "Una forma accesible de empezar con Apple Watch. Caja de aluminio en buen estado, con marcas leves de uso.", technical_specs: "Caja de aluminio de 38 mm\nMedición de ritmo cardíaco" },
  { title: "Pava eléctrica 1,7 L · Crema", photos: ["pava"], category: "electrodomestico", brand: "Nova Home", model: "Clásica 1,7", condition: "nuevo", power_watts: 2200, capacity_liters: 1.7, color_name: "Crema", price: 58, warranty_months: 12, stock: 5,
    description: "Calienta rápido y se apaga sola. Lista para el mate de todas las mañanas.", technical_specs: "Corte automático\nBase giratoria de 360°\nFiltro lavable" },
  { title: "Licuadora portátil recargable", photos: ["licuadora-portatil"], category: "electrodomestico", brand: "Nova Home", model: "Go 400", condition: "nuevo", power_watts: 120, capacity_liters: 0.4, color_name: "Blanco", price: 39, warranty_months: 6, stock: 9, charger_included: true, accessories: "Cable USB-C",
    description: "Preparás el licuado y te lo llevás en el mismo vaso. Se carga por USB, como el celular.", technical_specs: "Vaso de 400 ml\nHasta 12 licuados por carga" },
  { title: "Cafetera Barista Express · Acero", photos: ["cafetera-2"], category: "electrodomestico", brand: "Breville", model: "Barista Express", condition: "reacondicionado", power_watts: 1600, capacity_liters: 2, color_name: "Acero", price: 490, warranty_months: 6, box_included: false, accessories: "Portafiltro y filtros simple y doble",
    description: "Reacondicionada y calibrada, lista para sacar el primer café. Molinillo integrado y manómetro para controlar cada extracción.", technical_specs: "Molinillo cónico con ajuste de molienda\nManómetro de presión\nTanque de 2 litros" },
  { title: "iPhone SE 64 GB · Rojo", photos: ["iphone-se"], category: "iphone", brand: "Apple", model: "iPhone SE", condition: "usado", storage_gb: 64, ram_gb: 3, battery_health: 86, color_name: "Rojo", price: 190, warranty_months: 3, box_included: false, stock: 0, status: "vendida",
    description: "Compacto, con botón de inicio y Touch ID. Ya encontró dueño: escribinos y te avisamos cuando entre otro.", technical_specs: "Pantalla de 4,7\"\nTouch ID" },
];

export const demoProperties: Property[] = catalog.map(({ photos, ...item }, index) => {
  const id = `demo-product-${index + 1}`;
  return {
    id, owner_id: demoProfile.id, slug: id, catalog_ready: true,
    storage_gb: null, ram_gb: null, battery_health: null, color_name: "", power_watts: null, capacity_liters: null,
    energy_rating: "", stock: 1, warranty_months: 6, box_included: true, charger_included: false, accessories: "", technical_specs: "",
    type: "otro", operation: "venta", currency: "USD", province: "Argentina", city: "Online",
    neighborhood: "", address: "", show_address: false, total_area: 1, covered_area: 0,
    rooms: 0, bedrooms: 0, bathrooms: 0, garages: 0, age: null,
    status: "disponible", archived: false, created_at: "2026-10-01T12:00:00Z", ...item,
    images: photos.map((photo, position) => ({
      id: `${id}-image-${position + 1}`, property_id: id, owner_id: demoProfile.id, path: "", position,
      alt: position ? `${item.title}, foto ${position + 1}` : item.title, url: `/demo/${photo}.webp`,
    })),
  };
});

const reviews: [string, number, string][] = [
  ["Martina G.", 5, "Me mandaron fotos y video del equipo antes de comprar. Llegó al otro día y tal cual lo describían."],
  ["Federico R.", 5, "Compré un iPhone usado con algo de miedo y la batería estaba exactamente como decía la publicación."],
  ["Carla y Tomás", 5, "La cafetera es un sueño. Nos ayudaron a elegir entre dos modelos por WhatsApp, con mucha paciencia."],
  ["Julián P.", 4, "Muy buena atención y precio. El envío tardó un día más, pero me avisaron todo el tiempo."],
  ["Sofía L.", 5, "Entré por el link de Instagram, elegí y en diez minutos ya tenía todo coordinado. Súper simple."],
  ["Diego M.", 5, "Es la segunda vez que compro. La garantía es real: tuve una duda y me respondieron enseguida."],
];

export const demoPortfolio: PublicPortfolio = {
  profile: demoProfile, properties: demoProperties, avatar_url: "/demo/logo.svg", cover_url: "/demo/portada.webp",
  reviews: reviews.map(([display_name, rating, body], index) => ({
    id: `demo-review-${index + 1}`, owner_id: demoProfile.id, display_name, rating, body, response: null,
    status: "published", verified: false, created_at: "2026-10-01T12:00:00Z",
  })), demo: true,
};
