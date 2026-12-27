import { test, expect } from "./fixtures";
test("arrepentimiento y baja: se llega desde la portada, sin sesión, y muestran el código", async ({ page }) => {
  await page.route("**/api/consumidor", (route) => route.fulfill({ status: 201, json: { code: "ARR-0123456789" } }));
  if (process.env.NEXT_PUBLIC_BILLING === "1") {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Botón de baja de servicio" })).toHaveAttribute("href", "/baja");
    await page.getByRole("link", { name: "Botón de arrepentimiento" }).click();
  } else await page.goto("/arrepentimiento");
  await expect(page).toHaveURL(/\/arrepentimiento$/);
  await page.getByLabel("Nombre y apellido").fill("Ana Prueba");
  await page.getByLabel("Email de tu cuenta de Cato").fill("ana@example.com");
  await page.getByRole("button", { name: "Arrepentirme de la contratación" }).click();
  await expect(page.getByText("ARR-0123456789")).toBeVisible();
});
