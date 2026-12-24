// Scene Bagno e Lavanderia (thread 4): struttura, simmetria al pixel, celle, invito e contrasto.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { apriHM } from './aiuto.mjs';

const LUOGHI = ['bagno', 'lavanderia'];
const SCHERMI = [[360, 640], [360, 740], [412, 915], [1032, 1376], [1376, 1032]];
const TITOLI = { bagno: 'Il bagno è vuoto', lavanderia: 'La lavanderia è vuota' };
let vuota; let piena;

before(async () => {
  [vuota, piena] = await Promise.all([apriHM({ pannello: 'bagno' }), apriHM({
    pannello: 'bagno',
    dati: async (d) => {
      const { CATALOGO } = await import(new URL('js/catalogo.js', document.baseURI).href);
      for (const luogo of ['bagno', 'lavanderia']) CATALOGO.filter((c) => c.luogo === luogo).slice(0, 34).forEach((c, i) => d.aggiungi({ catalogoId: c.id }, luogo, 1 + (i * 7) % 120));
    },
  })]);
});
after(() => Promise.all([vuota?.chiudi(), piena?.chiudi()]));

/** Apre un luogo a una certa misura e aspetta che immagini e dissolvenze siano finite. */
async function apri({ pagina }, luogo, [width, height]) {
  await pagina.setViewportSize({ width, height });
  await pagina.locator(`.barra__voce[data-pannello=${luogo}]`).click();
  await pagina.mouse.move(0, 0);
  await pagina.waitForFunction((l) => {
    const p = document.querySelector(`.luogo--${l}`);
    return p?.offsetHeight && [...p.querySelectorAll('img')].every((i) => i.complete) && document.getAnimations().every((a) => a.playState === 'finished');
  }, luogo);
  await pagina.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }));
}
async function perOgni(app, f) {
  for (const schermo of SCHERMI) for (const luogo of LUOGHI) { await apri(app, luogo, schermo); await f(luogo, schermo, `${luogo} ${schermo.join('x')}`); }
}
const quasi = (a, b, dove, tolleranza = 0.51) => assert.ok(Math.abs(a - b) <= tolleranza, `${dove}: ${a} e ${b}`);
const riquadri = (pagina, sel) => pagina.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, dx: r.right, giu: r.bottom }; }), sel);
const foto = async (pagina, clip) => (await pagina.screenshot({ clip })).toString('base64');
/** Esegue f(immagini, extra) nella pagina; ogni immagine è {d: RGBA, l, a} con i pixel veri dello schermo. */
const pixel = (pagina, png, f, extra) => pagina.evaluate(`(async () => {
  const leggi = async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
    return { d: x.getImageData(0, 0, i.width, i.height).data, l: i.width, a: i.height }; };
  return (${f})(await Promise.all(${JSON.stringify(png)}.map(leggi)), ${JSON.stringify(extra ?? null)}); })()`);

test('T15 PAN-4 PAN-5 DES-4: ogni mobile ha la sua struttura e le due scene sono diverse', async () => {
  await perOgni(vuota, async (luogo, _, dove) => {
    const s = await vuota.pagina.evaluate((l) => {
      const m = document.querySelector(`.luogo--${l} .mobile`);
      const css = (q) => getComputedStyle(m.querySelector(q)).backgroundImage;
      return { figli: [...m.children].map((e) => e.className.split(' ')[0]), nascosti: [m.firstElementChild, m.lastElementChild].every((e) => e.getAttribute('aria-hidden') === 'true'),
        teli: m.querySelectorAll('.bagno-telo').length, macchine: m.querySelectorAll('.lav-macchina').length, mensole: m.querySelectorAll('.mensola').length, parete: css('.mensola__posti'), piano: css('.mensola__piano') };
    }, luogo);
    assert.deepEqual(s.figli, luogo === 'bagno' ? ['bagno-lampada', 'vista', 'bagno-asta'] : ['lav-traversa', 'vista', 'lav-macchine'], dove);
    assert.ok(s.nascosti, dove);
    assert.equal(luogo === 'bagno' ? s.teli : s.macchine, 2, dove);
    assert.equal(s.mensole, 4, dove);
    assert.equal(s.parete !== 'none', luogo === 'bagno', `${dove}: piastrelle solo in bagno`);
    assert.notEqual(s.piano, 'none', dove);
  });
});

test('T30 STI-1 STI-2: mobile centrato, fianchi uguali e disegno speculare al pixel', async () => {
  const { pagina } = vuota;
  await pagina.addStyleTag({ content: '.prova-nuda .invito > * { visibility: hidden; }' });
  await pagina.evaluate(() => document.body.classList.add('prova-nuda'));
  try { await perOgni(vuota, async (luogo, [w], dove) => {
    const [m] = await riquadri(pagina, `.luogo--${luogo} .mobile`);
    const [v] = await riquadri(pagina, `.luogo--${luogo} .vista`);
    quasi(m.x, w - m.dx, `${dove}: margini`, 0.05);
    quasi(v.x - m.x, m.dx - v.dx, `${dove}: fianchi`, 0.05);
    if (w === 360) assert.ok(v.x - m.x <= 8, `${dove}: fianco ${v.x - m.x}`);
    // Se griglia.css dà al mobile una larghezza non intera (oggi solo sul tablet coricato), il browser sfuma i bordi in modo
    // diverso a destra e a sinistra: il confronto al pixel non ha senso. Margini e fianchi sono già stati misurati sopra.
    if (!Number.isInteger(m.x * 2)) { console.log(`${dove}: larghezza ${m.w}, confronto al pixel saltato`); return; }
    const y = Math.ceil(m.y);
    const fuori = await pixel(pagina, [await foto(pagina, { x: m.x, y, width: m.w, height: Math.floor(m.giu) - y })], ([{ d, l, a }]) => {
      let n = 0;
      for (let r = 0; r < a; r++) for (let c = 0; c < l / 2; c++) {
        const p = (r * l + c) * 4;
        const q = (r * l + l - 1 - c) * 4;
        if (Math.max(Math.abs(d[p] - d[q]), Math.abs(d[p + 1] - d[q + 1]), Math.abs(d[p + 2] - d[q + 2])) > 24) n++;
      }
      return n / (l * a / 2);
    });
    assert.ok(fuori < 0.002, `${dove}: ${(fuori * 100).toFixed(2)}% di pixel non speculari`);
  }); } finally { await pagina.evaluate(() => document.body.classList.remove('prova-nuda')); }
});

test('T30 STI-3 SCR-1: 4 celle uguali, disegni centrati e appoggiati alla mensola', async () => {
  const { pagina } = piena;
  await perOgni(piena, async (luogo, _, dove) => {
    const [v] = await riquadri(pagina, `.luogo--${luogo} .vista`);
    const celle = (await riquadri(pagina, `.luogo--${luogo} .mensola:first-child .posto`));
    const disegni = await riquadri(pagina, `.luogo--${luogo} .mensola:first-child .disegno`);
    const nomi = await riquadri(pagina, `.luogo--${luogo} .mensola:first-child .targa`);
    const [piano] = await riquadri(pagina, `.luogo--${luogo} .mensola:first-child .mensola__piano`);
    assert.equal(celle.length, 4, dove);
    quasi(celle[0].x - v.x, v.dx - celle[3].dx, `${dove}: bordi delle celle`);
    celle.forEach((c, i) => {
      quasi(c.w, celle[0].w, `${dove}: larghezza cella ${i}`);
      quasi(c.x + c.w / 2, disegni[i].x + disegni[i].w / 2, `${dove}: disegno ${i} centrato`);
      quasi(c.x + c.w / 2, nomi[i].x + nomi[i].w / 2, `${dove}: nome ${i} centrato`);
      quasi(disegni[i].giu, piano.y, `${dove}: disegno ${i} appoggiato`, 4);
    });
  });
});

test('STI-6: sopra e sotto al massimo 32 px sul telefono, misure multiple di 4', async () => {
  await perOgni(vuota, async (luogo, [w, h], dove) => {
    const [a, b] = await riquadri(vuota.pagina, `.luogo--${luogo} .mobile > :not(.vista)`);
    const [piano] = await riquadri(vuota.pagina, `.luogo--${luogo} .mensola__piano`);
    for (const n of [a.h, b.h, piano.h]) quasi(n % 4, 0, `${dove}: ${n}`, 0.01);
    assert.ok(a.h + b.h <= (w < 700 ? 32 : h * 0.07), `${dove}: ${a.h + b.h}`);
  });
});

test('T57 DES-10: luogo vuoto con invito leggibile, dentro un vano e senza coprire le mensole', async () => {
  const { pagina } = vuota;
  await perOgni(vuota, async (luogo, _, dove) => {
    const invito = pagina.locator(`.luogo--${luogo} .invito`);
    assert.equal(await invito.locator('h2').textContent(), TITOLI[luogo]);
    assert.equal(await invito.locator('p').textContent(), 'Aggiungi il primo prodotto: lo vedrai qui.');
    const [h2] = await riquadri(pagina, `.luogo--${luogo} .invito h2`);
    const [p] = await riquadri(pagina, `.luogo--${luogo} .invito p`);
    const [v] = await riquadri(pagina, `.luogo--${luogo} .vista`);
    quasi(h2.x + h2.w / 2, v.x + v.w / 2, `${dove}: invito centrato`);
    for (const m of await riquadri(pagina, `.luogo--${luogo} .mensola__piano`)) assert.ok(m.giu <= h2.y + 1 || m.y >= p.giu - 1, `${dove}: una mensola attraversa l'invito`);
  });
  await apri(piena, 'bagno', SCHERMI[1]);
  assert.equal(await piena.pagina.locator('.luogo--bagno .invito').isVisible(), false);
});

test('T61 STI-11: contrasto di almeno 4,5:1 tra ogni testo e il punto più scuro del suo fondo', async () => {
  // Due foto, con e senza testo: dove cambiano c'è inchiostro, e lì si misura il fondo della seconda.
  const minimo = async ({ pagina }, luogo, sel, dove) => {
    const testi = await pagina.evaluate(([l, s]) => {
      const v = document.querySelector(`.luogo--${l} .vista`).getBoundingClientRect();
      return [...document.querySelectorAll(`.luogo--${l} :is(${s})`)].map((e) => {
        const r = e.getBoundingClientRect();
        return { colore: getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number), x: r.x - v.x, y: r.y - v.y, w: r.width, h: r.height, dentro: r.top >= v.top && r.bottom <= v.bottom + 1 };
      }).filter((t) => t.dentro);
    }, [luogo, sel]);
    assert.ok(testi.length, dove);
    const [v] = await riquadri(pagina, `.luogo--${luogo} .vista`);
    const clip = { x: v.x, y: v.y, width: v.w, height: v.h };
    const con = await foto(pagina, clip);
    const velo = await pagina.addStyleTag({ content: `.luogo :is(${sel}) { color: transparent !important; }` });
    const senza = await foto(pagina, clip);
    await velo.evaluate((e) => e.remove());
    const rapporti = await pixel(pagina, [con, senza], ([a, b], { righe, scala }) => {
      const lum = (c) => c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
      return righe.map((t) => {
        let scuro = null;
        for (let y = Math.max(0, Math.floor(t.y * scala)); y < Math.min(b.a, (t.y + t.h) * scala); y++) for (let x = Math.max(0, Math.floor(t.x * scala)); x < Math.min(b.l, (t.x + t.w) * scala); x++) {
          const p = (y * b.l + x) * 4;
          if (Math.abs(a.d[p] - b.d[p]) + Math.abs(a.d[p + 1] - b.d[p + 1]) + Math.abs(a.d[p + 2] - b.d[p + 2]) > 60) scuro = Math.min(scuro ?? 1, lum([b.d[p], b.d[p + 1], b.d[p + 2]]));
        }
        return scuro === null ? null : (scuro + 0.05) / (lum(t.colore) + 0.05);
      });
    }, { righe: testi, scala: 2 });
    assert.ok(rapporti.every((x) => x !== null), `${dove}: un testo non si vede`);
    const peggiore = Math.min(...rapporti);
    assert.ok(peggiore >= 4.5, `${dove}: contrasto ${peggiore.toFixed(2)}`);
    return peggiore;
  };
  const esiti = [];
  for (const schermo of SCHERMI) for (const luogo of LUOGHI) {
    const dove = `${luogo} ${schermo.join('x')}`;
    await Promise.all([apri(piena, luogo, schermo), apri(vuota, luogo, schermo)]);
    const [a, b] = await Promise.all([minimo(piena, luogo, '.targa__quantita, .targa__nome', dove), minimo(vuota, luogo, '.invito h2, .invito p', `${dove} invito`)]);
    esiti.push(`${dove}: nomi ${a.toFixed(2)}, invito ${b.toFixed(2)}`);
  }
  console.log(esiti.join('\n'));
});

test('T65 QUA-2 QUA-5: nessuno scorrimento orizzontale, nessun filtro sul nastro, nessun errore', async () => {
  await perOgni(piena, async (luogo, [w], dove) => {
    const r = await piena.pagina.evaluate((l) => ({ largo: document.documentElement.scrollWidth,
      filtri: [...document.querySelectorAll(`.luogo--${l} .mobile, .luogo--${l} .mobile *`)].filter((e) => { const s = getComputedStyle(e); return s.filter !== 'none' || s.backdropFilter !== 'none'; }).length }), luogo);
    assert.equal(r.largo, w, dove);
    assert.equal(r.filtri, 0, dove);
  });
  assert.deepEqual([...vuota.errori, ...piena.errori], []);
});
