---
paths:
  - "schoolschrift/**"
---

# Schoolschrift

- Gewone HTML, CSS en JavaScript-modules. **Geen build, geen framework, geen pakketten.**
  De CSP in `index.html` staat enkel eigen bestanden toe, plus het meetscript.
- **Eén extern script, en geen ander:** dat van Simple Analytics, op de vaste versie met controlecode
  uit `scripts/meetscript.ts`. Verander je de versie, dan ook in `index.html`; een test bewaakt het.
  Zet nooit `data-simple-event`, `data-mode` of eigen metadata: dan kunnen scholen of antwoorden
  meegaan.
- Invoer en geïmporteerde gegevens komen als tekst op de pagina (`js/dom.js`), nooit als HTML.
- Alle criteria staan in `js/criteria.js`. Verander nooit het `id` of `type` van een bestaand criterium:
  dan zijn oude antwoorden niet meer te zien.
- De vorm van de bewaarde gegevens heeft een versienummer; zie `README.md` in de map.
- Lokaal bekijken: `python3 -m http.server 8137 --bind 127.0.0.1 --directory schoolschrift`.
- Tests: `npm run test:schoolschrift`.
