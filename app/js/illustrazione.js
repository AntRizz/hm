// Disegno di un prodotto: dal catalogo (un'immagine) o personale (contenitore + simbolo). DES-2, DES-5, DES-11, INS-6.
import { voceDiCatalogo } from './dati.js';
import { FORME } from './forme.js';
import { el } from './ui.js';

const img = (src, classe) => el('img', { src, class: classe, alt: '', draggable: 'false', decoding: 'async', width: '256', height: '256' });

/** ill: {forma, colore, simbolo} */
export function disegnoPersonale({ forma, colore, simbolo }) {
  const { x, y, w } = FORME.find((f) => f.id === forma).etichetta;
  return el('span', { class: 'disegno disegno--personale' }, img(`img/forme/${forma}-${colore}.webp`, 'disegno__forma'),
    el('img', { src: `img/simboli/${simbolo}.webp`, class: 'disegno__simbolo', alt: '', draggable: 'false', stile: { left: `${x}%`, top: `${y}%`, width: `${w}%` } }));
}
/** p: prodotto di dati.js oppure voce del catalogo. Elemento quadrato: la larghezza la decide chi lo usa. */
export function disegno(p) {
  if (p.ill) return disegnoPersonale(p.ill);
  const c = p.catalogoId ? voceDiCatalogo(p.catalogoId) : p;
  return el('span', { class: 'disegno' }, img(`img/p/${c.img}.webp`, 'disegno__forma'));
}
/** Nome da mostrare sotto il disegno: le parole lunghe del catalogo possono andare a capo in sillabe (DES-13). */
export function nomeMostrato(p) {
  const c = p.catalogoId ? voceDiCatalogo(p.catalogoId) : null;
  return c?.aCapo && p.nome === c.nome ? c.aCapo : p.nome;
}
