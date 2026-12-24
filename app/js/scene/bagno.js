// Scena Bagno (PAN-4, DES-4, DES-10): parete di piastrelle, mensole in vetro, lampada da specchio in alto e asciugamani in basso.
// Il disegno sta in css/bagno-lavanderia.css; qui solo gli elementi fermi, simmetrici e senza significato per i lettori di schermo.
import { el } from '../ui.js';

export const SCENA = {
  invito: { titolo: 'Il bagno è vuoto', testo: 'Aggiungi il primo prodotto: lo vedrai qui.' },
  sopra: () => el('div', { class: 'bagno-lampada', 'aria-hidden': 'true' }),
  sotto: () => el('div', { class: 'bagno-asta', 'aria-hidden': 'true' },
    el('span', { class: 'bagno-telo' }), el('span', { class: 'bagno-telo' })),
};
