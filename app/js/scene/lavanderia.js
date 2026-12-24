// Scena Lavanderia (PAN-5, DES-4, DES-10): scaffale in metallo a montanti forati sopra lavatrice e asciugatrice affiancate.
// Le due macchine sono una lo specchio dell'altra (STI-1). Il disegno sta in css/bagno-lavanderia.css.
import { el } from '../ui.js';

const macchina = () => el('span', { class: 'lav-macchina' },
  el('span', { class: 'lav-cassetto' }), el('span', { class: 'lav-manopola' }), el('span', { class: 'lav-schermo' }));

export const SCENA = {
  invito: { titolo: 'La lavanderia è vuota', testo: 'Aggiungi il primo prodotto: lo vedrai qui.' },
  sopra: () => el('div', { class: 'lav-traversa', 'aria-hidden': 'true' }),
  sotto: () => el('div', { class: 'lav-macchine', 'aria-hidden': 'true' }, macchina(), macchina()),
};
