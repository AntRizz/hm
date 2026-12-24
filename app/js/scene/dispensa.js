// Scena Dispensa (PAN-3, DES-4, DES-10): cornicione sopra, zoccolo sotto. Il resto è in css/frigo-dispensa.css.
import { el } from '../ui.js';

export const SCENA = {
  invito: { titolo: 'La dispensa è vuota', testo: 'Aggiungi il primo prodotto: lo vedrai qui.' },
  sopra: () => el('div', { class: 'dispensa__cornicione', 'aria-hidden': 'true' }),
  sotto: () => el('div', { class: 'dispensa__zoccolo', 'aria-hidden': 'true' }),
};
