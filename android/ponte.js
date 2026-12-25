// Solo nell'APK (scripts/apk.mjs lo aggiunge a index.html): dà alla pagina le funzioni che nel browser sono del browser.
(() => {
  const android = globalThis.PonteAndroid;
  const definisci = (dove, nome, value) => Object.defineProperty(dove, nome, { value, configurable: true });
  const base64 = async (blob) => {
    const byte = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < byte.length; i += 32768) s += String.fromCharCode(...byte.subarray(i, i + 32768));
    return btoa(s);
  };
  const impossibile = () => new DOMException('Non riuscito', 'NotAllowedError');

  // Condivisione
  definisci(navigator, 'canShare', (d) => !!d && (d.files ? d.files.length === 1 : !!d.text));
  definisci(navigator, 'share', async ({ text, files }) => {
    const ok = files ? android.condividiFile(files[0].name, await base64(files[0])) : android.condividiTesto(text);
    if (!ok) throw impossibile();
  });

  // Appunti
  definisci(navigator, 'clipboard', {
    async writeText(t) { if (!android.copia(t)) throw impossibile(); },
    async readText() { return android.incolla(); },
  });

  // Scaricamento: il collegamento "blob:" va nella cartella Download
  const file = new Map();
  const crea = URL.createObjectURL.bind(URL); const libera = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (b) => { const u = crea(b); file.set(u, b); return u; };
  URL.revokeObjectURL = (u) => { file.delete(u); libera(u); };
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[download]');
    const b = a && file.get(a.href);
    if (!b) return;
    e.preventDefault();
    let ok = false;
    try { ok = android.salva(a.download, await base64(b)); } catch { /* sotto */ }
    if (!ok) (await import('./js/ui.js')).avviso('Non riesco a salvare il file.', { errore: true, durata: 5000 });
  }, true);

  // Tastiera: copre la pagina senza rimpicciolirla, come nel browser
  let coperta = 0;
  const vista = globalThis.visualViewport;
  const vera = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height').get;
  Object.defineProperty(vista, 'height', { get: () => vera.call(vista) - coperta, configurable: true });

  globalThis.ponteHM = {
    tastiera(px) { coperta = px; vista.dispatchEvent(new Event('resize')); },
    /** → true se c'era un foglio da chiudere */
    indietro() {
      const foglio = [...document.querySelectorAll('dialog[open]')].at(-1);
      if (!foglio) return false;
      foglio.dispatchEvent(new Event('cancel', { cancelable: true }));
      return true;
    },
  };
})();
