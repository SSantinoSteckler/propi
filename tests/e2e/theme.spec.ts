import { test, expect } from "./fixtures";

test("alterna paletas y conserva la elección en navegación, recarga y HTML del servidor", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Activar modo oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Activar modo claro" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(13, 20, 31)");
  const contrast = await page.evaluate(() => {
    const luminance = (rgb: string) => {
      const channels = rgb.match(/[\d.]+/g)!.slice(0, 3).map((value) => Number(value) / 255);
      return channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
        .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
    };
    return [".landing-header", ".tech-benefit-strip", ".tech-showcase", ".tech-final"].map((selector) => {
      const style = getComputedStyle(document.querySelector(selector)!);
      const values = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    });
  });
  expect(Math.min(...contrast)).toBeGreaterThan(4.5);
  const [red, green, blue] = await page.locator(".hero-actions .btn").evaluate((button) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = getComputedStyle(button).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data);
  });
  expect(blue).toBeGreaterThan(red);
  expect(blue).toBeGreaterThan(green);

  await page.getByRole("link", { name: "Ingresar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Activar modo claro" })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  const response = await context.request.get("/ejemplo");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toMatch(/<html[^>]*data-theme="dark"/);
  expect(html).toContain('content="#0d141f"');

  const toggle = page.getByRole("button", { name: "Activar modo claro" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(245, 247, 250)");
  await expect.poll(async () => (await context.cookies()).find((cookie) => cookie.name === "propi-theme")?.value).toBe("light");
});
