// Consumo di un prodotto: trascinamento sulla zona in basso e avviso con Annulla (CON-1..CON-9, DES-7).
import { avvisoAnnullabile } from './annullabile.js';
import { consuma, prodotto } from './dati.js';
import { luogoDi } from './luoghi.js';
import { el, icona, riduciMovimento } from './ui.js';

const ICONA = { tavola: 'utensils', casa: 'house' };
const STACCO = 160; // ms: dal ripiano a sopra il dito
const RITORNO = 240; // ms
const ARMA = 24; // px da percorrere prima che la zona conti: una pressione sull'ultima mensola non consuma

/** Consuma n unità e offre "Annulla" per 5 secondi (CON-9). Le frasi valgono per ogni genere e numero. */
export function consumaConAvviso(id, n) {
  const { nome } = prodotto(id);
  const { consumate, finito, token } = consuma(id, n);
  avvisoAnnullabile(finito ? `Finito, è nella lista: ${nome}` : `Consumato: ${nome}, ${consumate}`, token);
}

/**
 * Stacca il disegno dalla mensola e fa entrare la zona di consumo.
 * Restituisce {n, muovi(x, y), rilascia(x, y) → true se va consumato, annulla()}.
 */
export function iniziaTrascinamento({ luogo, id, posto, n, x, y }) {
  const origine = posto.querySelector('.disegno');
  const r = origine.getBoundingClientRect();
  const lato = r.width;
  const cerchio = el('div', { class: 'consumo__cerchio' }, icona(ICONA[luogoDi(luogo).consumo], 40), el('span', { testo: `Consuma ${n}` }));
  const zona = el('div', { class: 'consumo', 'aria-hidden': 'true' }, cerchio);
  const disegno = el('div', { class: 'trascinato', 'aria-hidden': 'true', dataset: { id }, stile: { width: `${lato}px`, height: `${lato}px` } },
    origine.cloneNode(true), n > 1 && el('b', { class: 'trascinato__numero', testo: String(n) }));
  document.body.append(zona, disegno);
  document.body.classList.add('trascinamento');
  posto.classList.add('posto--staccato');
  const raggio = cerchio.offsetWidth / 2;
  const centro = { x: cerchio.offsetLeft + raggio, y: cerchio.offsetTop + raggio };
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12); // senza un tocco precedente il browser la rifiuta

  // Il disegno passa dalla mensola a un po' sopra il dito, poi lo segue
  const da = { x: r.left + lato / 2 - x, y: r.top + lato / 2 - y };
  const a = { x: 0, y: -Math.min(lato / 2 + 16, 96) };
  const partenza = { x, y };
  const inizio = performance.now();
  let armata = false; let dentro = false; let richiesto = 0;
  let qui = { x: 0, y: 0 }; // centro del disegno

  const trasforma = (cx, cy, scala) => `translate3d(${cx - lato / 2}px,${cy - lato / 2}px,0) scale(${scala})`;
  function calcola(ora) {
    const t = riduciMovimento() ? 1 : Math.min(1, Math.max(0, (ora - inizio) / STACCO));
    const f = 1 - (1 - t) ** 3;
    qui = { x: x + da.x + (a.x - da.x) * f, y: y + da.y + (a.y - da.y) * f, scala: 1 + 0.08 * f };
    armata ||= Math.hypot(x - partenza.x, y - partenza.y) > ARMA;
    const tocca = (px, py) => Math.hypot(px - centro.x, py - centro.y) <= raggio;
    dentro = armata && (tocca(x, y) || tocca(qui.x, qui.y));
    return t;
  }
  function fotogramma(ora) {
    richiesto = 0;
    const t = calcola(ora);
    disegno.style.transform = trasforma(qui.x, qui.y, qui.scala);
    cerchio.classList.toggle('consumo__cerchio--raggiunto', dentro);
    if (t < 1) chiedi();
  }
  const chiedi = () => { richiesto ||= requestAnimationFrame(fotogramma); };
  fotogramma(inizio);

  function chiudi(arrivo, opacita, durata) {
    cancelAnimationFrame(richiesto);
    document.body.classList.remove('trascinamento');
    zona.classList.add('consumo--esce');
    if (riduciMovimento()) durata = 1;
    const moto = disegno.animate([{ transform: disegno.style.transform, opacity: 1 }, { transform: arrivo, opacity: opacita }], { duration: durata, easing: 'cubic-bezier(.2, 0, 0, 1)', fill: 'forwards' });
    const fine = () => { disegno.remove(); posto.classList.remove('posto--staccato'); };
    moto.finished.then(fine, fine);
    setTimeout(() => zona.remove(), durata);
  }
  /** CON-8: torna al suo posto. */
  function torna() {
    const p = origine.getBoundingClientRect(); // la mensola può essere stata ridimensionata
    chiudi(trasforma(p.left + p.width / 2, p.top + p.height / 2, 1), 1, RITORNO);
  }
  return {
    n,
    muovi(nx, ny) { x = nx; y = ny; chiedi(); },
    rilascia(nx, ny) {
      x = nx; y = ny;
      calcola(performance.now());
      cerchio.classList.toggle('consumo__cerchio--raggiunto', dentro);
      if (!dentro) { torna(); return false; }
      posto.classList.remove('posto--staccato');
      chiudi(trasforma(centro.x, centro.y - raggio / 2, 0.4), 0, 200);
      return true;
    },
    annulla: torna,
  };
}
