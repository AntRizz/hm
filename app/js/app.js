// Avvio, intestazione e passaggio tra i 5 pannelli (AVV-1, AVV-4, AVV-5, PAN-1, PAN-7). File del capo progetto.
import { avviato, casa, inizia, leggiVista, osserva, salvaVista } from './dati.js';
import { creaPannelloLuogo } from './griglia.js';
import { apriGuida, preparaGuida } from './guida.js';
import { apriPrimoAvvio } from './inserimento.js';
import { creaPannelloLista } from './lista.js';
import { LUOGHI } from './luoghi.js';
import { registraAppOffline } from './offline.js';
import { SCENA as bagno } from './scene/bagno.js';
import { SCENA as dispensa } from './scene/dispensa.js';
import { SCENA as frigorifero } from './scene/frigorifero.js';
import { SCENA as lavanderia } from './scene/lavanderia.js';
import { apriImpostazioni } from './strumenti.js';
import { avviso, chiudiAvviso, el, icona, pulsanteIcona } from './ui.js';

const SCENE = { frigorifero, dispensa, bagno, lavanderia };
const PANNELLI = [
  ...LUOGHI.map((l) => ({ id: l.id, titolo: l.nome, breve: l.nomeBreve, icona: l.icona, crea: () => creaPannelloLuogo(l.id, SCENE[l.id]) })),
  { id: 'lista', titolo: 'Lista della spesa', breve: 'Lista', icona: 'shopping-cart', crea: creaPannelloLista },
];
const creati = new Map();
let attuale = null;

const nomeCasa = el('p', { class: 'testata__casa' });
const titolo = el('h1');
const contenitore = document.querySelector('.pannelli');
const voci = new Map(PANNELLI.map((p) => [p.id, el('button', { type: 'button', class: 'barra__voce', dataset: { pannello: p.id }, onClick: () => vaiA(p.id) }, icona(p.icona), el('span', { testo: p.breve }))]));

function mostraCasa() { nomeCasa.textContent = casa(); nomeCasa.hidden = !casa(); }

function vaiA(id) {
  if (attuale === id) return;
  const p = PANNELLI.find((x) => x.id === id) ?? PANNELLI[0];
  if (attuale) { const prima = creati.get(attuale); prima.nascondi?.(); prima.elemento.hidden = true; voci.get(attuale).removeAttribute('aria-current'); }
  if (!creati.has(p.id)) {
    const nuovo = p.crea();
    nuovo.elemento.classList.add('pannello');
    nuovo.elemento.dataset.pannello = p.id;
    creati.set(p.id, nuovo);
    contenitore.append(nuovo.elemento);
  }
  attuale = p.id;
  titolo.textContent = p.titolo;
  voci.get(p.id).setAttribute('aria-current', 'page');
  const x = creati.get(p.id);
  x.elemento.hidden = false;
  x.mostra?.();
  salvaVista({ pannello: p.id });
}

const { recuperato } = inizia();
document.querySelector('.testata').append(el('div', { class: 'testata__testi' }, nomeCasa, titolo), pulsanteIcona({ icona: 'settings', etichetta: 'Impostazioni', onClick: apriImpostazioni }));
document.querySelector('.barra').append(...voci.values());
mostraCasa();
osserva(({ salvato, tipo }) => {
  mostraCasa();
  if (tipo === 'cancella') chiudiAvviso();
  if (!salvato) avviso('Non riesco a salvare: la memoria del telefono è piena.', { errore: true });
});
preparaGuida(vaiA);
vaiA(leggiVista().pannello ?? 'frigorifero');
if (!recuperato) avviso('I dati salvati erano danneggiati. HM riparte da zero.', { errore: true, durata: 5000 });
else if (!avviato()) apriPrimoAvvio().then(apriGuida); // la guida parte da sola solo per chi comincia da zero
registraAppOffline();
