// Catalogo e illustrazioni: conteggi, nomi, immagini, contenitori personali.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { CATALOGO } from '../app/js/catalogo.js';
import { FORME, COLORI, SIMBOLI } from '../app/js/forme.js';

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* su GitHub non c'è: si salta solo la prova che misura nel browser */ }
const IMG = new URL('../app/img/', import.meta.url);
const LUOGHI = ['frigorifero', 'dispensa', 'bagno', 'lavanderia'];
const normale = (s) => s.toLowerCase().replace(/[‘’']/g, "'").trim();
const ripetuti = (v) => v.filter((x, i) => v.indexOf(x) !== i);

/** Larghezza, altezza e trasparenza lette dall'intestazione WebP. */
function webp(url) {
  const b = readFileSync(url);
  assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', url.pathname);
  const tipo = b.toString('latin1', 12, 16);
  if (tipo === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3), !!(b[20] & 16)];
  if (tipo === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1, !!((n >>> 28) & 1)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff, false];
}

test('T23 DES-2 DES-5: 600 prodotti, 150 per luogo, id e nomi unici', () => {
  assert.equal(CATALOGO.length, 600);
  for (const l of LUOGHI) assert.equal(CATALOGO.filter((c) => c.luogo === l).length, 150, l);
  assert.deepEqual(ripetuti(CATALOGO.map((c) => c.id)), []);
  assert.deepEqual(ripetuti(CATALOGO.map((c) => normale(c.nome))), []);
  for (const c of CATALOGO) { assert.match(c.id, /^[a-z0-9-]+$/); if (c.aCapo) assert.equal(c.aCapo.replaceAll('\u00AD', ''), c.nome); }
});

test('T23 sezione 5: categorie, ordine e nomi completi uguali alla specifica', () => {
  const testo = readFileSync(new URL('../docs/SPECIFICHE.md', import.meta.url), 'utf8');
  const sezione = testo.slice(testo.indexOf('## 5. Catalogo iniziale'), testo.indexOf('## 6. Prove'));
  const attesi = [];
  let luogo;
  for (const riga of sezione.split('\n')) {
    const t = riga.match(/^### (\S+) \(150\)/); if (t) luogo = t[1].toLowerCase();
    const r = riga.match(/^\| (.+?) \((\d+)\) \| (.+) \|$/); if (!r) continue;
    const nomi = r[3].split(', ');
    assert.equal(nomi.length, Number(r[2]), r[1]);
    for (const n of nomi) attesi.push([luogo, r[1], n]);
  }
  const maiuscola = (n) => n.replace(/\p{L}/u, (x) => x.toUpperCase());
  assert.deepEqual(CATALOGO.map((c) => [c.luogo, c.categoria, normale(c.completo)]), attesi.map(([l, c, n]) => [l, c, normale(n)]));
  for (const c of CATALOGO) assert.equal(c.completo, maiuscola(c.completo));
});

test('T23 DES-11: ogni prodotto ha la sua immagine 256x256 trasparente, tutte diverse', () => {
  const visti = new Map();
  for (const c of CATALOGO) {
    const url = new URL(`p/${c.img}.webp`, IMG);
    assert.deepEqual(webp(url), [256, 256, true], c.id);
    const corpo = readFileSync(url).toString('base64');
    assert.equal(visti.get(corpo), undefined, `${c.id} uguale a ${visti.get(corpo)}`); visti.set(corpo, c.id);
  }
  assert.equal(readdirSync(new URL('p/', IMG)).length, 600);
});

test('INS-6 DES-6: tutte le combinazioni forma-colore e i simboli esistono', () => {
  assert.equal(FORME.length, 11); assert.ok(COLORI.length >= 8 && COLORI.length <= 10); assert.ok(SIMBOLI.length >= 20);
  for (const v of [FORME, COLORI, SIMBOLI]) { assert.deepEqual(ripetuti(v.map((x) => x.id)), []); assert.deepEqual(ripetuti(v.map((x) => x.nome)), []); }
  assert.ok(FORME.some((f) => f.id === 'flacone') && COLORI.some((c) => c.id === 'azzurro') && SIMBOLI.some((s) => s.id === 'fiore'));
  for (const f of FORME) {
    const { x, y, w } = f.etichetta;
    assert.ok(w >= 15 && x - w / 2 > 0 && x + w / 2 < 100 && y - w / 2 > 0 && y + w / 2 < 100, f.id);
    for (const c of COLORI) assert.deepEqual(webp(new URL(`forme/${f.id}-${c.id}.webp`, IMG)), [256, 256, true], f.id + c.id);
  }
  for (const s of SIMBOLI) assert.deepEqual(webp(new URL(`simboli/${s.id}.webp`, IMG)), [128, 128, true], s.id);
});

test('QUA-4: le immagini pesano meno di 9 MB in tutto', () => {
  const peso = ['p', 'forme', 'simboli'].flatMap((d) => readdirSync(new URL(d + '/', IMG)).map((f) => statSync(new URL(`${d}/${f}`, IMG)).size)).reduce((a, b) => a + b, 0);
  assert.ok(peso < 9e6, `${(peso / 1e6).toFixed(1)} MB`);
});

test('DES-13 STI-3: i nomi stanno in 2 righe da 76 px; i disegni sono centrati, appoggiati e mai tagliati', { skip: !chromium }, async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage();
    const dato = (url, tipo) => `data:${tipo};base64,${readFileSync(url).toString('base64')}`;
    await p.setContent(`<style>@font-face{font-family:I;src:url(${dato(new URL('../app/font/inter-400.woff2', import.meta.url), 'font/woff2')})}
      div{font:400 14px/16px I;letter-spacing:-.02em;width:76px;hyphens:manual}</style><div id="d">x</div>`);
    await p.evaluate(() => document.fonts.load('14px I'));
    const male = await p.evaluate((nomi) => { const d = document.getElementById('d'); return nomi.filter((t) => { d.textContent = t; return d.scrollHeight > 32 || d.scrollWidth > 76; }); }, CATALOGO.map((c) => c.aCapo ?? c.nome));
    assert.deepEqual(male, []);
    const misure = await p.evaluate(async (lista) => {
      const x = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }).getContext('2d', { willReadFrequently: true }); const esiti = [];
      for (const [id, src] of lista) {
        const i = new Image(); i.src = src; await i.decode(); x.clearRect(0, 0, 256, 256); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, 256, 256).data;
        let a = 256, b = -1, c = 256, e = -1; for (let k = 0; k < 65536; k++) if (d[k * 4 + 3] > 24) { const u = k % 256, v = k >> 8; if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > e) e = v; }
        if (Math.abs(a + b - 255) > 6 || e < 248 || e > 252 || b - a > 241 || e - c > 241 || Math.max(b - a, e - c) < 150) esiti.push([id, a, b, c, e]);
      }
      return esiti;
    }, CATALOGO.map((c) => [c.id, dato(new URL(`p/${c.img}.webp`, IMG), 'image/webp')]));
    assert.deepEqual(misure, []);
  } finally { await browser.close(); }
});
