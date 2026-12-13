# Tyta Patisserie · tyta.tabora.ar

Web de Tyta Patisserie (by Su Fernández, 11 de Septiembre de 1888 2451, Núñez): carta, pedido para retirar por WhatsApp, asistente de texto con IA y la tarjeta de sellos de Tábora.

Hecha por [Tábora](https://tabora.ar) **sobre la base del sitio de Aquiles** (`fffeide/aquiles`, mismo motor: un Cloudflare Worker con el HTML embebido). Lo que no dice acá funciona igual que en Aquiles: ver `docs/`.

## Qué cambia respecto de Aquiles

| Qué | En Tyta |
|---|---|
| Carta | `scripts/carta.mjs` → `node scripts/apply-carta.mjs`. Pavlovas, Macarons (x6/x12 en una fila), Cajas de Felicidad y Cafetería. Precios en `null` ("Consultar", total "A confirmar"). |
| Secciones | Pastelería y Cafetería. Franjas: mañana (8–12), tarde (12–20) y cerrado. |
| Pedido | Solo retiro en el local (take away). Sin delivery ni mesas (`CONFIG.mesas` vacío). |
| Fotos | Ilustraciones SVG en `fotos/` hasta tener fotos de Su. La galería del local se sacó. |
| Marca | Verde salvia y rosa de su web actual. |
| Tábora | Sección "Tarjeta Tyta" con la tarjeta de sellos. `CONFIG.taboraHub` = enlace del cartel (vacío: lleva a tabora.ar). |
| Vista previa | `CONFIG.preview` (aviso arriba) y `PREVIEW` en `worker/worker.js` (robots.txt y X-Robots-Tag noindex). Pasar los dos a `false` cuando Tyta apruebe. |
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
