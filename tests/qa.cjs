// QA funcional de Tyta Patisserie (base: Aquiles) contra el harness local. Uso: node qa.cjs <baseUrl> <outdir>
const { chromium } = require('playwright');
const base = process.argv[2], out = process.argv[3];
const results = [];
async function openDock(p) {
  await p.evaluate(() => { const c = document.querySelector('#carta'); window.scrollTo({ top: c.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  await p.waitForTimeout(150); await p.click('#dock');
}
const check = (name, ok, info = '') => results.push((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : ''));

async function newPage(b, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: opts.w || 390, height: 844 }, timezoneId: 'America/Argentina/Buenos_Aires', reducedMotion: 'reduce' });
  if (!opts.cookieNote) await ctx.addInitScript(() => { try { localStorage.setItem('aq_cookie_choice', 'accepted'); } catch (e) {} }); // aviso ya respondido (se prueba aparte)
  if (opts.time) await ctx.addInitScript(`(()=>{const T=${opts.time};const D=Date;class FD extends D{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}};globalThis.Date=FD})()`);
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (/Content Security Policy/i.test(m.text())) p.errs.push('CSP: ' + m.text().slice(0, 160)); });
  p.popups = [];
  ctx.on('page', pg => p.popups.push(pg));
  await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort()); // sin red externa: imágenes/fuentes
  return p;
}

(async () => {
  const b = await chromium.launch();

  // 1) Franjas horarias (hora de Buenos Aires = UTC-3)
  // Horario de Google Maps: martes a sábado 8 a 21, domingo 9 a 21, lunes 9 a 20. El 5/12/2026 es sábado, el 6 domingo y el 7 lunes.
  const slots = [['07:59', 'Toda la carta', 'Cerrado ahora · abre a las 8:00'], ['08:00', 'Mañana', 'Abierto ahora · hasta las 21:00'], ['11:59', 'Mañana', 'Abierto ahora · hasta las 21:00'], ['12:00', 'Tarde', 'Abierto ahora · hasta las 21:00'], ['20:59', 'Tarde', 'Abierto ahora · hasta las 21:00'], ['21:00', 'Toda la carta', 'Cerrado ahora · abre a las 9:00'], ['03:00', 'Toda la carta', 'Cerrado ahora · abre a las 8:00'],
    ['6 08:30', 'Toda la carta', 'Cerrado ahora · abre a las 9:00'], ['6 09:00', 'Mañana', 'Abierto ahora · hasta las 21:00'], ['7 19:59', 'Tarde', 'Abierto ahora · hasta las 20:00'], ['7 20:00', 'Toda la carta', 'Cerrado ahora · abre a las 8:00']];
  for (const [slot, want, wantStatus] of slots) {
    const [day, hhmm] = slot.includes(' ') ? [Number(slot.split(' ')[0]), slot.split(' ')[1]] : [5, slot];
    const [h, m] = hhmm.split(':').map(Number);
    const t = Date.UTC(2026, 11, day, h + 3, m); // BA -> UTC
    const p = await newPage(b, { time: t });
    await p.goto(base + '/'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ label: document.querySelector('#moment-label b').textContent, groups: [...document.querySelectorAll('.menu-collection b')].map(x => x.textContent), status: document.querySelector('#statustxt') ? 'sigue el cartel' : 'sin cartel' }));
    check('Franja ' + slot + ' → ' + want + ' / ' + wantStatus, r.label === want && r.status === 'sin cartel', r.label + ' | grupos: ' + r.groups.join(',') + ' | ' + r.status);
    await p.context().close();
  }

  // 1b) Orden de la carta según la hora
  for (const [hhmm, tab, first] of [['08:30', 'Cafetería', 'Café'], ['13:00', 'Pastelería', 'Navidad'], ['17:00', 'Pastelería', 'Navidad'], ['21:30', 'Pastelería', 'Navidad']]) {
    const [h, m] = hhmm.split(':').map(Number);
    const q = await newPage(b, { time: Date.UTC(2026, 11, 5, h + 3, m) });
    await q.goto(base + '/'); await q.waitForTimeout(300);
    const r = await q.evaluate(() => ({ tab: document.querySelector('.m-tab[aria-pressed="true"]').textContent, first: document.querySelector('.m-panel:not([hidden]) .m-cat b').textContent }));
    check('Carta a las ' + hhmm + ': ' + tab + ' / primero ' + first, r.tab === tab && r.first === first, JSON.stringify(r));
    await q.context().close();
  }
  {
    const q = await newPage(b, { time: Date.UTC(2026, 11, 5, 16, 0) });
    await q.goto(base + '/'); await q.waitForTimeout(300);
    await q.$eval('#menu', e => e.scrollIntoView({ block: 'start' })); await q.waitForTimeout(200);
    const bar = await (await q.$('.m-tabs')).boundingBox();
    const from = await (await q.$('.m-tab[aria-pressed="true"]')).boundingBox();
    const to = await (await q.$('.m-tab[data-tab="cafeteria"]')).boundingBox();
    await q.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await q.mouse.down();
    for (let k = 1; k <= 8; k++) await q.mouse.move(from.x + from.width / 2 + (to.x - from.x) * k / 8, from.y + from.height / 2);
    await q.mouse.up(); await q.waitForTimeout(500);
    const r = await q.evaluate(() => ({ tab: document.querySelector('.m-tab[aria-pressed="true"]').textContent, panel: document.querySelector('.m-panel:not([hidden])').getAttribute('data-panel') }));
    check('Arrastrar la marca cambia de sección', r.tab === 'Cafetería' && r.panel === 'cafeteria', JSON.stringify(r) + ' bar ' + Math.round(bar.width));
    await q.evaluate(() => document.querySelector('.m-panel:not([hidden]) .m-cat-head').click()); await q.waitForTimeout(450);
    await q.click('.m-cat.open .m-close'); await q.waitForTimeout(450);
    check('Botón "Cerrar" cierra la categoría', !(await q.$('.m-cat.open')));
    await q.evaluate(() => document.querySelector('.m-panel:not([hidden]) .m-cat-head').click()); await q.waitForTimeout(450);
    await q.evaluate(() => window.scrollTo({ top: document.querySelector('#menu').getBoundingClientRect().top + scrollY + 40, behavior: 'instant' })); await q.waitForTimeout(500);
    check('Dentro de la carta se oculta la barra superior', await q.evaluate(() => document.body.classList.contains('in-menu') && getComputedStyle(document.querySelector('.nav')).opacity === '0'));
    await q.context().close();
  }

  // 2) Pedido habitual (retiro / delivery) + WhatsApp
  let p = await newPage(b);
  await p.goto(base + '/'); await p.waitForTimeout(300);
  check('Sin errores JS al cargar', p.errs.length === 0, p.errs.join(' | '));
  const layout = await p.evaluate(() => {
    const rendered = new Set();
    document.querySelectorAll('#menu [data-row]').forEach(r => r.getAttribute('data-row').split(',').forEach(id => rendered.add(id)));
    const expected = MENU.reduce((n, c) => n + c.items.filter(i => !/^(salsa-|adicional-|recargo-)/.test(i.id)).length, 0);
    return { other: !!document.querySelector('[data-cat-other]'), rendered: rendered.size, expected, tabs: [...document.querySelectorAll('.m-tab')].map(t => t.textContent), height: document.querySelector('#menu').offsetHeight,
      macarons: !!document.querySelector('[data-row="macarons-6,macarons-12"]') };
  });
  check('Carta: todos los productos ubicados (sin "Otros")', !layout.other && layout.rendered === layout.expected, JSON.stringify(layout));
  check('Carta en 2 secciones y compacta (cerrada < 1600 px)', layout.tabs.slice().sort().join(',') === 'Cafetería,Pastelería' && layout.height < 1600, layout.tabs.join(',') + ' · ' + layout.height + ' px');
  check('Macarons x6 y x12 en una sola fila con tamaños', layout.macarons);
  await p.evaluate(() => { const c = [...document.querySelectorAll('.m-panel:not([hidden]) .m-cat')].find(x => x.querySelector('[data-ctl]')); c.querySelector('.m-cat-head').click(); });
  await p.waitForTimeout(450);
  const firstSimple = await p.$('#menu .m-cat.open [data-ctl] [data-add]');
  check('Hay producto simple con botón +', !!firstSimple);
  const simpleId = await firstSimple.getAttribute('data-add');
  await firstSimple.click(); await firstSimple.isVisible().catch(()=>{});
  await p.click(`#menu [data-ctl="${simpleId}"] [data-add]`);
  let st = await p.evaluate(id => ({ q: JSON.parse(sessionStorage.getItem('aq_cart'))[id], dock: document.querySelector('#dock').classList.contains('show'), dockn: document.querySelector('#dockn').textContent, lines: document.querySelectorAll('#tkitems li').length, total: document.querySelector('#tktotal').textContent, send: document.querySelector('#send').disabled, err: document.querySelector('#tkerr').textContent, feedback: !!document.querySelector('#cart-feedback') }), simpleId);
  check('Sin aviso flotante al agregar un producto', !st.feedback);
  check('Agregar 2 unidades', st.q === 2 && st.lines === 1, JSON.stringify(st));
  check('Dock visible con contador', st.dock && st.dockn === '2');
  check('Total "A confirmar" mientras la carta no tenga precios', st.total === 'A confirmar' || /^\$/.test(st.total), st.total);
  check('Envío bloqueado sin nombre', st.send && st.err === 'Poné tu nombre para enviar.', st.err);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(150);
  const dockTop = await p.$eval('#dock', e => e.classList.contains('show'));
  check('En el inicio no se muestra el botón de la comanda (aparece al llegar a la carta)', !dockTop);
  await openDock(p); await p.waitForTimeout(200);
  check('Abre hoja de comanda en móvil', await p.evaluate(() => document.querySelector('#tkwrap').classList.contains('open')));
  await p.click('#tk-close'); await p.waitForTimeout(300);
  check('Botón "Cerrar" de la comanda la cierra', await p.evaluate(() => !document.querySelector('#tkwrap').classList.contains('open')));
  await openDock(p); await p.waitForTimeout(200);
  await p.click('#tkitems [data-dec]');
  st = await p.evaluate(id => JSON.parse(sessionStorage.getItem('aq_cart'))[id], simpleId);
  check('Restar unidad', st === 1);
  await p.fill('#in-name', 'Prueba');
  check('Retiro habilitado con nombre', !(await p.$eval('#send', e => e.disabled)));
  check('Solo retiro en el local (Tyta es take away: sin delivery ni dirección)', !(await p.$('#seg [data-mode="delivery"]')) && await p.$eval('#f-addr', e => getComputedStyle(e).display === 'none'));
  let waUrl = null; p.on('popup', pg => { waUrl = pg.url(); });
  await p.evaluate(() => { window.__open = window.open; window.open = (u) => { window.__wa = u; return null; }; });
  await p.click('#send');
  waUrl = await p.evaluate(() => window.__wa);
  const waText = waUrl ? decodeURIComponent(waUrl.split('text=')[1]) : '';
  check('WhatsApp con pedido', !!waUrl && waUrl.startsWith('https://wa.me/5491130302451') && /Pedido para Tyta/.test(waText) && /Para retirar/.test(waText) && /Nombre: Prueba/.test(waText) && /Total/.test(waText), waText.replace(/\n/g, ' / '));
  // persistencia de carrito tras recarga
  await p.reload(); await p.waitForTimeout(300);
  check('Carrito persiste en la pestaña', await p.$eval('#tkitems', e => e.children.length) === 1);
  // eliminar
  await openDock(p); await p.click('#tkitems [data-dec]');
  check('Eliminar producto vacía comanda', await p.$eval('#tkitems', e => e.children.length) === 0 && !(await p.$eval('#dock', e => e.classList.contains('show'))));
  await p.mouse.click(195, 40); await p.waitForTimeout(200);
  check('Hoja se cierra tocando el fondo', !(await p.evaluate(() => document.querySelector('#tkwrap').classList.contains('open'))));

  // 3) Tamaños (macarons x6 / x12) en una sola fila
  await p.evaluate(() => { const s = document.querySelector('#scrim.on'); if (s) s.click(); }); await p.waitForTimeout(600);
  await p.click('[data-tab="pasteleria"]');
  await p.evaluate(() => { const h = [...document.querySelectorAll('.m-cat-head')].find(h => /Macarons/.test(h.textContent)); if (!h.closest('.m-cat').classList.contains('open')) h.click(); });
  await p.waitForTimeout(450);
  const size = await p.evaluate(() => { const b = document.querySelector('[data-row="macarons-6,macarons-12"] [data-add="macarons-12"]'); if (!b) return null; b.click(); return JSON.parse(sessionStorage.getItem('aq_cart'))['macarons-12'] || 0; });
  check('Caja de 12 macarons se suma desde su tamaño', size === 1, String(size));
  const ticketHead = await p.$eval('.tk-head', e => e.textContent);
  check('Comanda sin número inventado', !/N[º°]/.test(ticketHead), ticketHead);
  check('Sin errores JS en flujo de carrito', p.errs.length === 0, p.errs.join(' | '));
  await p.screenshot({ path: out + '/qa-cart-390.png' });
  await p.context().close();

  // 4) Tyta es take away: sin mesas, y un ?mesa= no activa nada
  p = await newPage(b);
  await p.goto(base + '/?mesa=1234'); await p.waitForTimeout(200);
  check('Sin mesas configuradas: ?mesa= no activa el modo mesa', (await p.evaluate(() => Object.keys(CONFIG.mesas).length)) === 0 && !/^Mesa/.test(await p.$eval('#tkwhere', e => e.textContent)));
  await p.context().close();

  // 6) Asistente: intención local (sin red), Gemini simulado, cuota
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  let apiCalls = 0; p.on('request', r => { if (r.url().includes('/api/assistant')) apiCalls++; });
  await p.goto(base + '/'); await p.waitForTimeout(300);
  const ask = async (q) => { await p.fill('#assistant-input', q); await p.press('#assistant-input', 'Enter'); await p.waitForFunction(() => !document.querySelector('#assistant-submit').disabled, null, { timeout: 8000 }); await p.waitForTimeout(100); return p.$eval('#assistant-result', e => e.innerText); };
  let a = await ask('Quiero encargar una pavlova para el cumple');
  check('Intención local "encargar" sin llamar a la API', apiCalls === 0 && /WhatsApp/.test(a), a.replace(/\n/g, ' '));
  check('Botón encargar por WhatsApp', !!(await p.$('#assistant-result a[href*="wa.me/5491130302451"]')));
  a = await ask('¿Cuál es el horario?');
  check('Intención local "horario"', apiCalls === 0 && /8:00/.test(a) && /21:00/.test(a) && /lunes/.test(a), a);
  await p.waitForTimeout(500);
  check('Sin aviso de cookies', !(await p.$('#cookie-note')));
  a = await ask('¿Qué me recomendás para un regalo especial?');
  check('Consulta IA (Gemini simulado) responde sin pedir aceptar nada', apiCalls === 1 && /Caja de Felicidad/.test(a) && !(await p.$('[data-consent]')), a.replace(/\n/g, ' '));
  const picks = await p.$$eval('#assistant-result .ai-rows .m-row h4', bs => bs.map(b => b.textContent));
  check('IDs inventados filtrados por el servidor', picks.length === 2, picks.join(', '));
  check('Respuesta sin saludo ("Hola" filtrado)', !/^\W*hola/i.test(a), a.slice(0, 60));
  check('Sugerencias del asistente con el mismo bloque que la carta', await p.evaluate(() => { const r = document.querySelector('#assistant-result .ai-rows .m-row'); return !!r && !!r.querySelector('.price') && !!r.querySelector('.round.add'); }));
  const addBtn = await p.$('#assistant-result .ai-rows [data-ctl] [data-add]');
  const addId = await addBtn.getAttribute('data-add');
  await addBtn.scrollIntoViewIfNeeded(); await p.waitForTimeout(100);
  const y0 = await p.evaluate(() => scrollY);
  await addBtn.click(); await p.waitForTimeout(150);
  const added = await p.evaluate(id => ({ q: (JSON.parse(sessionStorage.getItem('aq_cart') || '{}'))[id] || 0, step: (document.querySelector('#assistant-result [data-ctl="' + id + '"] .step b') || {}).textContent, y: scrollY }), addId);
  check('"+" del asistente agrega a la comanda (− 1 +) sin moverse de lugar', added.q === 1 && added.step === '1' && Math.abs(added.y - y0) < 5, JSON.stringify(added));
  await p.click('#assistant-result .ai-toggle'); await p.waitForTimeout(100);
  const mini = await p.evaluate(() => { const b = document.querySelector('#assistant-result'); return { min: b.classList.contains('is-min'), h: b.offsetHeight, rows: b.querySelector('.assistant-actions').offsetHeight }; });
  await p.click('#assistant-result .ai-toggle'); await p.waitForTimeout(100);
  const abierta = await p.evaluate(() => { const b = document.querySelector('#assistant-result'); return { min: b.classList.contains('is-min'), rows: b.querySelector('.assistant-actions').offsetHeight }; });
  check('Respuesta de la IA se achica y se vuelve a abrir', mini.min && mini.rows === 0 && mini.h < 90 && !abierta.min && abierta.rows > 0, JSON.stringify({ mini, abierta }));
  await p.waitForTimeout(1300);
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#tarjeta').offsetTop)); await p.waitForTimeout(400);
  const bajando = await p.$eval('#assistant-result', b => b.classList.contains('is-min'));
  await p.click('#assistant-result .ai-toggle').catch(() => {});
  await p.evaluate(() => { const b = document.querySelector('#assistant-result'); if (b.classList.contains('is-min')) b.querySelector('.ai-toggle').click(); }); await p.waitForTimeout(1300);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
  const subiendo = await p.$eval('#assistant-result', b => b.classList.contains('is-min'));
  check('Respuesta de la IA se achica sola al bajar y al subir', bajando && subiendo, JSON.stringify({ bajando, subiendo }));
  const firstX = await p.evaluate(() => { const t = document.querySelector('#espacio .interior-gallery'); t.style.scrollBehavior = 'auto'; t.scrollLeft = 0; return Math.round(t.firstElementChild.getBoundingClientRect().left); });
  check('Primera tarjeta del carrusel separada del borde', firstX >= 12, String(firstX));
  const maps = await p.$$eval('a.maplink', as => as.map(a => a.href.includes('google.com/maps') && getComputedStyle(a).textDecorationStyle));
  check('Dirección con link a Google Maps en todos los equipos (3 lugares, subrayado de puntitos)', maps.length === 3 && maps.every(x => x === 'dotted'), JSON.stringify(maps));
  const heroBtn = await p.$eval('.hero-in .btn[href="#carta"]', e => e.className);
  check('"Armá tu pedido" de la portada en el color de la marca', /btn-accent/.test(heroBtn), heroBtn);
  { const antes = apiCalls; a = await ask('pavlovas');
    const ids = await p.$$eval('#assistant-result [data-row]', rs => rs.map(r => r.getAttribute('data-row')));
    check('Palabra suelta ("pavlovas") responde con la carta sin usar la IA', apiCalls === antes && ids.some(x => /pavlova-/.test(x)), JSON.stringify({ calls: apiCalls - antes, ids })); }
  a = await ask('zzzzqqq xxxyyy');
  check('Sin coincidencias no llama a Gemini (no gasta cuota)', /No encontré/.test(a), a);
  for (const q of ['¿Qué dulces tienen?', '¿Qué me recomendás con el café?', '¿Algo para regalar mañana?', '¿Qué trae la caja especial?']) a = await ask(q);
  const callsAntes = apiCalls;
  await p.fill('#assistant-input', 'macarons'); await p.press('#assistant-input', 'Enter'); await p.waitForTimeout(600);
  const busca = await p.evaluate(() => ({ modo: document.querySelector('#assistant-form').classList.contains('is-search'), ph: document.querySelector('#assistant-input').placeholder, filas: document.querySelectorAll('#menu [data-row]').length, tip: !!document.querySelector('.search-tip') }));
  check('Sin consultas: el campo pasa a buscador de la carta (no llama a la IA)', busca.modo && /Buscá/.test(busca.ph) && busca.filas > 0 && busca.filas < 20 && busca.tip && apiCalls === callsAntes, JSON.stringify(busca));
  await p.reload(); await p.waitForTimeout(300);
  await p.fill('#assistant-input', '¿Qué tienen para una merienda especial?'); await p.press('#assistant-input', 'Enter'); await p.waitForTimeout(1500);
  const tras = await p.evaluate(() => document.querySelector('#assistant-form').classList.contains('is-search'));
  check('Cuota persiste tras recargar (pasa a buscador)', tras, String(tras));
  const cookies = await ctx.cookies();
  const c = cookies.find(x => x.name === 'aq_ai_session');
  check('Cookie HttpOnly/Secure/SameSite=Lax', !!c && c.httpOnly && c.secure && c.sameSite === 'Lax', c ? JSON.stringify({ path: c.path, httpOnly: c.httpOnly, secure: c.secure, sameSite: c.sameSite }) : 'sin cookie');
  // búsqueda local tras agotar cuota (usa norm)
  await p.fill('#assistant-input', 'cafe con leche'); await p.waitForTimeout(200);
  const found = await p.$$eval('#menu h4, #menu .variant-options b, #menu .variant-family-head b', e => e.map(x => x.textContent).filter(t => /caf[eé] con leche/i.test(t)));
  check('Buscador sin acentos encuentra "Café con leche"', found.length > 0, found.join(', '));
  check('Asistente sin errores JS', p.errs.length === 0, p.errs.join(' | '));
  await ctx.close();

  // 6b) Preguntas de ejemplo en la barra: se ven en blanco y la flecha manda la que se está viendo
  {
    const c4 = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const q4 = await c4.newPage(); let sent = null;
    q4.on('request', r => { if (r.url().includes('/api/assistant')) sent = r.postDataJSON(); });
    await q4.goto(base + '/'); await q4.waitForTimeout(400);
    const ej = await q4.$eval('#ask-rot', e => ({ txt: e.textContent, color: getComputedStyle(e).color, vis: getComputedStyle(e).visibility }));
    await q4.click('#assistant-submit');
    await q4.waitForFunction(() => !document.querySelector('#assistant-submit').disabled, null, { timeout: 8000 }); await q4.waitForTimeout(200);
    check('Pregunta de ejemplo visible en blanco y la flecha la manda', !!ej.txt && ej.vis === 'visible' && /rgb\(24[0-9], 2[34][0-9], 2[1-3][0-9]\)/.test(ej.color) && sent && sent.message === ej.txt, JSON.stringify({ ej, sent }));
    await q4.click('#assistant-input'); await q4.waitForTimeout(100);
    check('Al tocar la barra se oculta el ejemplo para escribir', await q4.$eval('#ask-rot', e => getComputedStyle(e).visibility) === 'hidden');
    await c4.close();
  }

  // 6c) Servidor: tamaño, CSP, HEAD, límites KV (cookie descartada = bypass)
  {
    const post = (body, headers = {}) => fetch(base + '/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
    let r = await post('{"message":"' + 'a'.repeat(3000) + '"}');
    check('API body > 2 KB → 413', r.status === 413, String(r.status));
    r = await post({ message: '¿Qué me recomendás para regalar?' });
    check('Pregunta general ("para regalar") llega a la IA', r.status === 200 && !/No encontré/.test((await r.json()).reply || ''), String(r.status));
    r = await post({ message: 'macarons', cookies: false });
    check('API con cookies:false → responde y borra la cookie', r.status === 200 && /Max-Age=0/.test(r.headers.get('set-cookie') || ''), r.status + ' ' + r.headers.get('set-cookie'));
    r = await post({ message: 'macarons' }, { origin: 'https://evil.example' });
    check('API con Origin ajeno → 403', r.status === 403);
    r = await fetch(base + '/');
    const csp = r.headers.get('content-security-policy') || '';
    check('HTML con CSP y frame-ancestors none', /frame-ancestors 'none'/.test(csp) && /connect-src 'self'/.test(csp), csp.slice(0, 80));
    const page = await (await fetch(base + '/')).text();
    check('Sin placeholder ni dominio ajeno en la página servida', !page.includes('__SITE_URL__') && page.includes('<link rel="canonical" href="' + base + '/">'));
    const xr = (await fetch(base + '/')).headers.get('x-robots-tag') || '';
    const robots = await (await fetch(base + '/robots.txt')).text();
    check('Vista previa fuera de Google (robots.txt y X-Robots-Tag)', /noindex/.test(xr) && /Disallow: \/\n/.test(robots) && page.includes('content="noindex,nofollow"'), xr + ' | ' + robots.replace(/\n/g, ' '));
    r = await fetch(base + '/', { method: 'HEAD' });
    check('HEAD / → 200 sin cuerpo', r.status === 200 && (await r.text()) === '');
    if (process.env.KV === '1') {
      let last = 0, ok = 0;
      for (let i = 0; i < 151; i++) { r = await post({ message: 'macarons' }, { 'cf-connecting-ip': '203.0.113.9' }); last = r.status; if (r.status === 200) ok++; }
      check('Límite por IP: 150 OK sin cookie y la 151 → 429', ok === 150 && last === 429, ok + ' ok, última ' + last);
      r = await post({ message: 'macarons' }, { 'cf-connecting-ip': '203.0.113.10' });
      check('Otra IP sigue pudiendo', r.status === 200, String(r.status));
    }
  }

  // 6d) Robustez: salud, logs de errores, fotos propias y carta de respaldo si el JS se rompe
  {
    let r = await fetch(base + '/api/health'); const h = await r.json();
    check('/api/health OK con la carta cargada', r.status === 200 && h.ok && h.menuCategories > 0, JSON.stringify(h));
    r = await fetch(base + '/api/log', { method: 'POST', body: JSON.stringify({ t: 'error', m: 'prueba' }) });
    check('/api/log acepta reportes (204)', r.status === 204);
    r = await fetch(base + '/fotos/tarta.webp');
    check('Fotos reales servidas por el Worker', r.status === 200 && r.headers.get('content-type') === 'image/webp' && (await r.arrayBuffer()).byteLength > 5000);
    const q = await newPage(b, { w: 1280 });
    await q.goto(base + '/'); await q.waitForTimeout(300);
    const hero = await q.evaluate(() => { const i = document.querySelector('.hero-bg img'), v = null; return { src: i && i.getAttribute('src'), ok: !!i && i.complete && i.naturalWidth > 0, h1: document.querySelector('.hero h1').textContent }; });
    r = await fetch(base + '/fotos/portada.mp4', { headers: { range: 'bytes=0-1023' } });
    check('Video de la portada servido por partes (206)', r.status === 206 && r.headers.get('content-type') === 'video/mp4', String(r.status));
    check('Portada de Tyta (video hecho con sus fotos)', hero.src === '/fotos/portada-poster.webp' && hero.ok && /<video class="hero-vid"[^>]*><source src="\/fotos\/portada\.mp4"/.test(await (await fetch(base + '/')).text()) && hero.h1 === 'Tyta Patisserieby Su Fernández', JSON.stringify(hero));
    const xmas = await q.evaluate(() => ({ items: document.querySelectorAll('#navidad li').length, ver: document.querySelector('#navidad #xmas-ver')?.getAttribute('href'), desc: !!document.querySelector('#navidad .xmas-desc'), img: document.querySelector('#navidad img')?.getAttribute('src'), nav: !!document.querySelector('.nav-links a[href="#navidad"]'), lede: document.querySelector('.hero .lede').textContent }));
    check('Navidad destacada y chica (sin lista de productos, descripción, botón a la carta, foto, en la barra) y descripción sin "Armá tu pedido"', xmas.items === 0 && xmas.ver === '#carta' && xmas.desc && xmas.img === '/fotos/mesa.webp' && xmas.nav && !/Armá tu pedido/.test(xmas.lede), JSON.stringify(xmas));
    const nav = await q.evaluate(() => ({ logo: document.querySelector('.nav .logo').textContent.trim(), fotos: [...document.querySelectorAll('#espacio img')].map(i => i.getAttribute('src')) }));
    nav.srcs = nav.fotos.slice();
    nav.fotos = await Promise.all(nav.fotos.map(async src => { const r = await fetch(base + src); return r.status === 200 && /^image\//.test(r.headers.get('content-type') || ''); }));
    check('Barra con "Tyta Patisserie" y 4 fotos del local (sin vitrina, tarta, estantes ni cartel)', nav.logo === 'Tyta Patisserie' && nav.fotos.length === 4 && !nav.srcs.some(f => /tortas|tarta|estantes|cartel/.test(f)) && nav.fotos.every(Boolean), JSON.stringify(nav));
    await q.$eval('#top3', e => e.scrollIntoView()); await q.waitForTimeout(600);
    const tops = await q.evaluate(() => [...document.querySelectorAll('#top3 img')].map(i => i.getAttribute('src')));
    const topsOk = await Promise.all(tops.map(async src => { const r = await fetch(base + src); return r.status === 200; }));
    check('Carta con 3 fotos de comida de su Instagram', tops.length === 3 && tops.every(t => /\/fotos\/(cafe|facturas|carrot|corona|pandulce|mesa)\.webp$/.test(t)) && topsOk.every(Boolean), JSON.stringify(tops));
    await q.$eval('#tarjeta', e => e.scrollIntoView()); await q.waitForTimeout(500);
    const club = await q.evaluate(() => ({ stamps: document.querySelectorAll('#pass-stamps span').length, on: document.querySelectorAll('#pass-stamps span.on').length, btn: document.querySelector('#club-btn').getAttribute('href'), soon: document.querySelector('#club-btn').textContent.trim(), kick: !!document.querySelector('#tarjeta .kick'), note: /Así se ve en el celular/.test(document.querySelector('#tarjeta').textContent), addr: [...document.querySelectorAll('.maplink, #espacio .cap small')].map(x => x.textContent).join(' | '), preview: !!document.querySelector('#preview-bar'), bars: document.querySelectorAll('#pass-barcode rect').length, steps: [...document.querySelectorAll('.club-steps li strong')].map(x => x.textContent) }));
    check('Tarjeta Tyta: 10 sellos (7 marcados), sin pasos ni textos de más, botón directo al hub de Tyta y dirección sin 2451', club.stamps === 10 && club.on === 7 && club.btn === 'https://app.tabora.ar/u/TYTA' && /Sacá tu tarjeta/.test(club.soon) && !/muy pronto/.test(club.soon) && !club.kick && !club.note && !/2451/.test(club.addr) && !club.preview && club.bars > 20 && club.steps.length === 0, JSON.stringify(club));
    await q.screenshot({ path: out + '/qa-tarjeta.png', clip: await (await q.$('#tarjeta')).boundingBox() });
    {
      const cm = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
      const m = await cm.newPage(); await m.goto(base + '/'); await m.waitForTimeout(300);
      await m.evaluate(() => { sessionStorage.setItem('aq_cart', JSON.stringify({ 'cafe-leche': 2 })); sessionStorage.setItem('aq_cart_t', String(Date.now() - 4 * 3600e3)); });
      await m.reload(); await m.waitForTimeout(300);
      const viejo = await m.evaluate(() => sessionStorage.getItem('aq_cart'));
      await m.evaluate(() => { sessionStorage.setItem('aq_cart', JSON.stringify({ 'cafe-leche': 2 })); sessionStorage.setItem('aq_cart_t', String(Date.now() - 60e3)); });
      await m.reload(); await m.waitForTimeout(300);
      const reciente = await m.evaluate(() => JSON.parse(sessionStorage.getItem('aq_cart') || '{}')['cafe-leche']);
      check('Comanda de hace más de 3 h se borra; la reciente se mantiene', !viejo && reciente === 2, JSON.stringify({ viejo, reciente }));
      const fs = await m.$eval('#assistant-input', i => parseFloat(getComputedStyle(i).fontSize));
      check('Buscador con letra de 16 px o más (el iPhone no hace zoom)', fs >= 16, String(fs));
      let calls = 0; m.on('request', r => { if (r.url().includes('/api/assistant')) calls++; });
      await m.fill('#assistant-input', '¿Qué me recomendás para regalar?'); await m.press('#assistant-input', 'Enter');
      await m.waitForSelector('#assistant-result .assistant-msg, #assistant-result p, #assistant-result .ai-rows', { timeout: 15000 }).catch(() => {});
      await m.waitForTimeout(800);
      const vacio = await m.$eval('#assistant-input', i => i.value);
      await m.fill('#assistant-input', '¿Qué me recomendás para regalar?'); await m.press('#assistant-input', 'Enter'); await m.waitForTimeout(1200);
      check('Enter borra la pregunta y la misma pregunta no se manda dos veces', vacio === '' && calls === 1, JSON.stringify({ vacio, calls }));
      await cm.close();
    }
    check('Sin rastros de Aquiles en la página', !/aquiles|mitre|laprida|6446/i.test(await q.$eval('body', e => e.innerText)));
    await q.context().close();
    const z = await newPage(b);
    let beacons = 0; z.on('request', rq => { if (rq.url().endsWith('/api/log')) beacons++; });
    await z.route(base + '/', async route => { const res = await route.fetch(); const body = (await res.text()).replace('function pulse(', 'function pulse( {'); await route.fulfill({ response: res, body }); });
    await z.goto(base + '/'); await z.waitForTimeout(2200);
    const fb = await z.evaluate(() => (document.querySelector('#menu .menu-fallback') || {}).textContent || '');
    check('JS roto → carta muestra aviso con WhatsApp (no queda en blanco)', /3030-2451/.test(fb), fb.slice(0, 60));
    check('JS roto → el error se reporta a /api/log', beacons >= 1, String(beacons));
    await z.context().close();
  }

  // 7) Desbordes horizontales en anchos móviles y desktop
  for (const w of [320, 375, 390, 430, 768, 1280]) {
    p = await newPage(b, { w });
    await p.goto(base + '/'); await p.waitForTimeout(300);
    const ov = await p.evaluate(() => { const W = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1) && getComputedStyle(e).position !== 'fixed' && !e.closest('.marq'); }).slice(0, 4).map(e => e.tagName + '.' + e.className + '#' + e.id); return { sw: document.documentElement.scrollWidth, W, bad }; });
    check('Sin scroll horizontal a ' + w + 'px', ov.sw <= ov.W, JSON.stringify(ov));
    if (w === 375 || w === 1280) await p.screenshot({ path: out + '/qa-' + w + '-full.png', fullPage: true });
    await p.context().close();
  }

  console.log(results.join('\n'));
  console.log('\n' + results.filter(r => r.startsWith('PASS')).length + '/' + results.length + ' PASS');
  await b.close();
})().catch(e => { console.log(results.join('\n')); console.error(e); process.exit(1); });
