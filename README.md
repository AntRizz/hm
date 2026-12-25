# Home Management (HM)

Le scorte di casa e la lista della spesa, in un'app web installabile che funziona anche senza rete. I dati restano sul dispositivo.

- Avviare in locale: `node scripts/server.mjs`
- Provare la versione pubblicata, con uso senza rete: `node scripts/pubblica.mjs`, poi `node scripts/server.mjs 8080 pubblica`
- APK per Android 10 o successivo: `HM_CHIAVE=<cartella della chiave> ANDROID_SDK_ROOT=<sdk> node scripts/apk.mjs`. A ogni versione aumentare `codice` in `android/versione.json`; la chiave di firma non sta nel repository
- Prove: `npm run prove` (serve Playwright con Chromium)
- Documenti: [specifica](docs/SPECIFICHE.md), [contratto](CONTRATTO.md), [prove](PROVE.md), [stato](STATO.md), [decisioni](DECISIONI.md)
