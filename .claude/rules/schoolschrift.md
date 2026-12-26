---
paths:
  - "schoolschrift/**"
---

# Schoolschrift

- Een pagina van de site, gewone HTML met JavaScript-modules. **Geen framework, geen pakketten.** Vite
  bundelt ze mee; de kopbalk, de voettekst, het thema en het meetscript komen uit `vite.config.ts`.
- Kleuren komen uit `src/index.css`. In `css/stijl.css` gelden regels op een kaal element enkel binnen
  `.schrift`, anders veranderen ze ook de kopbalk en de voettekst.
- **Geen ander extern script**, ook niet elders op de site; waarom staat in CLAUDE.md. Zet nooit
  `data-simple-event`, `data-mode` of eigen metadata: dan kunnen scholen of antwoorden meegaan.
- De strenge CSP (`SCHRIFT_CSP` in `scripts/meetscript.ts`) zit enkel in de build. Test een wijziging
  dus ook met `npm run build` en `npm run preview`.
- Invoer en geïmporteerde gegevens komen als tekst op de pagina (`js/dom.js`), nooit als HTML.
- Alle criteria staan in `js/criteria.js`. Verander nooit het `id` of `type` van een bestaand criterium:
  dan zijn oude antwoorden niet meer te zien.
- De vorm van de bewaarde gegevens heeft een versienummer; zie `README.md` in de map.
- Lokaal bekijken: `npm run dev`, dan http://localhost:5173/schoolschrift/.
- Tests: `npm run test:schoolschrift`.
