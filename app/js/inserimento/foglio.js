// Aggiunte ai fogli comuni per i moduli con campi: conferma con Invio.
import { apriFoglio } from '../ui.js';

export function apriModulo(opzioni) {
  return apriFoglio({ ...opzioni, classe: `modulo ${opzioni.classe ?? ''}` });
}
/** Un secondo tocco mentre il foglio si chiude non deve ripetere l'azione. */
export function unaVolta(azione) {
  let fatta = false;
  return () => { if (!fatta) fatta = azione() !== false; };
}
export function confermaConInvio(campo, azione) {
  campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); azione(); } });
}
