# HM

Le scorte di casa e la lista della spesa, in un'app web installabile che funziona anche senza rete. I dati restano sul dispositivo.

- Avviare in locale: `node scripts/server.mjs`
- Provare la versione pubblicata, con uso senza rete: `node scripts/pubblica.mjs`, poi `node scripts/server.mjs 8080 pubblica`
- Prove: `npm run prove` (serve Playwright con Chromium)
- Documenti: [specifica](docs/SPECIFICHE.md), [contratto](CONTRATTO.md), [prove](PROVE.md), [stato](STATO.md), [decisioni](DECISIONI.md)
