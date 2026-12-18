# STEP 10C – Collaudo Safari/PWA isolato su iPhone

[Banco prova privato V2.1](https://pack-manager-collaudo-v21-iphone.feymangrove8.chatgpt.site/) · Candidato `2.1.0-dev.1` · CI 255/255.

## Regole di sicurezza

- Usare esclusivamente gli indirizzi del banco prova privato, non GitHub Pages. Non disinstallare, rinominare o pulire l'app originale; non importare backup veri né allegati personali. In Safari normale autenticarsi se richiesto.
- Le due PWA TEST sono sullo stesso sito di prova: i dati IndexedDB e le cache possono essere condivisi in Safari. Eseguire ogni fase in sequenza, evitare finestre concorrenti; non pulire l'archivio tra preparazione e aggiornamento. Tutti i dati inseriti sono sintetici.
- Scaricare il backup schema 3 e i PDF di prova in File. Conteggi attesi: 3 viaggi, 1 bagaglio, 1 outfit, 2 oggetti (1 pronto), 1 template, 2 record, 2 PDF unici, 3 riferimenti. Validato su entrambe le versioni. Conservare file TEST separati dai backup reali.

## Fase A: installazione pulita

Aprire /candidate/ in Safari normale. Verificare versione 2.1.0-dev.1 e risorse offline inizializzate. Installare con Condividi → Aggiungi alla schermata Home, nominare **Pack Manager TEST 2.1**, riaprire dall'icona e svolgere la checklist. Controllare soltanto in lettura l'app originale.

| ID | Verifica | Stato |
|---|---|---|
| A01 | Installazione, versione, nuova icona, quattro tab | FAIL parziale: P viola sulla Home, altri requisiti non ancora riferiti; diagnosi in corso |
| A02 | Tema coordinato, leggibilità, progressi e selezioni | PENDENTE |
| A03 | Importazione fixture schema 3, dashboard e conteggi | PENDENTE |
| A04 | Bagagli, outfit, template e picklist | PENDENTE |
| A05 | Documenti, PDF/QR, modali, download, replica | PENDENTE |
| A06 | Esportazione JSON, rifiuto backup invalido, ripristino fixture | PENDENTE |
| A07 | Offline reale chiudendo e riaprendo dall'icona | PENDENTE |
| A08 | Layout e stabilità, V2.0 reale invariata | PENDENTE |

## Fase B: upgrade sulla stessa PWA di test

| ID | Verifica | Stato |
|---|---|---|
| B01 | Installare /upgrade/ come Pack Manager TEST UPG (V2.0.0), importare fixture, verificare conteggi e salvare backup TEST | PENDENTE; da fare dopo A |
| B02 | Dopo aggiornamento del solo percorso /upgrade/ da parte dell'assistente, riaprire la stessa icona online; versione 2.1.0-dev.1 e tema nuovi | NON AVVIATO |
| B03 | Verificare dati, PDF, riferimenti, offline e nuovo backup TEST; nessun ripristino preventivo | NON AVVIATO |
| B04 | Osservare icona installata: nuova o vecchia, eventuali limiti di iOS. Non forzare cancellazioni o reinstallazioni | NON AVVIATO |

Inviare gli esiti A01–A08 e B01 dal pulsante copia della checklist. Solo dopo la conferma B01 verrà aggiornato /upgrade/ al candidato conservando la stessa identità e origine; inviare B02–B04 successivamente. Un'icona rimasta in cache non dimostra perdita di dati; registrare il comportamento separatamente e non forzare rimozione dell'app. iPad reale pendente. Nessuna autorizzazione produzione.

## Evidenza predisposizione

Site privato owner-only, deploy SUCCESS, source `a2902c463a4e70d9e48658f289aeffbc67682f86`. 27 file runtime candidati verificati contro il commit certificato e 22 base V2.0, 55 file di deployment verificati. Nessun dato personale. Nessun PASS nativo attribuito; il collaudo effettivo spetta all'utente su dispositivo reale.


### Diagnosi A01 — indicazione utente 18/12

P viola sulla schermata Home, invece della valigia. File Apple touch PNG esatto 180x180 e manifest corretti e serviti HTTP 200 in sessione autenticata; accesso anonimo 401. Il PNG identico è pubblico e raggiungibile HTTP 200 sulla URL raw immutabile GitHub del commit certificato. Possibile fetch nativo senza sessione, non ancora dimostrato. [Prova icona separata](https://pack-manager-collaudo-v21-iphone.feymangrove8.chatgpt.site/icon-check/) non accede ad archivio né usa SW. Aprire Safari normale, verificare immagine valigia, aggiungere alla Home come PM Icon TEST, segnalare valigia o lettera. Non rimuovere PWA reale o PWA TEST esistenti. Non si autorizza 10D né si attribuiscono PASS nativi prima del retest.


**Chiusura con riserva (18/12/2026):** utente conferma backup aggiornato V2.0, approva esplicitamente la chiusura 10C con riserva e autorizza 10D. A01 anomalia icona Home non risolta nativamente; B e rimanenti A/iPad non eseguiti. Non attribuire PASS non riferiti. Non aggiornare /upgrade/ del sito TEST; procedere con release certificata dopo CI e verifiche di sicurezza, come in `tests/release-10d.md`.
