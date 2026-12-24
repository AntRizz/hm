// Controlli su tutta l'app: ogni schermata e ogni foglio, il CSS, l'avvio (T35, T36, T48, T55, T56, T58, T60-T62, T64-T66).
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { apriHM, datiSalvati, dito, pausa, TABLET, TELEFONO, tocca } from './aiuto.mjs';
import { pubblica } from '../scripts/pubblica.mjs';

const APP = process.env.HM_APP ?? 'app';
const PANNELLI = ['frigorifero', 'dispensa', 'bagno', 'lavanderia', 'lista'];
const LUNGO = 'Marmellata di albicocche fatta in casa dalla nonna Pina 2026';
/** n prodotti in ogni luogo, uno personale dal nome lungo in dispensa, 5 voci in lista di cui una con nota. */
const conDati = (n) => `async (d) => { const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js');
  d.impostaCasa('Casa al mare');
  for (const l of ['frigorifero', 'dispensa', 'bagno', 'lavanderia']) CATALOGO.filter((c) => c.luogo === l).filter((c, i) => i % 3 === 0).slice(0, ${n}).forEach((c, i) => d.aggiungi({ catalogoId: c.id }, l, 1 + i % 12));
  d.aggiungi({ nome: '${LUNGO}', categoria: 'Pasta, riso e cereali', ill: { forma: 'barattolo', colore: 'arancio', simbolo: 'cuore' } }, 'dispensa', 999);
  for (const [c, l] of [['mela-rossa', 'frigorifero'], ['uova', 'frigorifero'], ['spaghetti', 'dispensa'], ['shampoo', 'bagno'], ['ammorbidente', 'lavanderia']]) d.modificaVoce(d.aggiungiNuovoALista({ catalogoId: c }, l, 2).voceId, c === 'ammorbidente' ? { nota: 'da 1 litro' } : {}); }`;
const vai = (p, id) => p.locator(`.barra__voce[data-pannello=${id}]`).tap();
const sopra = (p) => p.locator('dialog[open]').last();
const premi = async (p, nome) => { const b = (await p.locator('dialog[open]').count() ? sopra(p) : p).getByRole('button', { name: nome, exact: typeof nome === 'string' }).last(); await b.waitFor(); await pausa(320); await b.tap(); };
const fermo = async (p) => { await pausa(60); await p.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running') && [...document.images].filter((i) => i.loading !== 'lazy' && i.checkVisibility()).every((i) => i.complete)); };

/** Ogni schermata e ogni foglio, raggiunti dall'interfaccia. guarda(nome) viene chiamata su ciascuno. */
async function giro(hm, guarda) {
  const { pagina: p } = hm;
  const mostra = async (nome) => { await fermo(p); await guarda(nome); };
  const chiudi = async () => { while (await p.locator('dialog[open]').count()) { const n = await p.locator('dialog[open]').count(); await premi(p, 'Chiudi'); await p.waitForFunction((x) => document.querySelectorAll('dialog').length < x, n); } };
  const primo = p.locator('.pannello:not([hidden]) .posto[data-id]').first();
  for (const l of PANNELLI) { await vai(p, l); await mostra(l); }
  await p.locator('.voce__numero').first().tap(); await mostra('lista, contatore aperto');
  await p.locator('.voce__apri').first().tap(); await mostra('dettaglio della voce'); await chiudi();
  await p.locator('.voce__spunta').first().tap(); await mostra('lista, voce comprata');
  await p.locator('.avviso').waitFor({ state: 'detached' });
  await premi(p, 'Condividi'); await mostra('condividi la lista'); await chiudi();
  await premi(p, 'Aggiungi'); await mostra('aggiungi alla lista'); await chiudi();
  for (const l of ['frigorifero', 'bagno']) { await vai(p, l); await primo.tap(); await mostra(`${l}, prodotto scelto`); }
  await premi(p, 'Consuma'); await mostra('bagno, avviso');
  await vai(p, 'dispensa'); await primo.tap(); await premi(p, /^Modifica /); await mostra('modifica'); await chiudi();
  await p.locator('.posto', { hasNot: p.locator('.disegno--personale') }).first().waitFor({ state: 'attached' });
  await p.locator(`.posto[aria-label^="${LUNGO}"]`).tap(); await premi(p, /^Modifica /); await mostra('modifica di un prodotto personale'); await chiudi();
  await premi(p, 'Aggiungi prodotto'); await mostra('catalogo');
  await p.getByLabel('Cerca un prodotto').fill('mel'); await mostra('ricerca');
  await p.getByLabel('Cerca un prodotto').fill('zzz'); await mostra('ricerca senza risultati');
  await premi(p, 'Crea «zzz»'); await mostra('nuovo prodotto');
  await p.getByLabel('Nome', { exact: true }).fill(''); await premi(p, 'Aggiungi'); await mostra('nuovo prodotto, errore'); await premi(p, 'Chiudi');
  await premi(p, 'Cancella la ricerca'); await p.locator('.tessera').first().tap(); await mostra('quantità'); await premi(p, /^Aggiungi/); await mostra('catalogo, avviso'); await chiudi();
  await premi(p, 'Impostazioni'); await mostra('impostazioni');
  for (const voce of ['Cambia nome', 'Esporta PDF', 'Condividi le scorte', 'Cancella tutti']) { await premi(p, new RegExp(`^${voce}`)); await mostra(voce.toLowerCase()); await premi(p, 'Chiudi'); await pausa(300); }
  await premi(p, /^Importa un testo/); await premi(p, 'Continua'); await mostra('importa, errore');
  await p.getByLabel('Testo ricevuto').fill(await p.evaluate(`import('${hm.url}js/formato.js').then((f) => f.testoScorte())`)); await premi(p, 'Continua'); await mostra('anteprima');
  await chiudi();
}
const EMOJI = /[\p{Emoji_Presentation}\u{1F1E6}-\u{1F1FF}\u20E3\uFE0F]/u; // non © e ™, che sono testo

/** Aree toccabili, testi, caratteri, larghezza ed emoji della schermata in primo piano. */
const difetti = (p) => p.evaluate((emoji) => {
  const no = []; const cima = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body;
  const tutti = [...cima.querySelectorAll('*')].filter((e) => !e.closest('svg, noscript, [inert]') && e.checkVisibility({ opacityProperty: false }) && (cima !== document.body || !e.closest('dialog')));
  const breve = (e) => `${e.className || e.tagName} "${(e.getAttribute('aria-label') ?? e.textContent).slice(0, 24)}"`;
  for (const e of tutti) {
    if (e.matches('button, a, select, textarea, input:not([type=checkbox], [type=radio]), label.riga, label.opzione')) { const { width: l, height: a } = e.getBoundingClientRect(); if (l < 47.99 || a < 47.99) no.push(`area ${l.toFixed(1)}×${a.toFixed(1)}: ${breve(e)}`); }
    const scritto = e.matches('input, textarea, select') || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (!scritto) continue;
    const s = getComputedStyle(e);
    if (parseFloat(s.fontSize) < 14) no.push(`testo ${s.fontSize}: ${breve(e)}`);
    const carattere = `${s.fontFamily.split(',')[0].replaceAll('"', '')} ${s.fontWeight}`;
    if (!['Inter 400', 'Inter 500', 'Source Serif 4 500'].includes(carattere)) no.push(`carattere ${carattere}: ${breve(e)}`);
    if (new RegExp(emoji, 'u').test(e.textContent + (e.getAttribute('aria-label') ?? '') + (e.value ?? ''))) no.push(`emoji: ${breve(e)}`);
  }
  if (document.documentElement.scrollWidth > innerWidth || cima.scrollWidth > cima.clientWidth) no.push('scorrimento orizzontale');
  const corpo = cima.querySelector('.foglio__corpo'); if (corpo && corpo.scrollWidth > corpo.clientWidth) no.push('il foglio scorre di lato');
  return no;
}, EMOJI.source);

/**
 * T61: due foto, con e senza testo. Dove cambiano c'è inchiostro: lì si confronta il colore del testo con il fondo vero.
 * I comandi disattivati sono esclusi, come nelle regole WCAG.
 */
async function contrasti(p) {
  const testi = await p.evaluate(() => {
    const cima = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body; const avviso = document.querySelector('.avviso'); const a = avviso?.getBoundingClientRect();
    const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number); const righe = [];
    for (const e of cima.querySelectorAll('*')) {
      if (e.closest('svg, noscript, [inert], :disabled') || !e.checkVisibility() || (cima === document.body && e.closest('dialog'))) continue;
      const campo = e.matches('input:not([type=radio], [type=checkbox]), textarea, select'); const nodi = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());
      if (!campo && !nodi.length) continue;
      const zona = document.createRange(); if (!campo) { zona.setStartBefore(nodi[0]); zona.setEndAfter(nodi.at(-1)); }
      const r = (campo ? e : zona).getBoundingClientRect(); let q = [Math.max(0, r.left), Math.max(0, r.top), Math.min(innerWidth, r.right), Math.min(innerHeight, r.bottom)];
      for (let g = e.parentElement; g && g !== cima.parentElement; g = g.parentElement) if (getComputedStyle(g).overflow !== 'visible') { const c = g.getBoundingClientRect(); q = [Math.max(q[0], c.left), Math.max(q[1], c.top), Math.min(q[2], c.right), Math.min(q[3], c.bottom)]; }
      if (q[2] - q[0] < 4 || q[3] - q[1] < 8) continue;
      if (a && !avviso.contains(e) && q[0] < a.right && q[2] > a.left && q[1] < a.bottom && q[3] > a.top) continue;
      righe.push({ q, colore: rgb(getComputedStyle(e, campo && !e.value ? '::placeholder' : null).color), testo: (e.textContent || e.value || e.placeholder || '').slice(0, 24) });
    }
    return righe;
  });
  const foto = async () => (await p.screenshot({ scale: 'device', caret: 'hide' })).toString('base64');
  const con = await foto();
  const velo = await p.addStyleTag({ content: '*, *::placeholder { -webkit-text-fill-color: transparent !important; transition: none !important; }' });
  const senza = await foto(); await velo.evaluate((e) => e.remove());
  return p.evaluate(async ([x, y, righe]) => {
    const leggi = async (b) => { const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
    const [a, b] = await Promise.all([leggi(x), leggi(y)]); const k = a.width / innerWidth;
    const lum = (r, g, u) => [r, g, u].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    return righe.map(({ q, colore, testo }) => {
      const l = lum(...colore); let minimo = null;
      for (let v = Math.ceil(q[1] * k); v < Math.floor(q[3] * k); v++) for (let u = Math.ceil(q[0] * k); u < Math.floor(q[2] * k); u++) {
        const i = (v * a.width + u) * 4; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) < 60) continue;
        const f = lum(b.data[i], b.data[i + 1], b.data[i + 2]); minimo = Math.min(minimo ?? 99, (Math.max(l, f) + 0.05) / (Math.min(l, f) + 0.05));
      }
      return { testo, minimo };
    });
  }, [con, senza, testi]);
}

describe('ogni schermata e ogni foglio', { concurrency: 3 }, () => {
  for (const altezza of [740, 640]) test(`T55 T56 T60 T58 DES-8 DES-9 DES-11 STI-8: aree ≥48, testi ≥14 px, 2 famiglie e 3 spessori, nessuna emoji, a 360×${altezza}`, async () => {
    const hm = await apriHM({ dati: conDati(20), schermo: { width: 360, height: altezza } }); const viste = [];
    try {
      const esterne = []; hm.pagina.on('request', (r) => !/^(data|blob):/.test(r.url()) && !r.url().startsWith(hm.url) && esterne.push(r.url()));
      const guai = [];
      await giro(hm, async (nome) => { viste.push(nome); guai.push(...(await difetti(hm.pagina)).map((g) => `${nome}: ${g}`)); });
      assert.deepEqual([...new Set(guai)], []); assert.ok(viste.length >= 27, `${viste.length} schermate`);
      assert.deepEqual(esterne, [], 'T58 DAT-5: nessuna richiesta fuori dal sito'); assert.deepEqual(hm.errori, []);
    } finally { await hm.chiudi(); }
  });

  test('T61 STI-11: contrasto di almeno 4,5:1 di ogni testo sul fondo dipinto, in ogni schermata e foglio', async () => {
    const hm = await apriHM({ dati: conDati(20) }); const { pagina: p } = hm;
    try {
      const guai = []; let quanti = 0; let peggiore = { minimo: 99 };
      await giro(hm, async (nome) => {
        const foglio = await p.locator('dialog[open]').count() > 0;
        if (foglio) { await p.setViewportSize({ width: 360, height: 1200 }); await fermo(p); } // anche la parte da scorrere
        for (const t of await contrasti(p)) if (t.minimo !== null) { quanti++; if (t.minimo < peggiore.minimo) peggiore = { ...t, nome }; if (t.minimo < 4.5) guai.push(`${nome}: "${t.testo}" ${t.minimo.toFixed(2)}`); }
        if (foglio) { await p.setViewportSize(TELEFONO); await fermo(p); }
      });
      console.log(`T61: ${quanti} testi, il peggiore ${peggiore.minimo.toFixed(2)} ("${peggiore.testo}", ${peggiore.nome})`);
      assert.deepEqual(guai, []); assert.ok(quanti > 400, `${quanti} testi misurati`);
    } finally { await hm.chiudi(); }
  });

  test('T62 STI-12 STI-13: ogni animazione dura 150-300 ms; con "riduci animazioni" quasi niente', async () => {
    for (const ridotte of [false, true]) {
      const hm = await apriHM({ dati: conDati(8), contesto: { reducedMotion: ridotte ? 'reduce' : 'no-preference' } }); const { pagina: p } = hm;
      try {
        await p.evaluate(() => { window.durate = {}; const guarda = () => { for (const a of document.getAnimations()) { const t = a.effect.getTiming(); durate[a.animationName ?? a.transitionProperty ?? 'script'] = Math.max(t.duration, durate[a.animationName ?? a.transitionProperty ?? 'script'] ?? 0); if (t.duration > 1) (window.minime ??= []).push(t.duration); } requestAnimationFrame(guarda); }; guarda(); });
        const d = await dito(p);
        const r = await p.locator('.pannello:not([hidden]) .posto[data-id]').first().boundingBox();
        await d.giu(r.x + 40, r.y + 40); await p.waitForSelector('.trascinato'); await d.muovi(180, 690); await pausa(200); await d.muovi(180, 300); await d.su(); await pausa(400);
        await giro(hm, async () => {});
        const { durate, minime } = await p.evaluate(() => ({ durate, minime: window.minime ?? [] }));
        assert.ok(Object.keys(durate).length >= (ridotte ? 0 : 6), JSON.stringify(durate));
        if (ridotte) assert.deepEqual(minime, [], JSON.stringify(durate));
        else { assert.ok(Math.max(...minime) <= 300 && Math.min(...minime) >= 150, JSON.stringify(durate)); }
      } finally { await hm.chiudi(); }
    }
  });

  test('T65 QUA-2 QUA-3: nessuno scorrimento orizzontale; griglia intera e centrata a 360 px e su tablet nei due versi', async () => {
    const hm = await apriHM({ dati: conDati(30) }); const { pagina: p } = hm;
    try {
      for (const [width, height] of [[360, 740], [360, 640], [TABLET.width, TABLET.height], [TABLET.height, TABLET.width]]) {
        await p.setViewportSize({ width, height });
        for (const l of PANNELLI) {
          await vai(p, l); await fermo(p);
          const m = await p.evaluate(() => {
            const q = document.querySelector('.pannello:not([hidden])'); const largo = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, q.scrollWidth);
            const c = (q.querySelector('.vista') ?? q.querySelector('.lista__colonna')).getBoundingClientRect(); const righe = [...q.querySelectorAll('.mensola')].map((x) => x.getBoundingClientRect());
            const fuori = [...q.querySelectorAll('button, .targa__nome, .voce__testi')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth); }).length;
            return { largo, scarto: Math.abs(c.left - (innerWidth - c.right)), intere: righe.length ? righe.filter((r) => r.top >= c.top - 0.01 && r.bottom <= c.bottom + 0.01).length : 4, fuori };
          });
          assert.deepEqual(m, { largo: width, scarto: 0, intere: 4, fuori: 0 }, `${l} ${width}×${height}`);
        }
      }
      assert.deepEqual(hm.errori, []);
    } finally { await hm.chiudi(); }
  });

  test('T35 T36 AVV-5 PAN-1 PAN-6 PAN-7: 5 voci, ogni pannello con un tocco; alla riapertura c’è l’ultimo usato', async () => {
    const hm = await apriHM({ dati: conDati(8) });
    try {
      let p = hm.pagina; const d = await dito(p);
      assert.equal(await p.locator('.barra__voce').count(), 5);
      const titoli = { frigorifero: 'Frigorifero', dispensa: 'Dispensa', bagno: 'Bagno', lista: 'Lista della spesa', lavanderia: 'Lavanderia' };
      for (const [id, titolo] of Object.entries(titoli)) {
        await tocca(d, p.locator(`.barra__voce[data-pannello=${id}]`));
        assert.equal(await p.locator('h1').innerText(), titolo);
        assert.equal(await p.locator('.pannello:not([hidden])').getAttribute('data-pannello'), id);
        assert.equal(await p.locator('.pannello:not([hidden]) .mensola').count() > 0, id !== 'lista');
        if (id === 'lista') assert.equal(await p.locator('.pannello:not([hidden]) ul[role=list] .voce').count(), 5);
      }
      await p.close(); p = await hm.contesto.newPage(); await p.goto(hm.url);
      assert.equal(await p.locator('h1').innerText(), 'Lavanderia');
      assert.equal(await p.locator('.barra__voce[aria-current]').getAttribute('data-pannello'), 'lavanderia');
      assert.equal(await p.locator('dialog').count(), 0, 'nessuna domanda alla riapertura');
    } finally { await hm.chiudi(); }
  });

  test('T48 CON-12 LIS-3: solo numeri interi, ovunque si scelga una quantità; l’olio resta 1 finché non lo consumo', async () => {
    const hm = await apriHM({ pannello: 'dispensa', dati: `(d) => { d.aggiungi({ catalogoId: 'olio-extravergine' }, 'dispensa', 1); d.aggiungiNuovoALista({ catalogoId: 'uova' }, 'frigorifero', 2); }` }); const { pagina: p } = hm;
    try {
      const olio = async () => (await datiSalvati(p)).prodotti.find((x) => x.luogo === 'dispensa').quantita;
      const scrivi = async (campo) => { for (const [t, n] of [['2,5', /^\d+$/], ['-3', '3'], ['0', '1'], ['', /^\d+$/], ['7', '7']]) { await campo.fill(''); await campo.pressSequentially(t); await campo.blur(); assert.match(await campo.inputValue(), n instanceof RegExp ? n : new RegExp(`^${n}$`), `scritto "${t}"`); } };
      await p.locator('.posto[data-id]').tap(); assert.equal(await p.locator('.striscia:visible .contatore').count(), 0);
      await premi(p, /^Modifica/); await scrivi(sopra(p).locator('.contatore__numero')); assert.equal(await olio(), 1); await premi(p, 'Chiudi'); await pausa(300);
      await premi(p, 'Aggiungi prodotto'); await pausa(350); await p.locator('.tessera').first().tap(); await scrivi(sopra(p).locator('.contatore__numero')); await premi(p, 'Chiudi'); await pausa(300); await premi(p, 'Chiudi'); await pausa(300);
      await vai(p, 'lista'); await p.locator('.voce__numero').tap(); await scrivi(p.locator('.voce--aperta .contatore__numero'));
      const s = await datiSalvati(p); assert.ok([...s.prodotti, ...s.lista].every((x) => Number.isInteger(x.quantita))); assert.equal(await olio(), 1);
    } finally { await hm.chiudi(); }
  });
});

describe('codice', () => {
  const file = (dir, est) => readdirSync(join(APP, dir), { recursive: true }).filter((f) => est.test(f)).map((f) => [`${dir}/${f}`, readFileSync(join(APP, dir, f), 'utf8')]);
  const css = file('css', /\.css$/).map(([f, t]) => [f, t.replace(/\/\*[\s\S]*?\*\//g, '')]);

  test('T60 STI-6: margini, rientri, spazi e altezze sono multipli di 4 px', () => {
    const no = [];
    for (const [f, testo] of css) for (const [, nome, valore] of testo.matchAll(/(?:^|[;{\s])(margin[\w-]*|padding[\w-]*|gap|column-gap|row-gap|height|min-height|inset|top|bottom|left|right|--s\d+|--margine|--alta-\w+|--nomi|--piano|--fianco|--cima|--base|--alto-\w+|--sbalzo)\s*:\s*([^;}]+)/g)) {
      for (const [, n, u] of valore.matchAll(/(-?[\d.]+)(px|rem)\b/g)) {
        const px = Math.abs(n) * (u === 'rem' ? 16 : 1);
        if (px > 3 && px % 4) no.push(`${f} ${nome}: ${valore}`); // fino a 3 px sono linee sottili
      }
    }
    assert.deepEqual(no, []);
  });

  test('T60 STI-8 STI-9: 2 famiglie, 3 spessori, file dei caratteri inclusi con la licenza', () => {
    const tutto = css.map(([, t]) => t).join('\n');
    const facce = [...tutto.matchAll(/@font-face \{([^}]+)\}/g)].map(([, t]) => [t.match(/font-family: '?([^;']+)/)[1], t.match(/font-weight: (\d+)/)[1], t.match(/url\(([^)]+)\)/)[1]]);
    assert.deepEqual(facce.map(([f, p]) => `${f} ${p}`), ['Inter 400', 'Inter 500', 'Source Serif 4 500']);
    for (const [, , via] of facce) assert.ok(readFileSync(join(APP, 'css', via)).length > 10000);
    assert.match(readFileSync(join(APP, 'font/LICENZA-inter.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i); assert.match(readFileSync(join(APP, 'font/LICENZA-source-serif-4.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
    const altri = [...tutto.replace(/@font-face \{[^}]+\}/g, '').matchAll(/font-family:\s*([^;}]+)|font-weight:\s*([^;}]+)|font:\s*([^;}]+)/g)].map((m) => (m[1] ?? m[2] ?? m[3]).trim());
    for (const v of altri) assert.match(v, /^(400|500|inherit|(400|500) var\(--t-[\w-]+\)\/[\d.]+ var\(--(testo|titoli)\))$/, v);
    assert.match(tutto, /--testo: Inter, sans-serif/); assert.match(tutto, /--titoli: 'Source Serif 4', serif/);
  });

  test('T61 STI-10: fondo chiaro e caldo, testi quasi neri, i pulsanti usano un solo accento', () => {
    const base = css.find(([f]) => f.endsWith('base.css'))[1]; const c = (n) => base.match(new RegExp(`--${n}: #(\\w{6})`))[1].match(/../g).map((x) => parseInt(x, 16));
    const fondo = c('fondo'); assert.ok(Math.min(...fondo) > 230 && fondo[0] > fondo[2]); assert.ok(Math.max(...c('inchiostro')) < 50);
    // Fuori dai mobili i colori scritti a mano sono solo neutri o tinte dell'accento (tono tra 5° e 40°)
    for (const [f, t] of css) if (!/frigo-dispensa|bagno-lavanderia/.test(f)) for (const [h] of t.matchAll(/#[0-9a-f]{6}\b/g)) {
      const [r, g, b] = h.slice(1).match(/../g).map((x) => parseInt(x, 16)); const M = Math.max(r, g, b); const d = M - Math.min(r, g, b); if (d < 20) continue;
      const tono = 60 * (M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); assert.ok(tono >= 5 && tono <= 40, `${f} ${h}: tono ${tono}`);
    }
  });

  test('T62 STI-12: le durate scritte nel CSS stanno tra 150 e 300 ms', () => {
    let quante = 0;
    for (const [f, t] of css) for (const [riga, nome, v] of t.matchAll(/(transition|animation|--breve|--medio)\s*:\s*([^;}]+)/g)) {
      for (const parte of v.replace(/\([^)]*\)/g, (x) => (x.startsWith('(--') ? x : '()')).split(',')) { const m = parte.match(/(?<![\w.])([\d.]+)(ms|s)\b/); if (!m || /var\(--(breve|medio)\)/.test(parte)) continue; const ms = m[1] * (m[2] === 's' ? 1000 : 1); quante++; assert.ok(ms >= 150 && ms <= 300, `${f} ${riga}`); }
    }
    assert.ok(quante >= 4);
  });

  test('T58 DES-11 DAT-5: nessun indirizzo esterno e nessuna emoji nel codice', () => {
    for (const [f, t] of [...css, ...file('js', /\.js$/), ['index.html', readFileSync(join(APP, 'index.html'), 'utf8')], ['manifest', readFileSync(join(APP, 'manifest.webmanifest'), 'utf8')]]) {
      assert.doesNotMatch(t, EMOJI, f);
      const siti = (t.match(/(https?:)?\/\/[a-z][\w-]*\.[\w.-]+/gi) ?? []).filter((u) => !/lucide\.dev/.test(u)); assert.deepEqual(siti, [], f); // la licenza delle icone, in un commento
    }
    assert.match(readFileSync(join(APP, 'index.html'), 'utf8'), /default-src 'self'/);
  });
});

describe('versione pubblicata', () => {
  let temp; before(async () => { temp = mkdtempSync(join(tmpdir(), 'hm-insieme-')); cpSync(APP, join(temp, 'app'), { recursive: true }); await pubblica({ da: join(temp, 'app'), a: join(temp, 'sito') }); });
  after(() => rmSync(temp, { recursive: true, force: true }));

  test('T66 QUA-4 T58: 200 prodotti, processore rallentato 4 volte, mensole con i disegni entro 2 secondi', async () => {
    const hm = await apriHM({ cartella: join(temp, 'sito'), dati: conDati(50), pannello: 'frigorifero', contesto: { serviceWorkers: 'allow' } });
    try {
      assert.ok((await datiSalvati(hm.pagina)).prodotti.filter((x) => x.quantita > 0).length >= 200);
      const esterne = []; hm.contesto.on('request', (r) => !r.url().startsWith(hm.url) && !/^(data|blob):/.test(r.url()) && esterne.push(r.url()));
      const misura = async (senzaCopie) => {
        const p = await hm.contesto.newPage(); const cdp = await hm.contesto.newCDPSession(p);
        if (senzaCopie) { await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }); await cdp.send('Network.setBypassServiceWorker', { bypass: true }); }
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        // Dall'inizio della navigazione al fotogramma in cui i 16 posti visibili hanno il disegno caricato e i caratteri ci sono
        await p.addInitScript(() => { const guarda = () => {
          const v = document.querySelector('.pannello:not([hidden]) .vista')?.getBoundingClientRect();
          const visibili = v ? [...document.querySelectorAll('.pannello:not([hidden]) .posto[data-id] img')].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > v.top && r.top < v.bottom; }) : [];
          if (visibili.length >= 12 && visibili.every((i) => i.complete && i.naturalWidth) && document.fonts.status === 'loaded') Promise.all(visibili.map((i) => i.decode())).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { window.pronto = performance.now(); })));
          else requestAnimationFrame(guarda); }; requestAnimationFrame(guarda); });
        await p.goto(hm.url); await p.waitForFunction(() => window.pronto, null, { polling: 50 }); const t = await p.evaluate(() => pronto); await p.close(); return Math.round(t);
      };
      await hm.pagina.close();
      const primo = []; const dopo = [];
      for (let i = 0; i < 3; i++) primo.push(await misura(true));
      for (let i = 0; i < 3; i++) dopo.push(await misura(false));
      const mediana = (a) => [...a].sort((x, y) => x - y)[1];
      console.log(`T66: senza copie ${primo.join(', ')} ms (mediana ${mediana(primo)}); riapertura ${dopo.join(', ')} ms (mediana ${mediana(dopo)})`);
      assert.ok(mediana(primo) <= 2000 && mediana(dopo) <= 2000);
      assert.deepEqual(esterne, []); assert.deepEqual(hm.errori, []);
    } finally { await hm.chiudi(); }
  });
});
