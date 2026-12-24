// PROVVISORIO (thread 2 lo sostituisce): mostra le mensole senza scorrimento né trascinamento.
import { osserva, prodottiDi } from './dati.js';
import { disponi } from './disposizione.js';
import { disegno, nomeMostrato } from './illustrazione.js';
import { apriAggiungi } from './inserimento.js';
import { el, pulsante } from './ui.js';

export function creaPannelloLuogo(luogo, scena) {
  const nastro = el('ul', { class: 'nastro' });
  const invito = el('div', { class: 'invito' }, el('h2', { testo: scena.invito.titolo }), el('p', { testo: scena.invito.testo }));
  const vista = el('div', { class: 'vista' }, nastro, invito);
  const mobile = el('div', { class: 'mobile' }, scena.sopra?.(), vista, scena.sotto?.());
  const elemento = el('section', { class: `luogo luogo--${luogo}` }, el('div', { class: 'spazio' }, mobile),
    el('div', { class: 'striscia' }, pulsante({ testo: 'Aggiungi prodotto', icona: 'plus', tipo: 'primario', largo: true, onClick: () => apriAggiungi({ luogo }) })));
  function disegna() {
    const prodotti = prodottiDi(luogo);
    invito.hidden = prodotti.length > 0;
    nastro.replaceChildren(...disponi(luogo, prodotti).map((riga) => el('li', { class: `mensola mensola--${riga.zona}` },
      el('div', { class: 'mensola__posti' }, [0, 1, 2, 3].map((i) => {
        const p = riga.prodotti[i];
        return p ? el('button', { type: 'button', class: 'posto', dataset: { id: p.id } }, el('span', { class: 'posto__disegno' }, disegno(p))) : el('span', { class: 'posto posto--vuoto' });
      })),
      el('div', { class: 'mensola__piano' }),
      el('div', { class: 'mensola__nomi' }, [0, 1, 2, 3].map((i) => {
        const p = riga.prodotti[i];
        return el('span', { class: 'targa' }, p && el('b', { class: 'targa__quantita', testo: String(p.quantita) }), p && el('span', { class: 'targa__nome', testo: nomeMostrato(p) }));
      })))));
  }
  osserva(disegna); disegna();
  return { elemento, mostra() {}, nascondi() {} };
}
