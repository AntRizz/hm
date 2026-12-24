// Correzione, messa in lista ed eliminazione di un prodotto (INS-9, INS-10, LIS-8).
import { avvisoAnnullabile } from '../annullabile.js';
import { aggiungiALista, eliminaProdotto, giaPresente, modificaProdotto, osserva, prodotto, QUANTITA_MASSIMA, voceDi } from '../dati.js';
import { disegno } from '../illustrazione.js';
import { luogoDi } from '../luoghi.js';
import { contatore, el, icona, pulsante } from '../ui.js';
import { campoNome, rigaNota, sceltaAspetto, sceltaCategoria, sceltaLuogo } from './campi.js';
import { apriModulo, confermaConInvio, unaVolta } from './foglio.js';

export async function apriModifica(prodottoId) {
  const p = prodotto(prodottoId);
  if (!p) return;
  const prima = { nome: p.nome, luogo: p.luogo, quantita: Math.max(1, p.quantita), categoria: p.categoria, ill: p.ill };
  const personale = !p.catalogoId;
  const nota = rigaNota();
  const figura = el('div', { class: 'anteprima' }, disegno(p));
  const nome = campoNome(p.nome);
  const quanti = contatore({ valore: prima.quantita, onCambia: aggiorna });
  const aspetto = personale ? sceltaAspetto(p.ill, (ill) => figura.replaceChildren(disegno({ ill }))) : null;
  const categoria = personale ? sceltaCategoria(p.luogo, p.categoria) : null;
  const luogo = sceltaLuogo({ valore: p.luogo, onCambia: (l) => { categoria?.ordina(l); aggiorna(); } });
  const nomeScritto = () => nome.campo.value.replace(/\s+/g, ' ').trim();

  /** Prodotto uguale e presente a cui questo si unirebbe salvando. */
  function uguale() {
    const altro = nomeScritto() && giaPresente(nomeScritto(), luogo.valore);
    return altro && altro.id !== prodottoId && altro.quantita > 0 ? altro : null;
  }
  const totale = (altro) => Math.min(QUANTITA_MASSIMA, altro.quantita + quanti.valore);
  function aggiorna() {
    const altro = uguale();
    nota.textContent = altro ? `C’è già ${luogoDi(luogo.valore).in}: si uniranno e saranno ${totale(altro)}.` : '';
  }
  nome.campo.addEventListener('input', aggiorna);

  const lista = el('div', { class: 'modifica__lista' });
  function mostraLista() {
    const attivo = lista.contains(document.activeElement);
    lista.replaceChildren(voceDi(prodottoId)
      ? el('p', { class: 'gia-in-lista', tabindex: '-1' }, icona('check', 20), el('span', { testo: 'Già in lista' }))
      : pulsante({ testo: 'Metti in lista', icona: 'list-plus', largo: true, onClick: () => avvisoAnnullabile(`${p.nome}: 1 in lista`, aggiungiALista(prodottoId, 1).token) }));
    if (attivo) lista.firstChild.focus();
  }
  mostraLista();
  const smetti = osserva(() => {
    // Un'altra finestra può averlo tolto nel frattempo
    if (prodotto(prodottoId)) { mostraLista(); aggiorna(); } else f.chiudi();
  });

  const salva = unaVolta(() => {
    const n = nomeScritto();
    if (!n) { nome.errore('Scrivi il nome'); nome.campo.focus(); return false; }
    const ora = { nome: n, luogo: luogo.valore, quantita: quanti.valore, ...(personale && { categoria: categoria.valore, ill: aspetto.valore() }) };
    const campi = Object.fromEntries(Object.entries(ora).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(prima[k])));
    if (!Object.keys(campi).length) { f.chiudi(); return true; }
    const altro = uguale();
    const testo = altro ? `${n}: uniti, ora ${totale(altro)} ${luogoDi(ora.luogo).in}`
      : campi.luogo ? `${n}: ${ora.quantita} ${luogoDi(ora.luogo).in}` : 'Modifiche salvate';
    smetti();
    f.chiudi({ testo, token: modificaProdotto(prodottoId, campi).token });
    return true;
  });
  const elimina = unaVolta(() => {
    const testo = `Eliminato: ${p.nome}${voceDi(prodottoId) ? '. Resta in lista' : ''}`;
    smetti();
    f.chiudi({ testo, token: eliminaProdotto(prodottoId).token });
  });

  const f = apriModulo({
    titolo: 'Modifica prodotto', classe: `modulo--modifica${personale ? ' modulo--aspetto' : ''}`, alto: personale,
    contenuto: [
      el('div', { class: 'identita' }, figura, nome), aspetto?.elementi, categoria,
      el('div', { class: 'riga-quantita' }, el('span', { class: 'campo__etichetta', testo: 'Quantità' }), quanti), luogo,
      el('div', { class: 'modifica__altro' }, lista, pulsante({ testo: 'Elimina', icona: 'trash-2', tipo: 'testo', onClick: elimina })),
    ].flat().filter(Boolean),
    azioni: [nota, pulsante({ testo: 'Salva', tipo: 'primario', largo: true, onClick: salva })],
  });
  aspetto?.elementi.forEach((s) => s.scopri());
  confermaConInvio(nome.campo, salva);
  const esito = await f.chiuso;
  smetti();
  if (esito) avvisoAnnullabile(esito.testo, esito.token);
  // La griglia si è ridisegnata: il punto di partenza può essere un elemento nuovo
  if (document.activeElement === document.body) document.querySelector(`.pannello:not([hidden]) [data-id="${prodottoId}"]`)?.focus({ preventScroll: true });
}
