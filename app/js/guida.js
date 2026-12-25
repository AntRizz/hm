// Guida: suggerimenti sopra l'app vera, un punto alla volta. Alla prima apertura e da Impostazioni (testi di Anto, DECISIONI.md).
import { disegno } from './illustrazione.js';
import { voceDiCatalogo } from './dati.js';
import { contatore, el, icona, pulsante, pulsanteIcona, riduciMovimento } from './ui.js';

const BORDO = 6; // px tra ciò che si indica e il suo contorno
const DISTANZA = 16; // px tra contorno e riquadro del testo
const trova = (s) => document.querySelector(s);
const pannello = (id) => trova(`.pannello[data-pannello="${id}"]`);

// `indica` restituisce gli elementi da mettere in luce. `esempi(metti)` aggiunge gli esempi che servono se l'app è vuota:
// stanno solo dentro la guida, mai nei dati.
const PASSI = [
  { titolo: 'Da qui puoi gestire la tua casa', testo: 'Frigo, dispensa, bagno e lavanderia. Tocca per passare da uno all’altro.', pannello: 'frigorifero',
    indica: () => [...document.querySelectorAll('.barra__voce:not([data-pannello="lista"])')], insieme: true },
  { titolo: 'Hai fatto la spesa?', testo: 'Tocca qui e scegli il prodotto. Se non c’è, lo crei tu.', pannello: 'frigorifero',
    indica: () => [pannello('frigorifero').querySelector('.striscia > .pulsante')] },
  { titolo: 'Hai usato qualcosa?', testo: 'Tocca il prodotto, scegli quanti e premi “Consuma”. Ne hai usato solo uno? Tienilo premuto e trascinalo in basso.', pannello: 'frigorifero',
    indica: (esempi) => esempi.length === 2 ? esempi : [primoInVista(), ...esempi], esempi: esempiConsumo },
  { titolo: 'È finito? Va in lista spesa', testo: 'Ci arriva da solo.', pannello: 'frigorifero',
    indica: () => [trova('.barra__voce[data-pannello="lista"]')] },
  { titolo: 'Comprato!', testo: 'Tocca il cerchio: il prodotto esce dalla lista e torna al suo posto in casa.', pannello: 'lista',
    indica: (esempi) => [(esempi[0] ?? pannello('lista')).querySelector('.voce__cerchio')], tondo: true, esempi: esempioVoce },
  { titolo: 'Va qualcun altro a fare la spesa?', testo: 'Se anche l’altra persona ha l’app, mandale la lista con un messaggio.', pannello: 'lista',
    indica: (esempi) => [(esempi.at(-1) ?? pannello('lista')).querySelector('.striscia .pulsante + .pulsante, .pulsante + .pulsante')], esempi: esempioCondividi },
  { titolo: 'Hai ricevuto una lista?', testo: 'Copia il messaggio e incollalo in “Importa un testo”. Da qui crei anche il PDF. Cambi telefono? Salva una copia dei dati e ripristinala su quello nuovo. Qui ritrovi anche questa guida.', pannello: 'lista',
    indica: () => [trova('.testata .pulsante-icona .icona')], tondo: true },
];

// ---------- esempi ----------
const LATTE = { catalogoId: 'latte-intero' };
/** Primo prodotto tutto visibile sulle mensole, se c'è. */
function primoInVista() {
  const v = pannello('frigorifero').querySelector('.vista').getBoundingClientRect();
  return [...pannello('frigorifero').querySelectorAll('.posto[data-id]')].find((p) => p.getBoundingClientRect().top >= v.top - 1);
}
function esempiConsumo(metti) {
  const p = pannello('frigorifero');
  if (!primoInVista()) {
    const posto = p.querySelector('.mensola__posti').firstElementChild.getBoundingClientRect();
    const nome = p.querySelector('.mensola__nomi').firstElementChild.getBoundingClientRect();
    metti(posto, el('div', { class: 'posto guida__prodotto' }, el('span', { class: 'posto__disegno' }, disegno(LATTE)),
      el('span', { class: 'targa', stile: { top: `${nome.top - posto.top}px` } }, el('b', { class: 'targa__quantita', testo: '3' }), el('span', { class: 'targa__nome', testo: voceDiCatalogo(LATTE.catalogoId).nome }))),
    nome.bottom - posto.top);
  }
  metti(p.querySelector('.striscia').getBoundingClientRect(), el('div', { class: 'striscia' }, contatore({ valore: 2, max: 3, modificabile: false }), pulsante({ testo: 'Consuma', tipo: 'primario' }), pulsanteIcona({ icona: 'pencil', etichetta: 'Modifica' })));
}
function esempioVoce(metti) {
  const p = pannello('lista');
  if (p.querySelector('.voce')) return;
  const r = p.querySelector('.lista__scorri').getBoundingClientRect();
  metti(r, el('div', { class: 'lista__scorri guida__lista' }, el('div', { class: 'lista__colonna' }, el('h2', { class: 'lista__luogo', testo: 'Frigorifero' }),
    el('div', { class: 'voce' }, el('span', { class: 'voce__spunta' }, el('span', { class: 'voce__cerchio' }, icona('check', 16))),
      el('span', { class: 'voce__apri' }, el('span', { class: 'voce__disegno' }, disegno(LATTE)), el('span', { class: 'voce__testi' }, el('span', { class: 'voce__nome', testo: voceDiCatalogo(LATTE.catalogoId).nome }))),
      el('span', { class: 'voce__numero' }, el('span', { testo: '1' }))))));
}
function esempioCondividi(metti) {
  const p = pannello('lista');
  if (p.querySelector('.voce')) return;
  esempioVoce(metti);
  metti(p.querySelector('.striscia').getBoundingClientRect(), el('div', { class: 'lista guida__striscia' }, el('div', { class: 'striscia' },
    pulsante({ testo: 'Aggiungi', icona: 'plus', tipo: 'primario', largo: true }), pulsante({ testo: 'Condividi', icona: 'share-2', largo: true }))));
}

// ---------- guida ----------
let vaiA = () => {};
/** app.js dà il modo di cambiare pannello. */
export const preparaGuida = (f) => { vaiA = f; };

/** Si chiude con "Salta", "Ho capito", Esc o Indietro, e torna al pannello di partenza. */
export function apriGuida() {
  if (trova('dialog.guida')) return;
  const partenza = trova('.barra__voce[aria-current]').dataset.pannello;
  let i = 0;
  const velo = el('div', { class: 'guida__velo' });
  const esempi = el('div', { class: 'guida__esempi', 'aria-hidden': 'true', inert: true });
  const luci = el('div', { 'aria-hidden': 'true' });
  const conta = el('p', { class: 'guida__conta' });
  const titolo = el('h2', { id: 'guida-titolo', tabindex: '-1' });
  const testo = el('p', { id: 'guida-testo' });
  const salta = pulsante({ testo: 'Salta', tipo: 'testo', onClick: () => chiudi() });
  const avanti = pulsante({ testo: 'Avanti', tipo: 'primario', onClick: () => { if (i === PASSI.length - 1) chiudi(); else { i++; mostra(); } } });
  const riquadro = el('div', { class: 'guida__riquadro' }, conta, titolo, testo, el('div', { class: 'guida__azioni' }, salta, avanti));
  const d = el('dialog', { class: 'guida', 'aria-labelledby': 'guida-titolo', 'aria-describedby': 'guida-testo' }, esempi, velo, luci, riquadro);

  function mostra() {
    const passo = PASSI[i];
    vaiA(passo.pannello);
    conta.textContent = `${i + 1} di ${PASSI.length}`;
    titolo.textContent = passo.titolo;
    testo.textContent = passo.testo;
    avanti.lastElementChild.textContent = i === PASSI.length - 1 ? 'Ho capito' : 'Avanti';
    salta.hidden = i === PASSI.length - 1;
    disponi();
    if (!riduciMovimento()) riquadro.animate([{ opacity: 0 }, { opacity: 1 }], 160);
    titolo.focus({ preventScroll: true });
  }
  function disponi() {
    const passo = PASSI[i];
    esempi.replaceChildren();
    passo.esempi?.((r, e, altezza = r.height) => {
      Object.assign(e.style, { position: 'absolute', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      e.alto = altezza;
      esempi.append(e);
    });
    const unione = (z) => ({ x: Math.min(...z.map((r) => r.x)), y: Math.min(...z.map((r) => r.y)), x2: Math.max(...z.map((r) => r.x2)), y2: Math.max(...z.map((r) => r.y2)) });
    const misura = (e) => {
      if (e.classList.contains('striscia')) return unione([...e.children].map(misura));
      const r = e.getBoundingClientRect();
      // Il nome del prodotto sta sotto il suo disegno, fuori dal pulsante
      const targa = e.dataset.id && document.querySelector(`.targa[data-id="${CSS.escape(e.dataset.id)}"]`)?.getBoundingClientRect();
      return { x: r.left, y: r.top, x2: r.right, y2: targa ? targa.bottom : r.top + (e.alto ?? r.height) };
    };
    let zone = passo.indica([...esempi.children]).map(misura);
    if (passo.insieme) zone = [unione(zone)];
    zone = zone.map((r) => ({ x: Math.max(BORDO, r.x - BORDO), y: Math.max(BORDO, r.y - BORDO), x2: Math.min(innerWidth - BORDO, r.x2 + BORDO), y2: Math.min(innerHeight - BORDO, r.y2 + BORDO) }));
    const raggio = (r) => (passo.tondo ? (r.y2 - r.y) / 2 : 16);
    velo.style.clipPath = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z ${zone.map((r) => { const q = raggio(r); const a = `a${q} ${q} 0 0 1`; const l = r.x2 - r.x - 2 * q; const h = r.y2 - r.y - 2 * q; return `M${r.x + q} ${r.y}h${l}${a} ${q} ${q}v${h}${a} ${-q} ${q}h${-l}${a} ${-q} ${-q}v${-h}${a} ${q} ${-q}Z`; }).join(' ')}")`;
    luci.replaceChildren(...zone.map((r) => el('span', { class: 'guida__luce', stile: { left: `${r.x}px`, top: `${r.y}px`, width: `${r.x2 - r.x}px`, height: `${r.y2 - r.y}px`, 'border-radius': `${raggio(r)}px` } })));
    // Il testo va nello spazio libero più alto, vicino a ciò che indica
    const righe = [...zone].sort((a, b) => a.y - b.y);
    const spazi = [{ da: 0, a: righe[0].y, vicino: 'sotto' }, ...righe.map((r, n) => ({ da: r.y2, a: righe[n + 1]?.y ?? innerHeight, vicino: 'sopra' }))];
    const s = spazi.reduce((x, y) => (y.a - y.da > x.a - x.da ? y : x));
    const alto = riquadro.offsetHeight;
    const y = s.vicino === 'sotto' ? s.a - DISTANZA - alto : s.da + DISTANZA;
    riquadro.style.top = `${Math.max(8, Math.min(y, innerHeight - alto - 8))}px`;
  }
  function chiudi() {
    removeEventListener('resize', disponi);
    d.close(); d.remove();
    vaiA(partenza);
  }
  d.addEventListener('cancel', (e) => { e.preventDefault(); chiudi(); });
  // Alcuni browser chiudono comunque alla seconda richiesta di fila
  d.addEventListener('close', () => { if (d.isConnected) chiudi(); });
  document.body.append(d);
  d.showModal();
  addEventListener('resize', disponi);
  mostra();
}
