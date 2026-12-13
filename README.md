# Tyta Patisserie · tyta.tabora.ar

Web de Tyta Patisserie (by Su Fernández, Núñez): especialidades, pedido para retirar por WhatsApp y la tarjeta de sellos de Tábora.
Mismo esquema que `fffeide/aquiles`: un Cloudflare Worker que sirve el HTML embebido.

| Ruta | Qué es |
|---|---|
| `index.html` | Toda la web (HTML, CSS y JS inline). Arriba del script: `CONFIG` (WhatsApp, horario, enlace de Tábora, aviso de vista previa) y `var MENU` (la carta, en una sola línea). |
| `404.html` | Página de error. |
| `worker/worker.js` | Rutas, headers de seguridad, `robots.txt`. `PREVIEW = true` la deja fuera de Google. |
| `scripts/build-worker.mjs` | Valida la carta y el JS y genera `dist/worker.js`. |
| `tests/` | `serve.mjs` corre el Worker en Node; `qa.cjs` prueba carta, pedido y WhatsApp en compu y celu (Playwright). |
| `docs/oferta-tabora.md` | Qué le ofrecemos a Tyta y cómo se da de alta en Tábora con 7 días de Business. |

## Cambiar algo

1. Editar `index.html` (carta en `MENU`, datos en `CONFIG`).
2. `node scripts/build-worker.mjs`
3. Commit y push. Esperar el check verde "Verificar sitio".
4. Al llegar a `main`, Cloudflare publica solo (Workers Builds), una vez conectado.

## Antes de mostrarla como definitiva

- Fotos reales de Su (pavlovas, macarons, cajas, el local). Hoy hay ilustraciones.
- Precios en `MENU` (`price`: número, o `null` = "a confirmar").
- Enlace del cartel de Tábora en `CONFIG.taboraHub`.
- Sacar la vista previa: `CONFIG.preview = false` y `PREVIEW = false` en el worker.
