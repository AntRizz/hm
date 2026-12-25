// Versione pubblicata: uso senza rete, aggiornamento, installazione (DAT-1, DAT-2, DAT-5, DES-11, QUA-1).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { apriHM, datiSalvati, pausa } from './aiuto.mjs';
import { pubblica } from '../scripts/pubblica.mjs';

const temp = mkdtempSync(join(tmpdir(), 'hm-offline-'));
const app = join(temp, 'app');
const uno = join(temp, 'uno'); const vecchia = join(temp, 'vecchia');
let elenco;
// Una copia ferma di app/: le prove non dipendono da chi la sta modificando.
before(async () => { cpSync('app', app, { recursive: true }); elenco = await pubblica({ da: app, a: uno }); await pubblica({ da: app, a: vecchia }); });
after(() => rmSync(temp, { recursive: true, force: true }));

const conMele = (d) => { d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 5); d.aggiungi({ catalogoId: 'ammorbidente' }, 'lavanderia', 1); };
const impronteInCache = (p) => p.evaluate(async () => { if (!await caches.has('hm-file')) return []; return (await (await caches.open('hm-file')).keys()).map((q) => q.url.split('/').pop()); });
const uniche = (o) => new Set(Object.values(o));
async function attendi(f, cosa, ms = 25000) { const fine = Date.now() + ms; while (!await f()) { if (Date.now() > fine) assert.fail(`tempo scaduto: ${cosa}`); await pausa(100); } }
const completa = (p, e) => attendi(async () => { const c = new Set(await impronteInCache(p)); return [...uniche(e.guscio), ...uniche(e.disegni)].every((x) => c.has(x)); }, 'tutti i file in cache');
const apri = (cartella) => apriHM({ cartella, dati: conMele, contesto: { serviceWorkers: 'allow' } });
async function riapri(hm) {
  const p = await hm.contesto.newPage();
  p.on('pageerror', (e) => hm.errori.push(String(e))); p.on('console', (m) => m.type() === 'error' && hm.errori.push(m.text()));
  await p.goto(hm.url); await p.waitForSelector('.barra__voce[aria-current]');
  return p;
}

test('T12 T58 T64 DAT-1 DAT-2 DAT-5 DES-11 QUA-1: installabile, poi tutto funziona in modalità aereo', async () => {
  const hm = await apri(uno);
  try {
    const richieste = []; hm.contesto.on('request', (r) => richieste.push(r.url()));
    await completa(hm.pagina, elenco);
    const cdp = await hm.contesto.newCDPSession(hm.pagina);
    const m = await cdp.send('Page.getAppManifest');
    assert.deepEqual(m.errors, []);
    const manifest = JSON.parse(m.data);
    assert.equal(manifest.name, 'Home Management'); assert.equal(manifest.display, 'standalone'); assert.equal(manifest.orientation, undefined);
    assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter((e) => e.errorId !== 'in-incognito'), []);
    for (const i of [...manifest.icons, { src: 'icone/icona-180.png', sizes: '180x180' }]) {
      const png = readFileSync(join(uno, i.src)); assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes);
    }
    await hm.pagina.close();
    await hm.contesto.setOffline(true);
    const p = await riapri(hm);
    assert.equal((await datiSalvati(p)).prodotti[0].quantita, 5);
    await p.waitForFunction(() => { const i = document.querySelector('.posto img'); return i?.complete && i.naturalWidth > 0; });
    assert.ok(await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length >= 2), 'caratteri dalla copia locale');
    await p.evaluate(`import('${hm.url}js/dati.js').then((d) => d.consuma(d.prodottiDi('frigorifero')[0].id, 1))`);
    assert.equal((await datiSalvati(p)).prodotti[0].quantita, 4);
    for (const v of ['dispensa', 'bagno', 'lavanderia', 'lista']) await p.locator(`[data-pannello=${v}].barra__voce`).click();
    // Un disegno mai mostrato e il PDF, caricato solo ora
    assert.ok(await p.evaluate(async () => (await fetch('img/p/zucchina.webp')).ok));
    await p.getByRole('button', { name: 'Impostazioni', exact: true }).click(); await p.getByRole('button', { name: 'Esporta PDF' }).click();
    const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Scarica' }).click()]);
    assert.match(d.suggestedFilename(), /\.pdf$/);
    assert.deepEqual(hm.errori, []);
    assert.deepEqual(richieste.filter((u) => !u.startsWith(hm.url) && !u.startsWith(`blob:${new URL(hm.url).origin}`)), [], 'nessuna richiesta ad altri siti');
  } finally { await hm.chiudi(); }
});

test('DAT-2: un disegno mancante non blocca l’app; i disegni riprendono da dove erano arrivati', async () => {
  const cartella = join(temp, 'bucata'); cpSync(uno, cartella, { recursive: true });
  const via = Object.keys(elenco.disegni).at(-1); const copia = readFileSync(join(cartella, via)); unlinkSync(join(cartella, via));
  const hm = await apri(cartella);
  try {
    const totale = new Set([...uniche(elenco.guscio), ...uniche(elenco.disegni)]).size;
    await attendi(async () => new Set(await impronteInCache(hm.pagina)).size >= totale - 1, 'tutti tranne uno');
    writeFileSync(join(cartella, via), copia);
    await hm.pagina.evaluate(() => dispatchEvent(new Event('online')));
    await completa(hm.pagina, elenco);
  } finally { await hm.chiudi(); }
});

test('DAT-2: aggiornamento alla riapertura, solo i file cambiati, dati intatti e mai versioni miste', async () => {
  const hm = await apri(vecchia);
  try {
    await completa(hm.pagina, elenco);
    const nuova = join(temp, 'app2'); cpSync(app, nuova, { recursive: true });
    appendFileSync(join(nuova, 'js/luoghi.js'), '\nglobalThis.VERSIONE_DI_PROVA = 2;\n');
    const via = Object.keys(elenco.disegni)[0]; cpSync(join(nuova, Object.keys(elenco.disegni)[1]), join(nuova, via));
    writeFileSync(join(nuova, 'img/p/nuovo.webp'), readFileSync(join(nuova, 'icone/icona-192.png')));
    const elenco2 = await pubblica({ da: nuova, a: vecchia });
    const scaricati = []; hm.contesto.on('request', (r) => { if (r.serviceWorker()) scaricati.push(r.url().slice(hm.url.length).split('?')[0]); });
    // Ricarica: trova la versione nuova ma resta su quella vecchia, tutta intera
    await hm.pagina.reload(); await hm.pagina.waitForSelector('.barra__voce[aria-current]');
    assert.equal(await hm.pagina.evaluate(() => globalThis.VERSIONE_DI_PROVA), undefined);
    await attendi(() => hm.pagina.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting), 'versione nuova in attesa');
    await completa(hm.pagina, elenco2);
    assert.ok((await impronteInCache(hm.pagina)).includes(elenco.guscio['js/luoghi.js']), 'la versione in uso conserva i suoi file');
    assert.equal(await hm.pagina.evaluate(async () => (await (await fetch('js/luoghi.js')).text()).includes('VERSIONE_DI_PROVA')), false);
    assert.deepEqual([...new Set(scaricati)].filter((x) => !['sw.js', 'js/luoghi.js', 'img/p/nuovo.webp'].includes(x)), [], 'solo i file cambiati');
    await hm.pagina.close(); await pausa(500);
    await hm.contesto.setOffline(true);
    const p = await riapri(hm);
    assert.equal(await p.evaluate(() => globalThis.VERSIONE_DI_PROVA), 2);
    assert.equal((await datiSalvati(p)).prodotti[0].quantita, 5);
    await attendi(async () => !(await impronteInCache(p)).includes(elenco.guscio['js/luoghi.js']), 'pulizia dei file vecchi');
    assert.deepEqual(hm.errori, []);
  } finally { await hm.chiudi(); }
});

test('DAT-2: pubblicazione a metà (elenco nuovo, file vecchi): l’aggiornamento non si installa', async () => {
  const cartella = join(temp, 'meta'); cpSync(uno, cartella, { recursive: true });
  const hm = await apri(cartella);
  try {
    await completa(hm.pagina, elenco);
    const sw = join(cartella, 'sw.js'); writeFileSync(sw, readFileSync(sw, 'utf8').replace(elenco.guscio['js/ui.js'], '0'.repeat(16)));
    await hm.pagina.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const finito = new Promise((ok) => { r.addEventListener('updatefound', () => { const n = r.installing; n.addEventListener('statechange', () => ok(n.state)); }); }); r.update().catch(() => {}); return finito; }).then((s) => assert.equal(s, 'redundant'));
    await hm.pagina.reload(); await hm.pagina.waitForSelector('.barra__voce[aria-current]');
  } finally { await hm.chiudi(); }
});

test('in sviluppo il service worker non si registra', async () => {
  const hm = await apri(app);
  try { await pausa(500); assert.equal(await hm.pagina.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0); assert.deepEqual(hm.errori, []); } finally { await hm.chiudi(); }
});
