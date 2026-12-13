# Oferta para Tyta: web + Tábora

## Qué reciben
- **Web propia** en `tyta.tabora.ar`: especialidades, pedido para retirar que llega armado a su WhatsApp, horario y cómo llegar.
- **Comercio en Tábora** con su panel en `dash.tabora.ar`: tarjeta de sellos en Apple/Google Wallet, carteles QR, caja, beneficios y reseñas.
- **7 días de Business gratis.** Después eligen: pagar un plan o quedarse en el gratis (Starter).

## Por qué separado (web + comercio) y no todo junto
- La web es la cara pública y se carga rápido sola; el panel es privado y con login.
- Una sola cuenta de Tábora para todo; la web solo enlaza al cartel del comercio (`CONFIG.taboraHub`).
- Si un día dejan el plan pago, la web sigue igual y la tarjeta sigue en el plan gratis.

## Alta en Tábora (sin tocar código)
1. Registrar el comercio "Tyta Patisserie" en `dash.tabora.ar` con el mail de Su. El registro ya trae 7 días de Pro.
2. En `dash.tabora.ar/admin` → Comercios → Tyta → **Business cortesía**, con fecha de fin a 7 días. Al vencer, vuelve sola al plan gratis (Starter).
3. Crear el cartel QR y poner su enlace (`https://app.tabora.ar/r/CODIGO`) en `CONFIG.taboraHub` de `index.html`.
4. Conectar este repo en Cloudflare (Workers Builds) y sumar el dominio `tyta.tabora.ar` al Worker `tyta`.

## Lo que falta de Tyta
- Fotos propias y permiso para usarlas.
- Carta con sabores y precios.
- Qué premio da la tarjeta y cuántos sellos.
- Confirmar el WhatsApp de pedidos (hoy: el de su web, 11 3030-2451).
