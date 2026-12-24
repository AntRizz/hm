// Strumenti comuni delle prove: browser che simula un telefono Android, con tocchi veri inviati via CDP.
import { createRequire } from 'node:module';
import { avviaServer } from '../scripts/server.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
export const TELEFONO = { width: 360, height: 740 };
export const TABLET = { width: 1032, height: 1376 };

/**
 * Apre HM in un contesto nuovo e vuoto.
 * dati: funzione eseguita nella pagina prima dell'uso, riceve il modulo dati.js; es. (d) => { d.aggiungi({catalogoId:'mela-rossa'}, 'frigorifero', 5); }
 * cartella: app/ o, per provare una versione pubblicata, HM_APP=<cartella>.
 * → {pagina, contesto, browser, url, errori, chiudi}
 */
export async function apriHM({ schermo = TELEFONO, dati, primoAvvio = false, cartella = process.env.HM_APP ?? 'app', contesto: opzioni = {}, pannello } = {}) {
  const server = await avviaServer(0, cartella);
  const browser = await chromium.launch();
  const contesto = await browser.newContext({ viewport: schermo, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'it-IT', serviceWorkers: 'block', ...opzioni });
  const pagina = await contesto.newPage();
  const errori = [];
  pagina.on('pageerror', (e) => errori.push(String(e)));
  pagina.on('console', (m) => m.type() === 'error' && errori.push(m.text()));
  await pagina.goto(server.url);
  await pagina.waitForSelector('.barra__voce[aria-current]');
  if (!primoAvvio) {
    // Come testo, perché la protezione CSP della pagina vieta eval
    await pagina.evaluate(`(async () => { const d = await import('${server.url}js/dati.js'); d.impostaCasa('');
      await (${dati?.toString() ?? '() => {}'})(d); const p = ${JSON.stringify(pannello ?? null)}; if (p) d.salvaVista({ pannello: p }); })()`);
    await pagina.reload();
    await pagina.waitForSelector('.barra__voce[aria-current]');
  }
  await pagina.evaluate(() => document.fonts.ready);
  return { pagina, contesto, browser, url: server.url, errori, chiudi: async () => { await browser.close(); await server.chiudi(); } };
}
/** Legge lo stato salvato sul dispositivo. */
export const datiSalvati = (pagina) => pagina.evaluate(() => JSON.parse(localStorage.getItem('hm.dati')));

/** Dito: await d.giu(x,y); await d.muovi(x,y,{ms,passi}); await d.su(). Tocchi reali del browser. */
export async function dito(pagina) {
  const cdp = await pagina.context().newCDPSession(pagina);
  let qui = [0, 0];
  const invia = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] });
  return {
    async giu(x, y) { qui = [x, y]; await invia('touchStart', qui); },
    async muovi(x, y, { ms = 100, passi = 8 } = {}) {
      const da = qui;
      for (let i = 1; i <= passi; i++) {
        qui = [da[0] + (x - da[0]) * i / passi, da[1] + (y - da[1]) * i / passi];
        await invia('touchMove', qui);
        await new Promise((r) => setTimeout(r, ms / passi));
      }
    },
    async su() { await invia('touchEnd'); },
    async annulla() { await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); },
  };
}
/** Tocca un elemento con il dito, nel punto in cui si trova quando è fermo. d: dito(). */
export async function tocca(d, loc) {
  await loc.waitFor(); await loc.scrollIntoViewIfNeeded();
  let prima; let ora = await loc.boundingBox();
  do { prima = ora; await pausa(50); ora = await loc.boundingBox(); } while (JSON.stringify(prima) !== JSON.stringify(ora));
  await d.giu(ora.x + ora.width / 2, ora.y + ora.height / 2); await d.su();
}
export const centro = async (loc) => { const r = await loc.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
export const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
