// Secondo passo dell'aggiunta: quantità e luogo di un prodotto scelto (INS-2, INS-7, INS-8) o creato da zero (INS-6).
import { aggiungi, aggiungiNuovoALista, giaPresente, modificaVoce, NOME_MASSIMO, QUANTITA_MASSIMA, voceDi } from '../dati.js';
import { disegno, disegnoPersonale } from '../illustrazione.js';
import { luogoDi } from '../luoghi.js';
import { contatore, el, pulsante } from '../ui.js';
import { campoNome, rigaNota, sceltaAspetto, sceltaCategoria, sceltaLuogo } from './campi.js';
import { apriModulo, confermaConInvio, unaVolta } from './foglio.js';

const somma = (a, b) => Math.min(QUANTITA_MASSIMA, a + b);

/** Cosa c'è già con quel nome nel luogo, o in lista. → {quanti, nota} */
function situazione(nome, luogo, n, perLista) {
  const p = nome.trim() ? giaPresente(nome, luogo) : null;
  const quanti = (perLista ? p && voceDi(p.id)?.quantita : p?.quantita) || 0;
  if (!quanti) return { quanti, nota: '' };
  return { quanti, nota: `${perLista ? `In lista ce ne sono già ${quanti}` : `Ne hai già ${quanti}`}: diventeranno ${somma(quanti, n)}.`.replace('ce ne sono già 1:', 'ce n’è già 1:') };
}
/** Scrive nei dati. → {testo, token} per l'avviso con "Annulla". */
function registra(origine, nome, luogo, n, perLista) {
  const { quanti } = situazione(nome, luogo, n, perLista);
  const totale = somma(quanti, n);
  if (!perLista) return { testo: `${nome}: ${totale} ${luogoDi(luogo).in}`, token: aggiungi(origine, luogo, n).token };
  // LIS-7: se la voce c'è già si somma lì, senza doppioni
  const { token } = quanti ? modificaVoce(voceDi(giaPresente(nome, luogo).id).id, { quantita: totale }) : aggiungiNuovoALista(origine, luogo, n);
  return { testo: `${nome}: ${totale} in lista`, token };
}
const testoAzione = (perLista) => (perLista ? 'Aggiungi alla lista' : 'Aggiungi');

/** scelto: {origine, nome, luogo, figura} dove figura è ciò che accetta disegno(). → Promise<{testo, token} | undefined> */
export function apriQuantita(scelto, { perLista }) {
  const nota = rigaNota();
  const quanti = contatore({ onCambia: aggiorna });
  const luogo = sceltaLuogo({ valore: scelto.luogo, onCambia: aggiorna });
  function aggiorna() { nota.textContent = situazione(scelto.nome, luogo.valore, quanti.valore, perLista).nota; }
  aggiorna();
  const f = apriModulo({
    titolo: scelto.nome, classe: 'modulo--quantita',
    contenuto: [el('div', { class: 'anteprima' }, disegno(scelto.figura)), quanti, luogo, nota],
    azioni: [pulsante({ testo: testoAzione(perLista), tipo: 'primario', largo: true, onClick: unaVolta(() => f.chiudi(registra(scelto.origine, scelto.nome, luogo.valore, quanti.valore, perLista))) })],
  });
  return f.chiuso;
}

/** INS-6. nome e luogo: valori di partenza. → Promise<{testo, token} | undefined> */
export function apriCreazione({ nome: iniziale = '', luogo: partenza, perLista }) {
  const nota = rigaNota();
  const nome = campoNome(iniziale.slice(0, NOME_MASSIMO));
  const figura = el('div', { class: 'anteprima' });
  const aspetto = sceltaAspetto(null, mostra);
  const categoria = sceltaCategoria(partenza);
  const luogo = sceltaLuogo({ valore: partenza, onCambia: (l) => { categoria.ordina(l); aggiorna(); } });
  const quanti = contatore({ onCambia: aggiorna });
  function mostra(ill) { figura.replaceChildren(disegnoPersonale(ill)); }
  function aggiorna() {
    const gia = nome.campo.value.trim() && giaPresente(nome.campo.value, luogo.valore);
    // Un prodotto con lo stesso nome conserva il disegno che ha: meglio dirlo prima
    nota.textContent = situazione(nome.campo.value, luogo.valore, quanti.valore, perLista).nota || (gia && (gia.catalogoId || gia.quantita > 0) ? 'Lo conosci già: resta il suo disegno.' : '');
  }
  mostra(aspetto.valore()); aggiorna();
  nome.campo.addEventListener('input', aggiorna);
  const conferma = unaVolta(() => {
    const n = nome.campo.value.replace(/\s+/g, ' ').trim();
    if (!n) { nome.errore('Scrivi il nome'); nome.campo.focus(); return false; }
    f.chiudi(registra({ nome: n, categoria: categoria.valore, ill: aspetto.valore() }, n, luogo.valore, quanti.valore, perLista));
  });
  const f = apriModulo({
    titolo: 'Nuovo prodotto', classe: 'modulo--aspetto', alto: true,
    contenuto: [el('div', { class: 'identita' }, figura, nome), ...aspetto.elementi, categoria, luogo, el('div', { class: 'riga-quantita' }, el('span', { class: 'campo__etichetta', testo: 'Quantità' }), quanti)],
    azioni: [nota, pulsante({ testo: testoAzione(perLista), tipo: 'primario', largo: true, onClick: conferma })],
  });
  confermaConInvio(nome.campo, () => nome.campo.blur());
  return f.chiuso;
}
