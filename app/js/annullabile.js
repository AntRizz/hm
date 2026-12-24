// Avviso con "Annulla" per 5 secondi, comune a consumo, lista ed eliminazione (CON-9).
import { annulla, osserva, puoAnnullare } from './dati.js';
import { avviso } from './ui.js';

/** testo: cosa è successo. token: quello restituito dalla funzione di dati.js. onAnnullato: facoltativa. */
export function avvisoAnnullabile(testo, token, onAnnullato) {
  const a = avviso(testo, { azione: 'Annulla', onAzione: () => { smetti(); if (annulla(token)) onAnnullato?.(); } });
  // Un'altra modifica rende vecchio il token: l'avviso si chiude invece di offrire un comando che non funziona.
  const smetti = osserva(() => { if (!puoAnnullare(token)) { smetti(); a.chiudi(); } });
  return a;
}
