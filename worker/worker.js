// Worker "tyta": sirve la web de Tyta Patisserie (tyta.tabora.ar).
// Las constantes html y notFoundHtml las agrega scripts/build-worker.mjs al armar dist/worker.js.
// PREVIEW = true: no se indexa en buscadores (robots.txt bloquea todo y va X-Robots-Tag). Cambiarlo a false cuando Tyta apruebe.
const PREVIEW = true;

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'"
].join("; ");

const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "content-security-policy": CSP
};

function page(body, status = 200, extra = {}) {
  const headers = { ...SECURITY_HEADERS, "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", ...extra };
  if (PREVIEW) headers["x-robots-tag"] = "noindex, nofollow";
  return new Response(body, { status, headers });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Método no permitido", { status: 405, headers: { ...SECURITY_HEADERS, allow: "GET, HEAD" } });
    }
    if (url.pathname === "/" || url.pathname === "/index.html") return page(html);
    if (url.pathname === "/robots.txt") {
      const txt = PREVIEW ? "User-agent: *\nDisallow: /\n" : "User-agent: *\nAllow: /\n";
      return new Response(txt, { headers: { ...SECURITY_HEADERS, "content-type": "text/plain; charset=utf-8" } });
    }
    if (url.pathname === "/healthz") return new Response("ok", { headers: { ...SECURITY_HEADERS, "content-type": "text/plain", "cache-control": "no-store" } });
    return page(notFoundHtml, 404, { "cache-control": "no-store" });
  }
};
