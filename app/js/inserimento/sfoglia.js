// Catalogo: ricerca, categorie dei 4 luoghi, prodotti dell'utente (INS-1, INS-5, DES-13, LIS-8).
import { avvisoAnnullabile } from '../annullabile.js';
import { CATALOGO } from '../catalogo.js';
import { leggi, NOME_MASSIMO, normalizza, osserva, prodottiPersonali, voceDiCatalogo } from '../dati.js';
import { disegno, nomeMostrato } from '../illustrazione.js';
import { LUOGHI, luogoDi } from '../luoghi.js';
import { campoTesto, el, icona, pulsante, pulsanteIcona, riduciMovimento } from '../ui.js';
import { sceltaLuogo } from './campi.js';
import { apriModulo } from './foglio.js';
import { cerca, indicizza } from './ricerca.js';
import { apriCreazione, apriQuantita } from './scheda.js';

const MIEI = 'I tuoi prodotti';
const GRUPPO = 48; // tessere dei risultati disegnate alla volta: le altre arrivano scorrendo

const daCatalogo = CATALOGO.map((c) => ({ ...c, origine: { catalogoId: c.id }, figura: c, mostrato: nomeMostrato({ catalogoId: c.id, nome: c.nome }) }));

/** Prodotti creati o rinominati dall'utente, una volta sola per nome; quello del luogo attuale ha la precedenza. */
function dellUtente(luogo) {
  const rinominati = leggi().prodotti.filter((p) => {
    const c = voceDiCatalogo(p.catalogoId);
    return c && ![c.nome, c.completo].some((n) => normalizza(n) === normalizza(p.nome));
  });
  const visti = new Set(CATALOGO.map((c) => normalizza(c.nome)));
  return [...prodottiPersonali(), ...rinominati].sort((a, b) => (b.luogo === luogo) - (a.luogo === luogo))
    .filter((p) => !visti.has(normalizza(p.nome)) && visti.add(normalizza(p.nome)))
    .map((p) => ({ id: p.id, nome: p.nome, mostrato: p.nome, luogo: p.luogo, categoria: p.categoria, figura: p,
      origine: p.catalogoId ? { catalogoId: p.catalogoId, nome: p.nome } : { nome: p.nome, categoria: p.categoria, ill: p.ill } }));
}

/** luogo: pannello di partenza, facoltativo dalla lista. perLista: il prodotto scelto va in lista. */
export function apriAggiungi({ luogo, perLista = false } = {}) {
  const inizio = luogoDi(luogo) ? luogo : LUOGHI[0].id;
  let scheda = inizio;
  let miei; let indice; let firma;
  function leggiMiei() { miei = dellUtente(inizio); firma = JSON.stringify(miei.map((m) => [m.origine, m.luogo])); indice = indicizza([...miei, ...daCatalogo]); }
  leggiMiei();

  // ---------- tessere ----------
  function tessera(x) {
    const figura = disegno(x.figura);
    for (const i of figura.querySelectorAll('img')) i.loading = 'lazy';
    const e = el('button', { type: 'button', class: 'tessera', dataset: { prodotto: x.id }, onClick: () => scegli(x) },
      el('span', { class: 'tessera__disegno' }, figura), el('span', { class: 'tessera__nome', testo: x.mostrato }));
    e.voce = x;
    return e;
  }
  /** Quantità già presente nel luogo di partenza (dalla lista: segno di spunta su ciò che è già in lista). */
  function segna(tessere) {
    const { prodotti, lista } = leggi();
    const inLista = new Set(lista.map((v) => v.prodottoId));
    const mappa = new Map();
    for (const p of prodotti) if (perLista ? inLista.has(p.id) : p.quantita > 0) mappa.set(`${p.luogo}|${normalizza(p.nome)}`, p.quantita);
    for (const e of tessere) {
      const quanti = mappa.size ? mappa.get(`${perLista ? e.voce.luogo : inizio}|${normalizza(e.voce.nome)}`) : undefined;
      e.querySelector('.tessera__segno')?.remove();
      e.removeAttribute('aria-label');
      if (quanti === undefined) continue;
      e.append(el('span', { class: 'tessera__segno' }, perLista ? icona('check', 16) : String(quanti)));
      e.setAttribute('aria-label', `${e.voce.nome}, ${perLista ? 'già in lista' : `ne hai già ${quanti}`}`);
    }
  }
  const griglia = (voci) => { const t = voci.map(tessera); segna(t); return el('div', { class: 'tessere' }, t); };

  // ---------- sfogliare ----------
  const capitoli = el('nav', { class: 'capitoli', 'aria-label': 'Categorie' });
  const sezioni = el('div', { class: 'sezioni' });
  const trovati = el('div', { class: 'trovati', hidden: true });
  const elenco = el('div', { class: 'elenco', onScroll: () => { if (!attesa) attesa = requestAnimationFrame(segui); } }, sezioni, trovati);
  let attesa = 0; let posizione = 0;
  function mostraScheda() {
    const propri = miei.filter((m) => m.luogo === scheda);
    const gruppi = [...(propri.length ? [[MIEI, propri]] : []),
      ...luogoDi(scheda).categorie.map((c) => [c, daCatalogo.filter((x) => x.luogo === scheda && x.categoria === c)])];
    sezioni.replaceChildren(...gruppi.map(([nome, voci]) => el('section', {}, el('h3', { testo: nome }), griglia(voci))));
    capitoli.replaceChildren(...gruppi.map(([nome], i) => el('button', { type: 'button', class: 'capitolo', onClick: () => vaiAlla(i) }, el('span', { testo: nome }))));
    segui();
  }
  function vaiAlla(i) {
    elenco.scrollTop = i ? sezioni.children[i].offsetTop : 0; // subito: lo scorrimento animato di migliaia di pixel farebbe attendere
  }
  /** Evidenzia la categoria in cima all'elenco. */
  function segui() {
    attesa = 0;
    if (sezioni.hidden) { continua(); return; }
    const alto = elenco.scrollTop + 24;
    const infondo = elenco.scrollTop > 0 && elenco.scrollTop + elenco.clientHeight >= elenco.scrollHeight - 2;
    const i = infondo ? sezioni.children.length - 1 : Math.max(0, [...sezioni.children].findLastIndex((s) => s.offsetTop <= alto));
    const ora = capitoli.children[i];
    if (!ora || ora.hasAttribute('aria-current')) return;
    capitoli.querySelector('[aria-current]')?.removeAttribute('aria-current');
    ora.setAttribute('aria-current', 'true');
    capitoli.scrollTo({ left: ora.offsetLeft - (capitoli.clientWidth - ora.offsetWidth) / 2, behavior: riduciMovimento() ? 'auto' : 'smooth' });
  }
  const schede = sceltaLuogo({ valore: scheda, conIcone: false, onCambia: (l) => { scheda = l; mostraScheda(); elenco.scrollTop = 0; capitoli.scrollLeft = 0; } });

  // ---------- cercare ----------
  const ricerca = campoTesto({ etichetta: 'Cerca un prodotto', type: 'search', placeholder: 'Cerca un prodotto', enterkeyhint: 'search', maxlength: String(NOME_MASSIMO), autocorrect: 'off', spellcheck: 'false' });
  const testo = () => ricerca.campo.value.replace(/\s+/g, ' ').trim();
  const nuovo = pulsante({ testo: 'Crea', icona: 'plus', 'aria-label': 'Crea un prodotto', onClick: () => creaNuovo() });
  const svuota = pulsanteIcona({ icona: 'x', etichetta: 'Cancella la ricerca', onClick: () => { azzera(); ricerca.campo.focus(); } });
  let risultati = [];
  function continua() {
    const tessere = trovati.querySelector('.tessere');
    if (!tessere || tessere.children.length >= risultati.length || elenco.scrollTop + 2 * elenco.clientHeight < elenco.scrollHeight) return;
    const altre = risultati.slice(tessere.children.length, tessere.children.length + GRUPPO).map(tessera);
    segna(altre); tessere.append(...altre);
  }
  function mostraRicerca() {
    const q = testo();
    if (q && trovati.hidden) posizione = elenco.scrollTop;
    const tornato = !q && !trovati.hidden;
    nuovo.hidden = !!q; svuota.hidden = !ricerca.campo.value;
    for (const e of [schede, capitoli, sezioni]) e.hidden = !!q;
    trovati.hidden = !q;
    if (!q) { risultati = []; trovati.replaceChildren(); if (tornato) { elenco.scrollTop = posizione; segui(); } return; }
    risultati = cerca(indice, q, inizio);
    const tessere = griglia(risultati.slice(0, GRUPPO));
    trovati.replaceChildren(...(risultati.length ? [tessere] : [el('p', { class: 'trovati__vuoto', testo: 'Nessun prodotto con questo nome.' })]),
      pulsante({ testo: `Crea «${q}»`, icona: 'plus', tipo: risultati.length ? 'secondario' : 'primario', largo: true, onClick: () => creaNuovo() }));
    elenco.scrollTop = 0;
  }
  function azzera() { ricerca.campo.value = ''; mostraRicerca(); }
  ricerca.campo.addEventListener('input', mostraRicerca);
  ricerca.campo.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' || ev.isComposing || !testo()) return;
    ev.preventDefault();
    if (risultati.length === 1) scegli(risultati[0]); else if (!risultati.length) creaNuovo(); else ricerca.campo.blur();
  });

  // ---------- secondo passo ----------
  const scegli = (x) => completa(apriQuantita(x, { perLista }));
  const creaNuovo = () => completa(apriCreazione({ nome: testo(), luogo: trovati.hidden ? scheda : inizio, perLista }));
  /** Dopo l'aggiunta si resta nel catalogo, pronti per il prodotto successivo: chi cercava può scrivere subito. */
  async function completa(passo) {
    const esito = await passo;
    if (!esito) return;
    const cercava = !!testo();
    if (cercava) { azzera(); ricerca.campo.focus({ preventScroll: true }); }
    avvisoAnnullabile(esito.testo, esito.token);
  }

  const f = apriModulo({
    titolo: perLista ? 'Aggiungi alla lista' : 'Aggiungi prodotto', alto: true, classe: 'catalogo',
    contenuto: [el('div', { class: 'cerca' }, icona('search', 20), ricerca, nuovo, svuota), schede, capitoli, elenco],
  });
  mostraRicerca(); mostraScheda();
  const smetti = osserva(() => {
    const prima = firma;
    leggiMiei();
    if (firma !== prima) { const y = elenco.scrollTop; mostraScheda(); if (testo()) mostraRicerca(); else elenco.scrollTop = y; } else segna(elenco.querySelectorAll('.tessera'));
  });
  f.chiuso.then(smetti);
  return f.chiuso;
}
