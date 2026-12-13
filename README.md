# USAR-SHORE

App puntelli del Team USAR M Sardegna (Vigili del Fuoco): Paratech (Comando di Cagliari) e Airshore ART (sede di Sassari).
Scelta del puntellamento, misure reali, calcolo di puntello, prolunghe e basi, verifica dei limiti, materiale mancante,
montaggio passo passo, stampa/PDF e condivisione. Funziona anche senza rete.

**Strumento di supporto: non sostituisce la valutazione dello Structures Specialist né le procedure CNVVF.**

Ideata e realizzata da VE Alessio Corvino – Comando VVF Cagliari.

## Pubblicazione (GitHub Pages, account usarsardegna)

1. Crea il repository `usar-shore` (pubblico) sull'account `usarsardegna`.
2. Carica **tutto il contenuto** di questa cartella (index.html, sw.js, manifest.webmanifest, config.json, cartelle css, js, img, icons, schede).
3. Settings → Pages → Source: *Deploy from a branch* → branch `main`, cartella `/ (root)` → Save.
4. Dopo un paio di minuti l'app è su https://usarsardegna.github.io/usar-shore/
5. Nella USAR-SAR01 SUITE aggiungi la tessera **USAR-SHORE** tra le Operative con questo indirizzo e l'icona `icons/icon-512.png`.

## Aggiornamenti

- Ogni nuova versione: cambia `CACHE` in `sw.js` (es. `usar-shore-v1.1.1`) così i telefoni scaricano i file nuovi.
- PIN: si cambiano in app (Info → amministratore), poi «Scarica config.json» e sostituisci `config.json` nel repository.

## Materiale

L'app legge il foglio **APP_ELENCO** della Logistica (ID in `js/data.js`, `ELENCO_ID`) e prende solo le voci Paratech e Airshore.
Il foglio deve essere condiviso come «Chiunque abbia il link: visualizzatore».

## Fonti

Paratech PN 22-796195 (LongShore), PN 22-796198 (LockStroke/AcmeThread), brochure US&R Kits e Absolute Flying Raker;
Vetter AIRSHORE art. 9987019202 (ed. 11/2014) tramite le schede rapide Airshore ART USAR M Sardegna;
USACE US&R Shoring Operations Guide, ed. 5.0, ottobre 2021. Immagini tratte dai manuali Paratech e Vetter.
