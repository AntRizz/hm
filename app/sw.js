// Service worker: tiene sul dispositivo tutta l'app, così HM funziona senza rete (DAT-2).
//
// - scripts/pubblica.mjs scrive in ELENCO ogni file con la sua impronta. I file si conservano per impronta:
//   un aggiornamento scarica solo quelli cambiati.
// - L'installazione riesce solo se tutto il guscio (pagina, moduli, stili, caratteri) è arrivato e corrisponde
//   alle impronte: due versioni non si mescolano mai. I disegni arrivano dopo, a gruppi, su richiesta di offline.js.
// - Una versione nuova aspetta: si attiva alla riapertura di HM. I dati dell'utente stanno in localStorage e non si toccano.
const ELENCO = null;

const CACHE = 'hm-file';
const GRUPPO = 24;
const BASE = new URL('./', self.location).href;
const IMPRONTE = new Map(ELENCO ? [...Object.entries(ELENCO.guscio), ...Object.entries(ELENCO.disegni)] : []);
const chiave = (impronta) => `${BASE}__file/${impronta}`;

async function improntaDi(byte) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', byte));
  return [...h.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/** Scarica un file. Lo conserva solo se è proprio quello di questa versione; esatto = altrimenti è un errore. */
async function prendi(via, cache, esatto) {
  const impronta = IMPRONTE.get(via);
  const r = await fetch(`${BASE}${via}?h=${impronta}`, { cache: 'no-cache' }); // ?h= evita copie vecchie lungo la rete
  if (!r.ok) throw new Error(`${via}: ${r.status}`);
  const byte = await r.arrayBuffer();
  const nuova = () => new Response(byte, { headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream' } });
  if (await improntaDi(byte) === impronta) await cache.put(chiave(impronta), nuova());
  else if (esatto) throw new Error(`${via}: versione diversa`);
  return nuova();
}
/** Scarica i file mancanti tra quelli indicati, pochi alla volta. → quanti ne mancano ancora */
async function completa(vie, massimo, esatto) {
  const cache = await caches.open(CACHE);
  const presenti = new Set((await cache.keys()).map((q) => q.url));
  const mancano = vie.filter((v) => !presenti.has(chiave(IMPRONTE.get(v))));
  const coda = mancano.slice(0, massimo); let presi = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (coda.length) {
      try { await prendi(coda.shift(), cache, true); presi++; } catch (e) { if (esatto) throw e; if (!self.navigator.onLine) coda.length = 0; }
    }
  }));
  return mancano.length - presi;
}

self.addEventListener('install', (e) => {
  if (ELENCO) e.waitUntil(completa(Object.keys(ELENCO.guscio), Infinity, true));
  else self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  if (!ELENCO) { // versione di sviluppo: toglie di mezzo quella pubblicata eventualmente rimasta
    await caches.delete(CACHE);
    await self.registration.unregister();
    return;
  }
  const cache = await caches.open(CACHE);
  const validi = new Set([...IMPRONTE.values()].map(chiave));
  await Promise.all((await cache.keys()).filter((q) => !validi.has(q.url)).map((q) => cache.delete(q)));
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => {
  if (e.data !== 'disegni' || !ELENCO) return;
  e.waitUntil(completa(Object.keys(ELENCO.disegni), GRUPPO, false).catch(() => 0).then((n) => e.ports[0]?.postMessage(n)));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (!ELENCO || e.request.method !== 'GET' || !url.href.startsWith(BASE)) return;
  const via = decodeURIComponent(url.href.slice(BASE.length).replace(/[?#].*$/, '')) || 'index.html';
  if (!IMPRONTE.has(via)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(chiave(IMPRONTE.get(via))) ?? prendi(via, cache, false);
  })());
});
