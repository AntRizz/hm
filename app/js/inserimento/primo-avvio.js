// Primo avvio: il nome della casa, che si può saltare (AVV-2, AVV-3).
import { impostaCasa } from '../dati.js';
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
  // Chiudere in qualsiasi modo vale saltare
  impostaCasa(await f.chiuso ?? '');
}
