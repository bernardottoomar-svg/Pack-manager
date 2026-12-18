# STEP 10B – Collaudo tema famiglia Manager

Candidato 2.1.0-dev.1 sul ramo v2.1-family-theme. Non pubblicare su GitHub Pages; test isolati e fixture sintetiche.

## Test automatici

- 27 scenari/gruppi 09G integrati, 16 verifiche logiche isolate e tutte le regressioni 09F/09D/09E della certificazione originale.
- Verifica aggiuntiva 09F su worktree esatto 074fdc1c30ea8e516aff52543cc52b757f0cbe8d: schema 3 e archivi già popolati con documenti condivisi, confronto integrale dello stato e backup precedente, 50 MiB e ripristino.
- 11 gruppi 10B: identità/manifest, dimensioni/decodifica PNG e cache, cerchio sicuro maskable, nove coppie di contrasto, stile effettivo, layout, record/PDF, impostazioni/distruttive, responsive, offline e assenza di mutazioni.
- Esecuzione locale: 73/73 PASS (09G 27, logica 16, upgrade V2.0 19, tema 11). CI completa su ramo separato [255/255 PASS](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50286427680), commit `9e3dba8e48ad64358b296a66e752603becd0a36d`: 239 Chromium e 16 logici isolati. Nessuno screenshot, backup o file personale nel repository.

## Collaudo nativo successivo (10C)

Predisporre una PWA di test su origine distinta; non caricare dati reali, usare un archivio sintetico schema 3. Confrontare icona e tema con Meal Prep Manager, quattro tab, dashboard, bagagli/outfit, template, documenti incluse finestre PDF e impostazioni. Controllare leggibilità, iPhone verticale/orizzontale, iPad reale se disponibile, offline, integrità e backup. Verificare installazione pulita e aggiornamento della stessa PWA di test, senza disinstallare quella di produzione. Safari può continuare a mostrare l'icona precedente: l'aggiornamento dei file non garantisce il refresh nativo dell'icona già installata. Non cancellare cache/dati o forzare reinstallazione. Produzione solo con approvazione esplicita e backup confermato.


**STEP 10C avviato (18/12/2026):** 10B approvato. Banco prova privato predisposto: [Collaudo V2.1](https://pack-manager-collaudo-v21-iphone.feymangrove8.chatgpt.site/). Vedi `tests/safari-10c.md` per fasi A e B. Tutti gli esiti nativi restano pendenti; main e produzione invariati.
