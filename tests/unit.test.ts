import { test, expect } from "@playwright/test";
import {
  authSchema,
  profileSchema,
  propertySchema,
  reviewSchema,
  usernameSchema,
  reserved,
} from "../src/lib/validation";
import { errorMessage, price, slugify, storeSlug, whatsapp } from "../src/lib/utils";
import { publicMetadata, serializeJsonLd } from "../src/lib/seo";
test.describe("identidad y validación", () => {
  test("genera slugs legibles sin acentos ni caracteres de ruta", () => {
    expect(slugify("PH en Núñez / terraza")).toBe("ph-en-nunez-terraza");
  });
  test("arma el link con el nombre de la tienda", () => {
    expect(storeSlug("  Celulares Núñez & Cía. ")).toBe("celulares-nunez-cia");
    const long = storeSlug("a".repeat(47) + " tienda");
    expect(long).toBe("a".repeat(47));
    expect(usernameSchema.safeParse(long).success).toBe(true);
  });
  test("rechaza nombres de ruta reservados y slugs inválidos", () => {
    for (const value of [...reserved, "A B", "../admin", "ab", "a--b"])
      expect(usernameSchema.safeParse(value).success).toBe(false);
    expect(usernameSchema.parse("martina-gonzalez")).toBe("martina-gonzalez");
  });
  test("valida credenciales", () => {
    expect(
      authSchema.safeParse({ email: "no-email", password: "123" }).success,
    ).toBe(false);
    expect(
      authSchema.safeParse({
        email: "agente@example.com",
        password: "UnaClaveSegura9",
      }).success,
    ).toBe(true);
  });
  test("requiere consentimiento explícito y rechaza el honeypot", () => {
    const v = {
      display_name: "Cliente",
      rating: 5,
      body: "Mi experiencia comercial fue positiva.",
      privacy: true,
      honeypot: "",
    };
    expect(reviewSchema.safeParse(v).success).toBe(true);
    expect(reviewSchema.safeParse({ ...v, privacy: false }).success).toBe(
      false,
    );
    expect(reviewSchema.safeParse({ ...v, honeypot: "spam" }).success).toBe(
      false,
    );
    expect(reviewSchema.safeParse({ ...v, rating: 6 }).success).toBe(false);
  });
  test("rechaza enlaces de perfil ejecutables", () => {
    expect(
      profileSchema.shape.website.safeParse("javascript:alert(1)").success,
    ).toBe(false);
    expect(
      profileSchema.shape.instagram.safeParse("mal/../../user").success,
    ).toBe(false);
  });
  test("valida estado, batería y stock del producto", () => {
    const data = {
      title: "iPhone 15 Pro 256 GB",
      description: "Equipo semitester de prueba, en excelente estado y con caja.",
      category: "iphone",
      brand: "Apple",
      model: "iPhone 15 Pro",
      condition: "semitester",
      storage_gb: 256,
      ram_gb: null,
      power_watts: null,
      capacity_liters: null,
      energy_rating: "",
      battery_health: 98,
      color_name: "Titanio natural",
      stock: 1,
      warranty_months: 6,
      box_included: true,
      charger_included: false,
      accessories: "Cable USB-C",
      technical_specs: "",
      price: 890,
      currency: "USD",
      status: "disponible",
    };
    expect(propertySchema.safeParse(data).success).toBe(true);
    expect(propertySchema.safeParse({ ...data, battery_health: 101 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...data, stock: -1 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...data, category: "electrodomestico" }).success).toBe(false);
  });
});
test.describe("presentación pública segura", () => {
  test("formatea precios argentinos y enlaces de contacto", () => {
    expect(price(185000)).toBe("USD 185.000");
    expect(whatsapp("+54 9 11 1234-5678", "Hola Martina")).toBe(
      "https://wa.me/5491112345678?text=Hola%20Martina",
    );
  });
  test("escapa JSON-LD y genera metadatos nativos de Next", () => {
    expect(
      serializeJsonLd({ name: "</script><script>alert(1)</script>" }),
    ).not.toContain("<");
    const head = publicMetadata({
      title: "Portfolio de prueba",
      description: "Descripción",
      path: "/agente-prueba",
      noindex: true,
    });
    expect(head.robots).toEqual({ index: false, follow: false });
    expect(head.openGraph).toMatchObject({
      title: "Portfolio de prueba",
      locale: "es_AR",
    });
    expect(head.alternates?.canonical).toMatch(/\/agente-prueba$/);
    expect(JSON.stringify(head.openGraph)).toContain("/og.png");
  });
  test("los errores técnicos se muestran en español", () => {
    expect(errorMessage(new Error("User already registered"))).toMatch(/Ya existe una cuenta/);
    expect(errorMessage(new Error("email rate limit exceeded"))).toMatch(/Esperá unos minutos/);
    expect(errorMessage({ code: "PGRST116", message: "JSON object requested" })).toMatch(/No pudimos/);
    expect(errorMessage({ code: "23505", message: "duplicate key value" })).toMatch(/ya está en uso/);
    expect(errorMessage({ code: "P0001", message: "Límite del plan Free." })).toBe("Límite del plan Free.");
    const result = profileSchema.safeParse({ bio: "x".repeat(601), website: "sitio" });
    const text = result.error!.issues.map((issue) => issue.message).join(" ");
    expect(text).toContain("Usá hasta 600 caracteres.");
    expect(text).not.toMatch(/Required|String must|Invalid/);
  });
});
