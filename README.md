# Tyta Patisserie · tyta.tabora.ar

Web de Tyta Patisserie (by Su Fernández, 11 de Septiembre de 1888 2451, Belgrano): carta, pedido para retirar por WhatsApp, asistente de texto con IA y la tarjeta de sellos de Tábora.

Hecha por [Tábora](https://tabora.ar) **sobre la base del sitio de Aquiles** (`fffeide/aquiles`, mismo motor: un Cloudflare Worker con el HTML embebido). Lo que no dice acá funciona igual que en Aquiles: ver `docs/`.

## Qué cambia respecto de Aquiles

| Qué | En Tyta |
|---|---|
| Carta | `scripts/carta.mjs` → `node scripts/apply-carta.mjs`. Tortas y tartas, Pavlovas, Macarons (x6/x12 en una fila), Cajas de Felicidad, Café, Para acompañar, Salado y brunch y Jugos (de su web, su ficha de Google Maps y las reseñas). Precios en `null` ("Consultar", total "A confirmar"). |
| Secciones | Pastelería y Cafetería. Horario de Google Maps en `HOURS` (mar–sáb 8–21, dom 9–21, lun 9–20). Franjas: mañana (apertura–12), tarde (12–cierre) y cerrado. |
| Pedido | El pedido de la web es para retirar. Sin delivery ni QR de mesas (`CONFIG.mesas` vacío), aunque el local tiene mesas. |
| Fotos | Fotos reales del local que Tyta subió a Google Maps (`fotos/*.webp`): portada, destacados y la galería "El local". |
| Marca | Verde de la fachada, madera y crema. Logo en Antonio, como el cartel de la puerta. |
| Tábora | Sección "Tarjeta Tyta" con una vista previa de la tarjeta. El botón permanece oculto hasta cargar el enlace de un cartel QR real en `CONFIG.taboraHub`; no se usa una demo ni un código ficticio. Se aceptan los enlaces públicos `/r/CODIGO` y `/u/CODIGO`. |
| Vista previa | Sin cartel en la página. `PREVIEW` en `worker/worker.js` (robots.txt y X-Robots-Tag noindex). Pasar a `false` cuando Tyta apruebe. |
| Asistente | Mismo de Aquiles con el prompt, intenciones y preguntas de Tyta. Necesita el secreto `GEMINI_API_KEY` en Cloudflare; sin él, contesta lo local y busca en la carta. |

## Flujo de cambio

1. Carta: editar `scripts/carta.mjs` → `node scripts/apply-carta.mjs`.
2. `node scripts/build-worker.mjs` → actualiza `dist/worker.js`.
3. Probar: `KV=1 FAKE_KEY=x node tests/serve.mjs $PWD/dist/worker.js 8788` y `node tests/qa.cjs http://localhost:8788 /tmp`.
4. Commit + push. El check "Verificar sitio" corre todo y deja capturas en la rama `capturas`.
5. Al llegar a `main`, Cloudflare publica (Workers Builds), una vez conectado el repo y el dominio `tyta.tabora.ar`.

## Pendiente con Tyta

- Fotos propias (y permiso), sabores de macarons y precios.
- Qué sirven de cafetería (hoy: lista típica para confirmar).
- Premio de la tarjeta y cuántos sellos.
- Confirmar el WhatsApp de pedidos (hoy el de su web: 11 3030-2451).
- Alta en Tábora con 7 días de Business: ver `docs/oferta-tabora.md`.
