import { test, expect } from "./fixtures";

test("Google es el único acceso en ingreso y registro", async ({ page }) => {
  for (const path of ["/login", "/registro"]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Términos" })).toBeVisible();
  }
  await page.goto("/recuperar");
  await expect(page).toHaveURL(/\/login$/);
});

test("cancelar OAuth muestra una salida segura y limpia los parámetros", async ({ page }) => {
  await page.goto("/login/callback?error=access_denied&error_description=no-publicar");
  await expect(page.getByRole("alert").filter({ hasText: "No pudimos completar el ingreso" })).toBeVisible();
  await expect(page).toHaveURL(/\/login\/callback$/);
  await expect(page.getByText("no-publicar")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.getByRole("link", { name: "Volver a ingresar" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
