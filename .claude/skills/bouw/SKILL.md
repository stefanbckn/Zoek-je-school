---
name: bouw
description: Brengt een issue of idee van spec tot een branch die klaar is om te pushen.
argument-hint: "[issuenummer of korte omschrijving]"
disable-model-invocation: true
---

Opdracht: $ARGUMENTS

Volg deze stappen in volgorde. Jij bent de regisseur; de agents doen het werk.

1. **Spec.** Lees het issue of het punt in ROADMAP.md, en het passende onderzoek in `docs/onderzoek/`. Schrijf `.bouw/spec.md`, maximaal één scherm: probleem, wat de bezoeker merkt, wat er bewust niet in zit, geraakte bestanden, en 3 tot 7 controleerbare criteria. Stel je open vragen in één keer.
2. **STOP.** Toon de spec. Vraag akkoord en vraag of het MAJOR, MINOR of PATCH wordt. Ga niet verder zonder beide antwoorden.
3. **Branch.** Laad de skill `release` en maak de branch zoals die voorschrijft.
4. **Bouwen.** Start de agent `bouwer`. Onthoud zijn agent-ID.
5. **Controles.** Draai zelf `npm run build`, `npx oxlint --deny-warnings` en `npm test`. Raakt de diff `src/index.css`, draai dan ook `node scripts/kleurcheck.mjs`. Neem het woord van de bouwer niet over. Is iets rood, hervat dan de bouwer met de foutmelding. Na 2 mislukte pogingen: STOP.
6. **Diff.** Controleer dat alles gecommit is en schrijf `git diff origin/main...HEAD` naar `.bouw/diff.patch`.
7. **Reviews.** Start `regelwachter` altijd en `ouder` enkel bij zichtbare wijzigingen, tegelijk. Draai `/code-review`, en `/security-review` in de gevallen die de skill `release` noemt. Wacht op alles.
8. **STOP.** Toon één lijst, ernstigste eerst, dubbels samengevoegd. Vraag per punt: oplossen, issue maken of laten.
9. **Herstel.** Hervat dezelfde `bouwer` met enkel de gekozen punten. Herhaal stap 5 en 6, en stap 7 enkel met de reviewers die iets vonden. Maximaal 2 rondes; daarna beslist de gebruiker.
10. **STOP.** Vat samen wat er klaarstaat, wat niet nagekeken is en wat de gebruiker zelf op een telefoon moet bekijken. Vraag akkoord voor de push. Daarna neemt de skill `release` het over.

Merge nooit zelf.
