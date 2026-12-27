import { test, expect } from "./fixtures";
// Tráfico simulado: nunca crea ni modifica cuentas reales.
test("el link se propone con el nombre de la tienda y se normaliza al escribir", async ({ page }) => {
  const id = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const jwt = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: id, role: "authenticated", iat: now, exp: now + 3600 })}.test`;
  let profile: Record<string, unknown> = { id, first_name: "Ana", last_name: "Prueba", username: null, onboarding_step: 2, agency: "", bio: "", city: "Rosario", province: "Santa Fe", whatsapp: "5493410000000", instagram: "", website: "", color: "#203859", show_closed: false, professional_mode: "independiente", license: "", jurisdiction: "", responsible_broker: "", avatar_path: null, cover_path: null, published: false };
  await page.route("**/auth/v1/**", (route) => route.fulfill({ json: { id, aud: "authenticated", role: "authenticated", email: "ana@example.invalid", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" } }));
  await page.route("**/rest/v1/**", async (route) => {
    const request = route.request();
    if (request.url().includes("get_user_entitlements")) return route.fulfill({ json: { plan: "free" } });
    if (request.method() === "PATCH") profile = { ...profile, ...request.postDataJSON() };
    return route.fulfill({ json: profile });
  });
  await page.goto(`/login/callback#access_token=${jwt}&refresh_token=test&expires_in=3600&token_type=bearer`);
  await expect(page).toHaveURL(/onboarding/);
  await page.getByLabel("Nombre de la tienda").fill("Celulares Núñez");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  const link = page.getByLabel("Nombre de tu tienda en el link");
  await expect(link).toHaveValue("celulares-nunez");
  await link.fill("Mi Tienda Nueva");
  await expect(page.locator(".url-preview")).toContainText("/mi-tienda-nueva");
  await page.screenshot({ path: test.info().outputPath("link.png") });
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page.getByRole("heading", { name: "Ahora, tu primer producto." })).toBeVisible();
  expect(profile.username).toBe("mi-tienda-nueva");
});
