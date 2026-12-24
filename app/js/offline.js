// Uso senza rete (DAT-2) e protezione dei dati salvati (DAT-1). Il lavoro sui file lo fa sw.js.
import { ciSonoDati, osserva } from './dati.js';

const PUBBLICATA = false; // scripts/pubblica.mjs lo mette a true: in sviluppo il service worker non si registra
const UN_ORA = 3600000;

export function registraAppOffline() {
  proteggiDati();
  if (!PUBBLICATA || !('serviceWorker' in navigator)) return;
  // Dopo il primo pannello, per non rallentare l'avvio.
  if (document.readyState === 'complete') registra(); else addEventListener('load', registra, { once: true });
}

/** Chiede al browser di non cancellare i dati per fare spazio, ma solo quando c'è qualcosa da proteggere. */
function proteggiDati() {
  const chiedi = () => navigator.storage?.persist?.().catch(() => {});
  if (ciSonoDati()) { chiedi(); return; }
  const smetti = osserva(() => { if (ciSonoDati()) { smetti(); chiedi(); } });
}

async function registra() {
  let r;
  try { r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch { return; /* si riprova alla prossima apertura */ }
  let controllo = Date.now();
  const completa = async () => {
    await scaricaDisegni(r.active);
    await scaricaDisegni(r.waiting); // la versione nuova arriva alla riapertura già completa
  };
  const segui = (sw) => sw?.addEventListener('statechange', () => { if (sw.state === 'installed' || sw.state === 'activated') completa(); });
  segui(r.installing);
  r.addEventListener('updatefound', () => segui(r.installing));
  addEventListener('online', completa);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    completa();
    if (Date.now() - controllo > UN_ORA) { controllo = Date.now(); r.update().catch(() => {}); }
  });
  completa();
}

const inCorso = new Map();
/** Fa scaricare i disegni a gruppi finché mancano. Se la rete cade si ferma e riprende da dove era arrivata. */
function scaricaDisegni(sw) {
  if (!sw) return undefined;
  if (!inCorso.has(sw)) inCorso.set(sw, (async () => {
    let prima = Infinity;
    for (;;) {
      const mancano = await chiediGruppo(sw);
      if (!mancano || mancano >= prima) return;
      prima = mancano;
    }
  })().finally(() => inCorso.delete(sw)));
  return inCorso.get(sw);
}
function chiediGruppo(sw) {
  return new Promise((ok) => {
    const c = new MessageChannel();
    const tempo = setTimeout(() => ok(0), 60000); // il browser ha fermato il service worker: si riprende più tardi
    c.port1.onmessage = (e) => { clearTimeout(tempo); ok(e.data); };
    sw.postMessage('disegni', [c.port2]);
  });
}
