// I 4 luoghi, le loro categorie (nell'ordine di mensola) e le zone del frigorifero.
export const ALTRO = 'Altri prodotti';

export const LUOGHI = [
  { id: 'frigorifero', nome: 'Frigorifero', nomeBreve: 'Frigo', in: 'nel frigorifero', icona: 'refrigerator', consumo: 'tavola',
    categorie: ['Latticini e uova', 'Carne, pesce e salumi', 'Freschi pronti e salse', 'Frutta', 'Verdura', 'Congelatore'] },
  { id: 'dispensa', nome: 'Dispensa', nomeBreve: 'Dispensa', in: 'in dispensa', icona: 'shelving-unit', consumo: 'tavola',
    categorie: ['Pasta, riso e cereali', 'Pane e forno', 'Conserve e legumi', 'Condimenti e spezie', 'Dolci e ingredienti', 'Frutta secca e snack', 'Bevande'] },
  { id: 'bagno', nome: 'Bagno', nomeBreve: 'Bagno', in: 'in bagno', icona: 'bath', consumo: 'casa',
    categorie: ['Corpo', 'Capelli', 'Bocca e denti', 'Viso', 'Barba e depilazione', 'Carta, cotone e igiene intima', 'Trucco e unghie', 'Medicazione e sole', 'Bimbi'] },
  { id: 'lavanderia', nome: 'Lavanderia', nomeBreve: 'Lavanderia', in: 'in lavanderia', icona: 'washing-machine', consumo: 'casa',
    categorie: ['Bucato', 'Stoviglie', 'Cucina e superfici', 'Pulizia bagno', 'Pavimenti, vetri e mobili', 'Carta, panni e sacchi', 'Ambiente e utilità'] },
];

export const TUTTE_LE_CATEGORIE = [...LUOGHI.flatMap((l) => l.categorie), ALTRO];

export const luogoDi = (id) => LUOGHI.find((l) => l.id === id);

/** Posizione della categoria nel luogo: prima quelle proprie, poi quelle di altri luoghi, infine "Altri prodotti". */
export function ordineCategoria(luogoId, categoria) {
  const i = luogoDi(luogoId).categorie.indexOf(categoria);
  return i >= 0 ? i : 100 + TUTTE_LE_CATEGORIE.indexOf(categoria);
}

/** Zona del mobile in cui sta una categoria. Solo il frigorifero ha più zone. */
export function zonaDi(luogoId, categoria) {
  if (luogoId !== 'frigorifero') return 'ripiano';
  if (categoria === 'Congelatore') return 'congelatore';
  return categoria === 'Frutta' || categoria === 'Verdura' ? 'cassetto' : 'ripiano';
}
