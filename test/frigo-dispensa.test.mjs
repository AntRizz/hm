// Prove delle scene Frigorifero e Dispensa (thread 3): PAN-2, PAN-3, DES-4, DES-10, STI-1, STI-2, STI-3, STI-6, STI-11.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, describe, test } from 'node:test';
import { apriHM, pausa } from './aiuto.mjs';

const SCHERMI = [[360, 640], [360, 740], [412, 915], [1032, 1376], [1376, 1032]];
const LUOGHI = ['frigorifero', 'dispensa'];
const INVITI = { frigorifero: 'Il frigorifero è vuoto', dispensa: 'La dispensa è vuota' };
// 4 prodotti per zona nel frigorifero, 16 in dispensa: tutto visibile senza scorrere
const DATI = `async (d) => {
  const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js');
  const metti = (luogo, categoria, n) => CATALOGO.filter((c) => c.luogo === luogo && c.categoria === categoria).slice(0, n)
    .forEach((c, i) => d.aggiungi({ catalogoId: c.id }, luogo, i + 1));
  metti('frigorifero', 'Latticini e uova', 4); metti('frigorifero', 'Carne, pesce e salumi', 4); metti('frigorifero', 'Verdura', 4); metti('frigorifero', 'Congelatore', 4);
  metti('dispensa', 'Pasta, riso e cereali', 4); metti('dispensa', 'Conserve e legumi', 4); metti('dispensa', 'Condimenti e spezie', 4); metti('dispensa', 'Bevande', 4);
}`;

let vuota; let piena;
before(async () => { [vuota, piena] = await Promise.all([apriHM(), apriHM({ dati: DATI })]); });
after(() => Promise.all([vuota?.chiudi(), piena?.chiudi()]));

async function apri(hm, luogo, [width, height] = [360, 740]) {
  const { pagina } = hm;
  await pagina.setViewportSize({ width, height });
  await pagina.locator(`.barra__voce[data-pannello=${luogo}]`).click();
  await pagina.waitForFunction((l) => [...document.querySelectorAll(`.luogo--${l} img`)].every((i) => i.complete), luogo);
  await pausa(300);
  return pagina;
}
/** Colori veri dello schermo: {l, a, scala, px} con px in RGBA. zona in px CSS. */
async function pixel(pagina, zona) {
  const png = (await pagina.screenshot({ clip: zona, scale: 'device' })).toString('base64');
  const { w, h, dati } = await pagina.evaluate(async (b) => {
    const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode();
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0);
    const d = c.getImageData(0, 0, i.width, i.height).data; let t = '';
    for (let k = 0; k < d.length; k += 8192) t += String.fromCharCode(...d.subarray(k, k + 8192));
    return { w: i.width, h: i.height, dati: btoa(t) };
  }, png);
  return { w, h, px: Buffer.from(dati, 'base64') };
}
const luminanza = (r, g, b) => [r, g, b].map((v) => v / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrasto = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);

describe('Frigorifero e Dispensa', () => {
  test('T15 PAN-2 DES-4: il frigorifero ha luce, ripiani, cassetti e congelatore, ciascuno con il suo aspetto', async () => {
    const p = await apri(piena, 'frigorifero');
    const zone = await p.$$eval('.luogo--frigorifero .mensola', (m) => m.map((x) => x.className.match(/mensola--(\w+)/)[1]));
    assert.deepEqual(zone, ['ripiano', 'ripiano', 'cassetto', 'congelatore']);
    assert.equal(await p.locator('.frigo__cielo').isVisible(), true);
    const aspetto = await p.evaluate(() => ['ripiano', 'cassetto', 'congelatore'].map((z) => {
      const m = document.querySelector(`.luogo--frigorifero .mensola--${z}`);
      const dopo = getComputedStyle(m.querySelector('.mensola__piano'), '::after');
      return { fondo: getComputedStyle(m.querySelector('.mensola__posti')).backgroundImage + getComputedStyle(m.querySelector('.mensola__posti'), '::before').backgroundImage, maniglia: dopo.content !== 'none' };
    }));
    assert.equal(new Set(aspetto.map((a) => a.fondo)).size, 3);
    assert.deepEqual(aspetto.map((a) => a.maniglia), [false, true, true]);
  });

  test('T15 PAN-3 DES-4: la dispensa ha cornicione, zoccolo e 4 mensole', async () => {
    const p = await apri(piena, 'dispensa');
    assert.equal(await p.locator('.dispensa__cornicione').isVisible(), true);
    assert.equal(await p.locator('.dispensa__zoccolo').isVisible(), true);
    assert.equal(await p.locator('.luogo--dispensa .mensola--ripiano').count(), 4);
  });

  for (const luogo of LUOGHI) {
    test(`T30 STI-1: ${luogo} vuoto è uguale a destra e a sinistra, pixel per pixel`, async () => {
      const p = await apri(vuota, luogo);
      const stile = await p.addStyleTag({ content: '.invito { visibility: hidden }' });
      const { width, y, height } = await p.locator(`.luogo--${luogo} .mobile`).evaluate((e) => { const r = e.getBoundingClientRect(); return { width: innerWidth, y: r.y, height: r.height }; });
      const { w, h, px } = await pixel(p, { x: 0, y, width, height });
      await stile.evaluate((e) => e.remove());
      let peggio = 0; let dove = ''; let diversi = 0;
      for (let r = 0; r < h; r++) for (let c = 0; c < w / 2; c++) for (let k = 0; k < 3; k++) {
        const d = Math.abs(px[(r * w + c) * 4 + k] - px[(r * w + w - 1 - c) * 4 + k]);
        if (d > 8) diversi++;
        if (d > peggio) { peggio = d; dove = `${c / 2},${r / 2}`; }
      }
      // Pochi punti isolati: sono le curve smussate degli angoli
      assert.ok(diversi <= 24 && peggio <= 32, `${diversi} punti diversi, il peggiore di ${peggio} a ${dove}`);
    });

    test(`T30 STI-2 STI-3 QUA-2 QUA-3: ${luogo}, margini uguali e disegni centrati sulla mensola in ogni formato`, async () => {
      for (const s of SCHERMI) {
        const p = await apri(piena, luogo, s);
        const m = await p.evaluate((l) => {
          const r = (e) => e.getBoundingClientRect(); const q = document.querySelector(`.luogo--${l}`);
          const mobile = r(q.querySelector('.mobile')); const vista = r(q.querySelector('.vista'));
          return {
            margini: [mobile.left, innerWidth - mobile.right], fianchi: [vista.left - mobile.left, mobile.right - vista.right], largo: document.documentElement.scrollWidth,
            sopraSotto: r(q.querySelector('.mobile')).height - vista.height,
            celle: [...q.querySelectorAll('.mensola')].flatMap((riga) => [...riga.querySelectorAll('.mensola__posti > *')].map((c, i) => {
              const d = c.querySelector('.disegno'); const cella = r(c); const largaRiga = r(riga);
              return { atteso: largaRiga.left + largaRiga.width * (i + .5) / 4, cella: cella.left + cella.width / 2, disegno: d && r(d).left + r(d).width / 2, sotto: d && r(riga.querySelector('.mensola__piano')).top - r(d).bottom };
            })),
          };
        }, luogo);
        const dove = `${luogo} ${s}`;
        assert.ok(Math.abs(m.margini[0] - m.margini[1]) <= .5, `${dove} margini ${m.margini}`);
        assert.ok(Math.abs(m.fianchi[0] - m.fianchi[1]) <= .5, `${dove} fianchi ${m.fianchi}`);
        assert.equal(m.largo, s[0], `${dove} scorre in orizzontale`);
        if (s[0] === 360) { assert.ok(m.fianchi[0] <= 8, `${dove} fianco ${m.fianchi[0]}`); assert.ok(m.sopraSotto <= 32, `${dove} sopra+sotto ${m.sopraSotto}`); }
        assert.ok(m.celle.length >= 16);
        for (const c of m.celle) {
          assert.ok(Math.abs(c.cella - c.atteso) <= 1, `${dove} cella ${JSON.stringify(c)}`);
          if (c.disegno) { assert.ok(Math.abs(c.disegno - c.atteso) <= 1, `${dove} disegno ${JSON.stringify(c)}`); assert.ok(Math.abs(c.sotto) <= 4, `${dove} non appoggiato ${JSON.stringify(c)}`); }
        }
      }
    });

    test(`T57 DES-10: ${luogo} vuoto mostra il mobile e un invito che non tocca le mensole`, async () => {
      for (const s of SCHERMI) {
        const p = await apri(vuota, luogo, s);
        const invito = p.locator(`.luogo--${luogo} .invito`);
        assert.equal(await invito.locator('h2').textContent(), INVITI[luogo]);
        assert.equal(await invito.locator('p').textContent(), 'Aggiungi il primo prodotto: lo vedrai qui.');
        const { testi, piani } = await p.evaluate((l) => {
          const lati = (e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.top, r.bottom, (r.left + r.right) / 2 - innerWidth / 2]; };
          return { testi: [...document.querySelectorAll(`.luogo--${l} .invito > *`)].map(lati), piani: [...document.querySelectorAll(`.luogo--${l} .mensola__piano`)].map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom]; }) };
        }, luogo);
        assert.equal(piani.length, 4);
        for (const [su, giu, centro] of testi) {
          assert.ok(Math.abs(centro) <= 1, `${s} invito fuori centro ${centro}`);
          assert.ok(piani.every(([a, b]) => giu <= a || su >= b), `${s} l'invito copre una mensola: ${su}-${giu}, ${JSON.stringify(piani)}`);
        }
      }
      const p = await apri(piena, luogo);
      assert.equal(await p.locator(`.luogo--${luogo} .invito`).isVisible(), false);
    });

    test(`T61 STI-11: ${luogo}, contrasto dei testi almeno 4,5:1 sul fondo dipinto`, async () => {
      for (const hm of [piena, vuota]) for (const s of [[360, 640], [360, 740], [1032, 1376]]) {
        const p = await apri(hm, luogo, s);
        const testi = await p.evaluate((l) => [...document.querySelectorAll(`.luogo--${l} :is(.targa__quantita, .targa__nome, .invito > *)`)].filter((e) => e.offsetParent).map((e) => {
          const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect();
          return { testo: e.textContent, colore: getComputedStyle(e).color.match(/[\d.]+/g).map(Number), x: r.x, y: r.y, width: r.width, height: r.height };
        }), luogo);
        assert.ok(testi.length >= 2);
        // Si confrontano due schermate, con e senza testi: conta solo il fondo dietro ai tratti delle lettere
        const nasconde = await p.addStyleTag({ content: '.disegno { visibility: hidden }' });
        const { px: conTesti } = await pixel(p, { x: 0, y: 0, width: s[0], height: s[1] });
        const stile = await p.addStyleTag({ content: '.targa *, .targa, .invito * { color: transparent !important; transition: none !important }' });
        const { w, px } = await pixel(p, { x: 0, y: 0, width: s[0], height: s[1] });
        await stile.evaluate((e) => e.remove()); await nasconde.evaluate((e) => e.remove());
        const k = w / s[0];
        for (const t of testi) {
          const testo = luminanza(...t.colore); let minimo = 99; let tratti = 0;
          for (let y = Math.ceil(t.y * k); y < Math.floor((t.y + t.height) * k); y++) for (let x = Math.ceil(t.x * k); x < Math.floor((t.x + t.width) * k); x++) {
            const i = (y * w + x) * 4;
            if (Math.abs(px[i] - conTesti[i]) + Math.abs(px[i + 1] - conTesti[i + 1]) + Math.abs(px[i + 2] - conTesti[i + 2]) < 60) continue;
            tratti++; minimo = Math.min(minimo, contrasto(testo, luminanza(px[i], px[i + 1], px[i + 2])));
          }
          assert.ok(tratti > 10, `testo non trovato: ${t.testo}`);
          assert.ok(minimo >= 4.5, `${luogo} ${s} "${t.testo}": ${minimo.toFixed(2)}`);
        }
      }
    });
  }

  test('T60 STI-6 QUA-5: distanze multiple di 4 e nessun effetto costoso', async () => {
    const css = (await readFile(new URL('../app/css/frigo-dispensa.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(css, /[^-]filter\s*:|will-change|mix-blend/);
    for (const [, nome, valore] of css.matchAll(/(?:^|[;{\s])(height|gap|padding[\w-]*|--piano|--fianco|--cima|--base)\s*:\s*([^;}]+)/g)) {
      for (const [, n] of valore.matchAll(/(\d+)px/g)) assert.equal(n % 4, 0, `${nome}: ${valore}`);
    }
  });

  test('Nessun errore nella pagina', () => { assert.deepEqual([...vuota.errori, ...piena.errori], []); });
});
