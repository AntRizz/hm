// Guida: suggerimenti sopra l'app vera, alla prima apertura e da Impostazioni.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TABLET, apriHM, datiSalvati } from './aiuto.mjs';

const avanti = (p) => p.locator('.guida').getByRole('button', { name: /Avanti|Ho capito/ }).click();
const daImpostazioni = async (p) => { await p.getByRole('button', { name: 'Impostazioni' }).click(); await p.getByRole('button', { name: 'Guida', exact: true }).click(); await p.locator('.guida').waitFor(); };
/** Ogni passo: riquadro dentro lo schermo, che non copre ciò che indica; luci dentro lo schermo. */
const controlla = (p) => p.evaluate(() => {
  const r = (e) => e.getBoundingClientRect(); const q = r(document.querySelector('.guida__riquadro'));
  const luci = [...document.querySelectorAll('.guida__luce')].map(r);
  return luci.length > 0 && q.top >= 0 && q.bottom <= innerHeight && luci.every((l) => l.width > 20 && l.height > 20 && l.left >= 0 && l.right <= innerWidth && l.top >= 0 && l.bottom <= innerHeight && (l.bottom <= q.top || l.top >= q.bottom));
});

for (const [nome, schermo] of [['360×640', { width: 360, height: 640 }], ['412×915', { width: 412, height: 915 }], ['tablet', TABLET]]) {
  test(`Guida, prima apertura ${nome}: parte dopo il nome, 7 passi, niente resta nei dati`, async () => {
    const hm = await apriHM({ schermo, primoAvvio: true }); const p = hm.pagina;
    try {
      await p.getByRole('button', { name: 'Salta' }).click();
      const prima = await p.locator('.guida').waitFor().then(() => datiSalvati(p));
      for (let i = 1; i <= 7; i++) {
        await p.getByText(`${i} di 7`).waitFor();
        assert.ok(await controlla(p), `passo ${i}`);
        assert.equal(await p.locator('.guida').getByRole('button', { name: 'Salta' }).isVisible(), i < 7);
        await avanti(p);
      }
      assert.equal(await p.locator('dialog').count(), 0);
      assert.equal(await p.locator('.barra__voce[aria-current]').getAttribute('data-pannello'), 'frigorifero');
      assert.deepEqual(await datiSalvati(p), prima);
      assert.equal(prima.prodotti.length + prima.lista.length, 0);
      assert.equal(await p.locator('.posto[data-id], .voce').count(), 0);
      await p.reload(); await p.waitForSelector('.barra__voce[aria-current]');
      assert.equal(await p.locator('dialog').count(), 0, 'non riparte');
      assert.deepEqual(hm.errori, []);
    } finally { await hm.chiudi(); }
  });
}
test('Guida: chi usa già HM non la vede; da Impostazioni usa i prodotti veri e torna al pannello di partenza', async () => {
  const hm = await apriHM({ pannello: 'bagno', dati: (d) => { d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 5); const { token } = d.aggiungi({ catalogoId: 'latte-intero' }, 'frigorifero', 1); d.consuma(d.prodottiDi('frigorifero').find((x) => x.nome === 'Latte intero').id, 1); } });
  const p = hm.pagina;
  try {
    assert.equal(await p.locator('dialog').count(), 0);
    const prima = await datiSalvati(p);
    await daImpostazioni(p);
    for (let i = 1; i <= 7; i++) {
      await p.getByText(`${i} di 7`).waitFor();
      assert.ok(await controlla(p), `passo ${i}`);
      assert.equal(await p.locator('.guida__prodotto, .guida__lista').count(), 0, 'nessun esempio: ci sono i prodotti veri');
      await avanti(p);
    }
    assert.equal(await p.locator('.barra__voce[aria-current]').getAttribute('data-pannello'), 'bagno');
    assert.deepEqual(await datiSalvati(p), prima);
    // Salta ed Esc
    await daImpostazioni(p); await avanti(p); await p.locator('.guida').getByRole('button', { name: 'Salta' }).click();
    assert.equal(await p.locator('dialog').count(), 0);
    await daImpostazioni(p); await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('dialog'));
    assert.equal(await p.locator('.barra__voce[aria-current]').getAttribute('data-pannello'), 'bagno');
    assert.deepEqual(hm.errori, []);
  } finally { await hm.chiudi(); }
});
