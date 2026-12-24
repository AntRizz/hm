// Aggiunte ai fogli comuni per i moduli con campi: tastiera del telefono e conferma con Invio.
import { apriFoglio } from '../ui.js';

/**
 * La tastiera di Android e iPhone copre la pagina senza rimpicciolirla: il foglio si sposta sopra,
 * così i pulsanti di conferma restano raggiungibili.
 */
function seguiTastiera({ elemento, chiuso }) {
  const vista = globalThis.visualViewport;
  if (!vista) return;
  const adatta = () => {
    const coperta = vista.scale > 1.01 ? 0 : Math.round(innerHeight - vista.height - vista.offsetTop);
    const aperta = coperta > 100;
    elemento.classList.toggle('foglio--tastiera', aperta);
    elemento.style.setProperty('--tastiera', `${aperta ? coperta : 0}px`);
    if (aperta && elemento.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' });
  };
  vista.addEventListener('resize', adatta);
  vista.addEventListener('scroll', adatta);
  adatta();
  chiuso.then(() => { vista.removeEventListener('resize', adatta); vista.removeEventListener('scroll', adatta); });
}
export function apriModulo(opzioni) {
  const f = apriFoglio({ ...opzioni, classe: `modulo ${opzioni.classe ?? ''}` });
  seguiTastiera(f);
  return f;
}
/** Un secondo tocco mentre il foglio si chiude non deve ripetere l'azione. */
export function unaVolta(azione) {
  let fatta = false;
  return () => { if (!fatta) fatta = azione() !== false; };
}
export function confermaConInvio(campo, azione) {
  campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); azione(); } });
}
