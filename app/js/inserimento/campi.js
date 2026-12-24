// Scelte usate per creare e modificare un prodotto: luogo, aspetto, categoria (INS-6, INS-7, INS-9).
import { NOME_MASSIMO } from '../dati.js';
import { COLORI, FORME, SIMBOLI } from '../forme.js';
import { disegnoPersonale } from '../illustrazione.js';
import { ALTRO, LUOGHI } from '../luoghi.js';
import { campoTesto, el, icona } from '../ui.js';

let conta = 0;
/**
 * Scelta di una sola opzione: pulsanti radio veri, usabili anche da tastiera e lettori di schermo.
 * opzioni: [{id, nome, contenuto}]. Restituisce l'elemento con .valore.
 */
export function scelta({ etichetta, titolo = false, classe, opzioni, valore, onCambia }) {
  const gruppo = `scelta-${++conta}`;
  const e = el('div', { class: `scelta ${classe}`, role: 'radiogroup', 'aria-label': etichetta },
    titolo && el('span', { class: 'campo__etichetta', 'aria-hidden': 'true', testo: etichetta }),
    el('div', { class: 'scelta__opzioni' }, opzioni.map((o) => el('label', { class: 'opzione' },
      el('input', { type: 'radio', name: gruppo, value: o.id, 'aria-label': o.nome, checked: o.id === valore, onChange: () => { valore = o.id; onCambia?.(valore); } }), o.contenuto))));
  Object.defineProperty(e, 'valore', { get: () => valore });
  /** Nelle file che scorrono di lato, porta in vista l'opzione scelta. Da chiamare a foglio aperto. */
  e.scopri = () => {
    const fila = e.lastChild; const o = fila.querySelector(':checked')?.parentElement;
    if (o) fila.scrollLeft = o.offsetLeft - fila.offsetLeft - (fila.clientWidth - o.offsetWidth) / 2;
  };
  return e;
}

/** I 4 luoghi, a un tocco. conIcone: false = solo testo, per passare da un luogo all'altro nel catalogo. */
export const sceltaLuogo = ({ valore, onCambia, conIcone = true }) => scelta({
  etichetta: 'Luogo', classe: `scelta--luogo${conIcone ? '' : ' scelta--schede'}`, valore, onCambia,
  opzioni: LUOGHI.map((l) => ({ id: l.id, nome: l.nome, contenuto: [conIcone && icona(l.icona), el('span', { testo: l.nomeBreve })] })),
});

export const campoNome = (valore = '') => campoTesto({ etichetta: 'Nome', valore, maxlength: String(NOME_MASSIMO), enterkeyhint: 'done', autocapitalize: 'sentences' });

/** Forma, colore e simbolo. onCambia riceve l'illustrazione completa. → {elementi, valore} */
export function sceltaAspetto(iniziale, onCambia) {
  const ill = { ...(iniziale ?? { forma: FORME[0].id, colore: COLORI[0].id, simbolo: SIMBOLI[0].id }) };
  const forme = FORME.map((f) => ({ id: f.id, nome: f.nome, contenuto: el('span', { class: 'opzione__disegno' }) }));
  const mostraForme = () => forme.forEach((f) => f.contenuto.replaceChildren(disegnoPersonale({ ...ill, forma: f.id })));
  const cambia = (campo) => (x) => { ill[campo] = x; if (campo !== 'forma') mostraForme(); onCambia({ ...ill }); };
  mostraForme();
  return {
    valore: () => ({ ...ill }),
    elementi: [
      scelta({ etichetta: 'Forma', titolo: true, classe: 'scelta--forma', opzioni: forme, valore: ill.forma, onCambia: cambia('forma') }),
      scelta({ etichetta: 'Colore', titolo: true, classe: 'scelta--colore', valore: ill.colore, onCambia: cambia('colore'),
        opzioni: COLORI.map((c) => ({ id: c.id, nome: c.nome, contenuto: el('span', { class: 'opzione__colore', stile: { '--tinta': c.hex } }) })) }),
      scelta({ etichetta: 'Simbolo', titolo: true, classe: 'scelta--simbolo', valore: ill.simbolo, onCambia: cambia('simbolo'),
        opzioni: SIMBOLI.map((s) => ({ id: s.id, nome: s.nome, contenuto: el('img', { src: `img/simboli/${s.id}.webp`, alt: '', width: '32', height: '32', draggable: 'false' }) })) }),
    ],
  };
}

/** Categoria: "Altri prodotti", poi quelle del luogo, poi le altre. → elemento con .valore e .ordina(luogo) */
export function sceltaCategoria(luogo, valore = ALTRO) {
  const id = `categoria-${++conta}`;
  const lista = el('select', { id, class: 'campo__input' });
  const e = el('div', { class: 'campo campo--scelta' }, el('label', { class: 'campo__etichetta', for: id, testo: 'Categoria' }), lista, icona('chevron-down', 20));
  const voce = (c) => el('option', { value: c, testo: c });
  e.ordina = (primo) => {
    const scelto = lista.value || valore;
    const gruppi = [...LUOGHI].sort((a, b) => (b.id === primo) - (a.id === primo));
    lista.replaceChildren(voce(ALTRO), ...gruppi.map((l) => el('optgroup', { label: l.nome }, l.categorie.map(voce))));
    lista.value = scelto;
  };
  e.ordina(luogo);
  Object.defineProperty(e, 'valore', { get: () => lista.value });
  return e;
}
/** Riga che avvisa di una somma o di un'unione prima di confermare. Occupa sempre il suo spazio. */
export const rigaNota = () => el('p', { class: 'nota-somma', 'aria-live': 'polite' });
