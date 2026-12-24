// Primo avvio: il nome della casa, che si può saltare (AVV-2, AVV-3).
import { avviato, impostaCasa, osserva } from '../dati.js';
import { campoTesto, pulsante } from '../ui.js';
import { apriModulo, confermaConInvio } from './foglio.js';

export async function apriPrimoAvvio() {
  const nome = campoTesto({ etichetta: 'Nome della casa', maxlength: '40', enterkeyhint: 'done', autocapitalize: 'words' });
  const salva = () => f.chiudi(nome.campo.value);
  const f = apriModulo({
    titolo: 'La tua casa', contenuto: nome, classe: 'modulo--casa',
    azioni: [pulsante({ testo: 'Salva', tipo: 'primario', largo: true, onClick: salva }), pulsante({ testo: 'Salta', tipo: 'testo', largo: true, onClick: () => f.chiudi() })],
  });
  confermaConInvio(nome.campo, salva);
  // Un'altra finestra può aver già risposto: qui non c'è più niente da chiedere, e il nome scelto là resta
  const smetti = osserva(() => avviato() && f.chiudi());
  const scritto = await f.chiuso;
  smetti();
  if (!avviato()) impostaCasa(scritto ?? ''); // chiudere in qualsiasi modo vale saltare
}
