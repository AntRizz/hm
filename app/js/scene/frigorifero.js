// Scena Frigorifero (PAN-2, DES-4, DES-10): cappello con la luce sopra, base sotto. Il resto è in css/frigo-dispensa.css.
import { el } from '../ui.js';

export const SCENA = {
  invito: { titolo: 'Il frigorifero è vuoto', testo: 'Aggiungi il primo prodotto: lo vedrai qui.' },
  sopra: () => el('div', { class: 'frigo__cielo', 'aria-hidden': 'true' }),
  sotto: () => el('div', { class: 'frigo__base', 'aria-hidden': 'true' }),
};
