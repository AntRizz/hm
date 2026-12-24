// Dispone i prodotti sulle mensole: 4 per mensola, ogni zona inizia su una mensola nuova (SCR-1, SCR-11).
import { zonaDi } from './luoghi.js';

export const COLONNE = 4;
export const MENSOLE_VISIBILI = 4;
const ZONE = { frigorifero: ['ripiano', 'cassetto', 'congelatore'] };

/**
 * @param {string} luogo
 * @param {object[]} prodotti già ordinati, come li restituisce prodottiDi()
 * @returns {{zona: string, prodotti: object[]}[]} almeno 4 mensole; prodotti ha da 0 a 4 elementi
 */
export function disponi(luogo, prodotti) {
  const zone = ZONE[luogo] ?? ['ripiano'];
  const perZona = Object.fromEntries(zone.map((z) => [z, []]));
  for (const p of prodotti) {
    const righe = perZona[zonaDi(luogo, p.categoria)];
    if (!righe.length || righe.at(-1).length === COLONNE) righe.push([]);
    righe.at(-1).push(p);
  }
  // Se mancano mensole per arrivare a 4: prima le zone ancora assenti, poi ripiani vuoti.
  const totale = () => zone.reduce((n, z) => n + perZona[z].length, 0);
  for (const z of [...zone].reverse()) if (totale() < MENSOLE_VISIBILI && !perZona[z].length) perZona[z].push([]);
  while (totale() < MENSOLE_VISIBILI) perZona[zone[0]].push([]);
  return zone.flatMap((zona) => perZona[zona].map((p) => ({ zona, prodotti: p })));
}
