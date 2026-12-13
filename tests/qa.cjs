// QA de la web con Playwright. Uso: node tests/qa.cjs <url> <carpeta-capturas>
// Imprime PASS/FAIL por chequeo; el CI falla si hay alguna línea FAIL.
const { chromium } = require('playwright');
const [,, base = 'http://localhost:8788', shots = '/tmp'] = process.argv;
let fails = 0;
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) fails++; };
(async () => {
  const browser = await chromium.launch();
  for (const vp of [{ name: 'compu', width: 1366, height: 900 }, { name: 'celu', width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    let popup = null;
    await page.exposeFunction('__qaOpen', u => { popup = u; });
    await page.addInitScript(() => { window.open = (u) => { window.__qaOpen(u); return null; }; });
    const res = await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
    await page.waitForTimeout(900);
    await page.screenshot({ path: shots + '/tyta-' + vp.name + '-pagina.png', fullPage: true });
    ok(res.status() === 200, vp.name + ': / responde 200');
    ok(!!res.headers()['content-security-policy'], vp.name + ': tiene CSP');
    ok((await page.locator('#menu .item').count()) === 8, vp.name + ': carta con 8 productos');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(overflow <= 1, vp.name + ': sin desborde horizontal (' + overflow + 'px)');
    // Pedido: sin productos avisa
    if (vp.isMobile) ok(await page.locator('#dock').isHidden(), vp.name + ': botón de pedido oculto sin productos');
    await page.locator('[data-ctl="macarons-12"] .add').click();
    await page.locator('[data-ctl="macarons-12"] button[data-act="plus"]').click();
    await page.locator('[data-ctl="pavlova-individual"] .add').click();
    if (vp.isMobile) { ok(await page.locator('#dock').isVisible(), vp.name + ': aparece "Ver mi pedido"'); await page.locator('#dock').click(); await page.waitForTimeout(400); }
    ok((await page.locator('#tk-list li').count()) === 2, vp.name + ': pedido con 2 líneas');
    await page.locator('#tk-form button[type=submit]').click();
    ok((await page.locator('#tk-err').textContent()).includes('nombre'), vp.name + ': pide el nombre');
    await page.locator('#f-name').fill('Lucía');
    const days = await page.locator('#f-day option').count();
    if (days > 1) await page.locator('#f-day').selectOption({ index: 1 });
    await page.locator('#tk-form button[type=submit]').click();
    await page.waitForTimeout(200);
    ok(!!popup && popup.startsWith('https://wa.me/5491130302451?text='), vp.name + ': abre WhatsApp de Tyta');
    const txt = popup ? decodeURIComponent(popup.split('text=')[1]) : '';
    ok(txt.includes('2 × Caja de 12 macarons') && txt.includes('1 × Pavlova individual') && txt.includes('Nombre: Lucía'), vp.name + ': mensaje con productos y nombre');
    await page.screenshot({ path: shots + '/tyta-' + vp.name + '-pedido.png' });
    await page.reload();
    ok((await page.locator('#tk-list li').count()) === 2, vp.name + ': el pedido se guarda al recargar');
    ok(errors.length === 0, vp.name + ': sin errores de JavaScript ' + errors.join(' | '));
    await ctx.close();
  }
  const r404 = await fetch(base + '/no-existe');
  ok(r404.status === 404, '404 en rutas desconocidas');
  const robots = await (await fetch(base + '/robots.txt')).text();
  ok(/Disallow: \//.test(robots), 'robots.txt bloquea mientras es vista previa');
  await browser.close();
  console.log(fails ? fails + ' FAIL' : 'todo OK');
  process.exit(fails ? 1 : 0);
})();
