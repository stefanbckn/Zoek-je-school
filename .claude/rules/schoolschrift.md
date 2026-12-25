---
paths:
  - "schoolschrift/**"
---

# Schoolschrift

- Gewone HTML, CSS en JavaScript-modules. **Geen build, geen framework, geen pakketten.**
  De CSP in `index.html` staat enkel eigen bestanden toe, plus het telplaatje.
- **Geen externe scripts**, ook niet dat van Simple Analytics; waarom staat in CLAUDE.md. Tellen gebeurt
  met een plaatje met een vast adres (`js/teller.js`): voeg er nooit iets over de scholen of de
  antwoorden aan toe.
- Invoer en geïmporteerde gegevens komen als tekst op de pagina (`js/dom.js`), nooit als HTML.
- Alle criteria staan in `js/criteria.js`. Verander nooit het `id` of `type` van een bestaand criterium:
  dan zijn oude antwoorden niet meer te zien.
- De vorm van de bewaarde gegevens heeft een versienummer; zie `README.md` in de map.
- Lokaal bekijken: `python3 -m http.server 8137 --bind 127.0.0.1 --directory schoolschrift`.
- Tests: `npm run test:schoolschrift`.
