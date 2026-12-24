# Licenze delle immagini

| Che cosa | Origine | Licenza |
| --- | --- | --- |
| 112 prodotti (94 emoji e 18 emoji ricolorate) e molti dei simboli | Noto Emoji 3D di Google, [github.com/googlefonts/noto-emoji](https://github.com/googlefonts/noto-emoji), commit `3f09871a`, cartella `3D/`, immagini da 512 px | Apache 2.0 secondo il README del progetto (vedi nota) |
| 488 prodotti (contenitori e forme nuove), `app/img/forme`, gli altri simboli | Disegni originali di HM, modellati in Blender con gli script di `scripts/disegni/` | del progetto; alcune etichette contengono immagini Noto, con la loro licenza |
| Icone dell'interfaccia | [Lucide](https://lucide.dev) | ISC |
| Caratteri Inter e Source Serif 4 | testi in `app/font/LICENZA-*.txt` | SIL Open Font License 1.1 |

Nessun disegno riproduce un marchio o una confezione reale (DES-12).

## Modifiche alle immagini Noto

- Ritagliate, ridimensionate a 256 px (128 px i simboli), convertite in WebP.
- Ricolorate: mandarino, pompelmo, albicocca, prugna, cachi, cavolfiore, scalogno, orata, branzino, puccia, olive nere, cioccolato al latte, vino bianco, spugna da doccia, spazzolino bimbi, sapone viso, rasoi usa e getta, gel igienizzante mani. Alcune hanno anche le proporzioni cambiate.
- Messe sulle etichette dei contenitori, a volte ricolorate o affiancate a un secondo simbolo.

## Nota sulla licenza di Noto Emoji

Al commit usato, il README dice che "la maggior parte delle immagini" è sotto Apache 2.0 e rimanda al file `LICENSE`, che però contiene la SIL Open Font License 1.1. Le due indicazioni non coincidono. Entrambe le licenze permettono di usare, modificare e ridistribuire le immagini in un'app gratuita, conservando le note di copyright. La OFL in più vieta di vendere i file da soli e chiede che le versioni modificate restino sotto OFL. Per rispettarle tutte e due, i testi completi sono in `app/img/LICENZE-noto-emoji.txt`, pubblicato insieme all'app.
