# STEP 10D — Rilascio e verifiche post-rilascio V2.1.0

## Prima della pubblicazione

- [x] Utente autorizza 10D e chiude 10C con riserva; anomalia icona in TEST, restante suite nativa non eseguita, iPad pendente.
- [x] Conferma backup aggiornato V2.0; conservato dall'utente, non ricevuto o ispezionato.
- [x] Candidato 2.1.0-dev.1 certificato 255/255 (CI run 50286427680); preservazione fisica dei dati verificata automaticamente anche da base V2.0 popolata con PDF e roundtrip 50 MiB.
- [x] Base V2.0 preservata su v2.0-documents, V1 su v1.0-preserved. Stessi DB/versione 3, store, chiave, origine e identità PWA.
- [x] [CI finale 50325718517](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50325718517) PASS 255/255 sul commit `445d3a1a3347e640fffaa5c44cf64ce52faf2f2d`, solo stringhe versione/cache cambiate rispetto al candidato.
- [x] [Pubblicazione Pages 50326121789](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50326121789) SUCCESS sul commit `445d3a1a3347e640fffaa5c44cf64ce52faf2f2d`, fast-forward non forzato e origine invariata.
- [x] [Smoke remoto read-only 50326468075](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50326468075) 34/34 PASS: root e 27 asset SHA-256, manifest, icone PNG anonime HTTP 200 e precache, SW, palette e offline in profilo isolato. Apple touch pubblico HTTP 200 image/png e SHA-256 esatto verificato anche direttamente.

## Dopo la pubblicazione — iPhone reale (utente)

1. Aprire online **l'icona originaria di Pack Manager**, non quelle TEST. Attendere aggiornamento automatico e risorse offline inizializzate. Chiudere e riaprire se ancora versione V2.0. Non disinstallare, non cancellare cache/dati, non importare backup preventivamente.
2. Verificare in Impostazioni 2.1.0, tema coordinato e 4 tab.
3. Controllare viaggi, bagagli, spunte, template, documenti e PDF già presenti. Confrontare con dati noti, aprire PDF precedente; nessuna modifica per prova necessaria.
4. Disattivare connessione, chiudere/riaprire la stessa PWA e verificare offline; riattivare la rete.
5. Salvare nuovo backup JSON schema 3 V2.1 in File senza sovrascrivere quello V2.0; conservarli entrambi.
6. Osservare icona Home: valigia magenta-viola, vecchia icona o lettera P; registrare esito separato. Non disinstallare per forzare l'aggiornamento. L'icona Home è gestita da iOS; un ritardo nel refresh non dimostra perdita dati.

Se archivio mancante o errore: fermarsi, conservare backup, non cancellare dati o fare ripristino senza analisi. Correggere in avanti. Non pubblicare dati personali; nessuna azione remota sullo storage reale.

**Stato:** pubblicazione e controlli remoti completati; tutti i controlli locali su iPhone restano da confermare. Nessuna attestazione di aggiornamento icona Home o preservazione effettiva del dispositivo reale senza conferma utente.
