# Planes pagos: apagar y volver a activar

Durante el lanzamiento Cato es gratis y todas las cuentas tienen los beneficios de Premium.
No se borró nada: hay dos interruptores.

## Volver a cobrar

1. En la base (Supabase, SQL Editor): `update private.launch_settings set free_premium = false;`
2. En Vercel, variable `NEXT_PUBLIC_BILLING` = `1` en Production, y volver a publicar.

Conviene avisar antes a los usuarios. Nadie pierde productos, color ni portada, pero quien
supere el límite Free no puede publicar más hasta contratar Premium.

## Volver a apagar

Los mismos pasos al revés: `free_premium = true` y quitar `NEXT_PUBLIC_BILLING`.

Con los pagos apagados siguen funcionando los avisos de Mercado Pago, la conciliación, la
cancelación y las páginas `/arrepentimiento` y `/baja`.

Pruebas con pagos activos: compilar y correr Playwright con `NEXT_PUBLIC_BILLING=1`.
