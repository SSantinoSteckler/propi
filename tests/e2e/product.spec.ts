import { test, expect } from "./fixtures";
// Requires a fresh local Supabase with email confirmation disabled and matching NEXT_PUBLIC_*,
// including NEXT_PUBLIC_EMAIL_ACCESS=1 (production currently offers Google only).
test("registro → tienda → producto → catálogo → colección", async ({
  page,
}) => {
  test.skip(
    process.env.RUN_SUPABASE_E2E !== "1",
    "Requiere Supabase local configurado.",
  );
  const suffix = Date.now().toString(36);
  const username = `e2e-${suffix}`;
  await page.goto("/registro");
  await page
    .getByLabel("Email", { exact: true })
    .fill(`e2e-${suffix}@example.com`);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill("E2eClaveSegura!2026");
  await page.getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page).toHaveURL(/onboarding/);
  await page.getByLabel("Nombre", { exact: true }).fill("Agente");
  await page.getByLabel("Apellido", { exact: true }).fill("Prueba");
  await page.getByLabel("Ciudad o localidad", { exact: true }).fill("CABA");
  await page.getByLabel("Provincia", { exact: true }).fill("Buenos Aires");
  await page.getByLabel("WhatsApp", { exact: true }).fill("5491100000000");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(
    page.getByRole("heading", { name: "Tu tienda." }),
  ).toBeVisible();
  await page.getByLabel("Nombre de la tienda").fill("Tienda E2E");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.getByLabel("Nombre de tu tienda en el link", { exact: true }).fill(username);
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await page.getByRole("link", { name: "Cargar mi primer producto" }).click();
  await page
    .getByLabel("Título para el catálogo")
    .fill("iPhone 15 Pro de prueba automatizada");
  await page.getByLabel("Modelo").fill("iPhone 15 Pro");
  await page
    .getByLabel("Descripción", { exact: true })
    .fill(
      "Producto ficticio creado para probar el flujo completo del catálogo.",
    );
  await page.getByLabel("Precio", { exact: true }).fill("890");
  await page.getByLabel("Almacenamiento (GB)").fill("256");
  await page.getByLabel("Estado del aviso").selectOption("disponible");
  await page
    .getByRole("button", { name: "Guardar producto", exact: true })
    .click();
  await expect(page).toHaveURL(/productos\/[a-f0-9-]{36}$/);
  await page.goto("/dashboard/portfolio");
  // Regresión: subir la foto debe actualizar también el header sin navegar.
  await page.locator(".upload-avatar input").setInputFiles("public/og.png");
  const headerAvatar = page.getByRole("link", { name: "Editar mi perfil" }).getByRole("img");
  await expect(headerAvatar).toBeVisible();
  const savedAvatar = await page.getByAltText("Logo o foto de tu tienda").getAttribute("src");
  await expect(headerAvatar).toHaveAttribute("src", savedAvatar!);
  await expect.poll(() => headerAvatar.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await page
    .getByRole("button", { name: "Publicar catálogo", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Tu catálogo está publicado" }),
  ).toBeVisible();
  await page.goto(`/${username}`);
  await expect(
    page.getByRole("heading", { name: "Tienda E2E", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "iPhone 15 Pro de prueba automatizada" }),
  ).toBeVisible();
  await page.goto("/dashboard/colecciones/nueva");
  await page
    .getByLabel("Nombre público")
    .fill("Selección de prueba sin datos de cliente");
  await page.getByRole("checkbox", { name: /iPhone 15 Pro de prueba/ }).check();
  await page.getByRole("button", { name: "Guardar colección" }).click();
  await expect(page).toHaveURL("/dashboard/colecciones");
  await page.getByRole("link", { name: "Abrir colección" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Selección de prueba sin datos de cliente",
    }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/c\/[a-f0-9]{64}/);
});
