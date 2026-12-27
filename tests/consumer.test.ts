import { test, expect } from "@playwright/test";
import { handleConsumerRequest } from "../src/lib/consumer/requests";
const origin = "https://propi.example";
const post = (body: unknown, from = origin) => new Request(`${origin}/api/consumidor`, { method: "POST", headers: { origin: from }, body: JSON.stringify(body) });
const valid = { kind: "arrepentimiento", name: "Ana Prueba", email: "ANA@example.com", detail: "" };
test("registra el pedido sin sesión y devuelve un código único", async () => {
  const saved: { code: string; email: string }[] = [];
  const run = async () => (await handleConsumerRequest(post(valid), { origin, allow: async () => true, save: async (row) => { saved.push(row); } }));
  const first = await run(); await run();
  expect(first.status).toBe(201);
  expect(await first.json()).toEqual({ code: saved[0].code });
  expect(saved[0]).toMatchObject({ email: "ana@example.com" });
  expect(saved[0].code).toMatch(/^ARR-[0-9A-F]{10}$/);
  expect(saved[1].code).not.toBe(saved[0].code);
});
test("no entrega código si no se pudo guardar, ni acepta abuso o datos inválidos", async () => {
  const save = async () => { throw new Error("sin base"); };
  const failed = await handleConsumerRequest(post(valid), { origin, allow: async () => true, save });
  expect(failed.status).toBe(503);
  expect(await failed.json()).not.toHaveProperty("code");
  const never = { origin, allow: async () => false, save };
  expect((await handleConsumerRequest(post(valid), never)).status).toBe(429);
  expect((await handleConsumerRequest(post({ ...valid, email: "x" }), never)).status).toBe(400);
  expect((await handleConsumerRequest(post(valid, "https://otro.example"), never)).status).toBe(403);
});
