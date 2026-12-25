// Prepara l'APK di HM: node scripts/apk.mjs [destinazione]
// Serve l'SDK di Android (ANDROID_SDK_ROOT) con platforms;android-36 e build-tools, e Java 17 o successivo.
// Firma: HM_CHIAVE = cartella con hm.p12 e password.txt. NON va mai nel repository; senza la stessa chiave
// il telefono rifiuta gli aggiornamenti e bisogna disinstallare HM, perdendo i dati.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = fileURLToPath(new URL('..', import.meta.url));
const { versione, codice } = JSON.parse(readFileSync(join(RADICE, 'android/versione.json'), 'utf8'));
const { ANDROID_SDK_ROOT: SDK, HM_CHIAVE: CHIAVE } = process.env;
if (!SDK || !CHIAVE) throw new Error('Servono ANDROID_SDK_ROOT e HM_CHIAVE');
const esito = resolve(process.argv[2] ?? `HM-${versione}.apk`);
const piattaforma = join(SDK, 'platforms/android-36/android.jar');
const strumenti = join(SDK, 'build-tools', readdirSync(join(SDK, 'build-tools')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1));
const password = join(CHIAVE, 'password.txt');
const chiavi = join(CHIAVE, 'hm.p12');
if (!existsSync(chiavi) || !existsSync(password)) throw new Error(`Chiave assente in ${CHIAVE}`);

const lavoro = mkdtempSync(join(tmpdir(), 'hm-apk-'));
const in_ = (...p) => join(lavoro, ...p);
const esegui = (comando, ...argomenti) => execFileSync(comando, argomenti, { cwd: lavoro, stdio: ['ignore', 'inherit', 'inherit'] });
const file = (dove, fine) => readdirSync(dove, { recursive: true }).filter((f) => f.endsWith(fine)).map((f) => join(dove, f));
try {
  // L'app, identica a quella web; non servono service worker e manifest. In più c'è solo ponte.js.
  const app = in_('assets/app');
  mkdirSync(app, { recursive: true });
  cpSync(join(RADICE, 'app'), app, { recursive: true, filter: (f) => !/[\\/](sw\.js|manifest\.webmanifest)$/.test(f) });
  cpSync(join(RADICE, 'android/ponte.js'), join(app, 'ponte.js'));
  const pagina = readFileSync(join(app, 'index.html'), 'utf8');
  const nuova = pagina.replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
    .replace('<script type="module"', '<script src="ponte.js"></script>\n<script type="module"');
  if (nuova.includes('manifest.webmanifest') || !nuova.includes('ponte.js')) throw new Error('index.html è cambiato: aggiornare scripts/apk.mjs');
  writeFileSync(join(app, 'index.html'), nuova);

  mkdirSync(in_('classi')); mkdirSync(in_('dex')); mkdirSync(in_('gen'));
  esegui(join(strumenti, 'aapt2'), 'compile', '--dir', join(RADICE, 'android/res'), '-o', in_('res.zip'));
  esegui(join(strumenti, 'aapt2'), 'link', '-o', in_('base.apk'), '-I', piattaforma, '--manifest', join(RADICE, 'android/AndroidManifest.xml'),
    '--java', in_('gen'), '-A', in_('assets'), '--min-sdk-version', '29', '--target-sdk-version', '36', '--version-code', String(codice), '--version-name', versione, in_('res.zip'));
  esegui('javac', '-nowarn', '-encoding', 'UTF-8', '--release', '17', '-cp', piattaforma, '-d', in_('classi'), ...file(join(RADICE, 'android/java'), '.java'), ...file(in_('gen'), '.java'));
  esegui(join(strumenti, 'd8'), '--release', '--min-api', '29', '--lib', piattaforma, '--output', in_('dex'), ...file(in_('classi'), '.class'));
  esegui('jar', 'uf', in_('base.apk'), '-C', in_('dex'), 'classes.dex');
  esegui(join(strumenti, 'zipalign'), '-f', '-P', '16', '4', in_('base.apk'), in_('pronto.apk'));
  esegui(join(strumenti, 'apksigner'), 'sign', '--ks', chiavi, '--ks-pass', `file:${password}`, '--out', esito, '--v4-signing-enabled', 'false', in_('pronto.apk'));
  esegui(join(strumenti, 'apksigner'), 'verify', '--print-certs', esito);
  console.log(`Pronto: ${esito} (versione ${versione}, codice ${codice})`);
} finally { rmSync(lavoro, { recursive: true, force: true }); }
