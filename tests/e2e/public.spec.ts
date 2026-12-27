import { test, expect } from "./fixtures";
test("landing → catálogo de ejemplo → ficha → colección", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Vendé tecnología/ })).toBeVisible();
  await page.getByRole("link", { name: /Ver catálogo de ejemplo/ }).click();
  await expect(
    page.getByRole("heading", { name: "NOVA TECH", exact: true, level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByText(/^CATÁLOGO DE EJEMPLO/),
  ).toBeVisible();
  await page.getByRole("link", { name: /iPhone 15 Pro Max 256 GB/ }).click();
  await expect(
    page.getByRole("heading", {
      name: "iPhone 15 Pro Max 256 GB · Titanio natural",
      exact: true,
    }),
  ).toBeVisible();
  await page.goto("/ejemplo-coleccion");
  await expect(
    page.getByRole("heading", {
      name: "iPhones disponibles",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex.*nofollow/,
  );
});
test("rutas privadas requieren iniciar sesión", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("heading", { name: "Qué bueno verte." }),
  ).toBeVisible();
});
test("Next entrega el catálogo de ejemplo sin JavaScript", async ({
  browser,
  request,
}) => {
  const response = await request.get("/ejemplo");
  expect(response.status()).toBe(200);
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  const html = await response.text();
  expect(html).toMatch(/<h1[^>]*>NOVA TECH/);
  expect(html).toContain("nonce=");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: test.info().project.use.baseURL,
  });
  try {
    const page = await context.newPage();
    await page.goto("/ejemplo", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "NOVA TECH", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "iPhone 15 Pro Max 256 GB · Titanio natural",
        exact: true,
      }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
