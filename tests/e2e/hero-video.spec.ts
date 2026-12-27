import { test, expect } from "./fixtures";

test("la portada respeta movimiento reducido y mantiene los enlaces", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const videoRequests: string[] = [];
  page.on("request", (request) => { if (request.resourceType() === "media") videoRequests.push(request.url()); });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Vendé tecnología/ })).toBeVisible();
  await page.getByRole("button", { name: "Activar modo oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".hero-film video")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Crear mi catálogo gratis/ }).first()).toHaveAttribute("href", "/registro");
  await expect(page.getByRole("link", { name: /Ver catálogo de ejemplo/ })).toHaveAttribute("href", "/ejemplo");
  expect(videoRequests).toEqual([]);
});

test("la portada sin video se conserva utilizable en ambas paletas", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByRole("heading", { name: /Vendé tecnología/ });
  await expect(hero).toBeVisible();
  await expect(page.locator(".tech-device")).toBeVisible();
  await page.getByRole("button", { name: "Activar modo oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(hero).toBeVisible();
  await expect(page.getByRole("button", { name: "Pausar video de fondo" })).toHaveCount(0);
});
