# Schoolschrift

Een webpagina waarop ouders en kinderen zelf info over maximaal 4 secundaire scholen opschrijven
en naast elkaar leggen. De pagina ordent de informatie, het gezin beslist: er is geen totaalscore
en geen winnaar.

Alles komt van de gebruiker zelf, of uit een link van [Zoek je school](https://zoekjeschool.be/) die de
gebruiker bevestigt. Behalve het meetscript van Simple Analytics haalt de pagina niets van elders op. Er
is geen account, en wat je invult gaat naar geen enkele server. De antwoorden staan in `localStorage`,
enkel in die browser. De browser kan ze zelf wissen. Met "Bewaar een kopie" en "Zet een kopie terug" bewaar je ze als JSON-bestand.

## Openen

Dit is een pagina van Zoek je school, op `zoekjeschool.be/schoolschrift/`. Start `npm run dev` in de
hoofdmap en ga naar http://localhost:5173/schoolschrift/. De build van de site neemt ze mee.

## Criteria aanpassen

Alle categorieën, criteria en kleurnamen staan in `js/criteria.js`, met uitleg bovenaan. Verander
nooit het `id` of het `type` van een bestaand criterium, want dan zijn oude antwoorden niet meer
te zien.

## Scholen overnemen van Zoek je school

De knop "Verder in Schoolschrift" opent deze pagina met de gekozen scholen achter `#scholen=` in de
link. Dat deel gaat nooit naar een server. `js/overname.js` beschrijft de vorm en controleert ze.
De andere helft staat in `src/lib/schoolschrift.ts`. Verander je de vorm, pas dan
de twee aan: aan beide kanten bewaakt een test dezelfde voorbeeldlink.

## Tests

    npm run test:schoolschrift

Er is niets te installeren. De tests kijken ook het contrast van de kleuren in `css/stijl.css` na.

## Bestanden

| Bestand | Rol |
| --- | --- |
| `index.html` | Het geraamte van de pagina |
| `css/stijl.css`, `css/print.css` | Het scherm (licht en donker) en de afdruk op A4 liggend |
| `js/criteria.js` | Instellingen: categorieën, criteria, kleuren |
| `js/model.js` | De gegevens en hun regels, zonder DOM |
| `js/opslag.js` | localStorage, versies, en een kopie maken en controleren |
| `js/overname.js` | Scholen uit een link van Zoek je school, zonder DOM |
| `js/vergelijk.js` | Verschillen, gedeelde antwoorden en de totale kost, zonder DOM |
| `js/invullen.js`, `js/tabel.js` | De twee weergaven en de printtabel |
| `js/dom.js` | Hulpjes om elementen te maken, vensters te tonen en de focus te bewaren |
| `js/voorbeeld.js` | De verzonnen scholen |
| `js/app.js` | Verbindt alles |

## De vorm van de gegevens veranderen

De opgeslagen gegevens hebben een versienummer. Verander je de vorm, verhoog dan `VERSIE` in
`js/model.js` en voeg in `js/opslag.js` een stap toe aan `MIGRATIES` die de vorige versie omzet.
Gegevens die de pagina niet begrijpt, overschrijft ze nooit uit zichzelf.

## Licentie

De code staat onder de GNU Affero General Public License v3.0 of later, zie [LICENSE](../LICENSE).
© 2026 Stefan Bocken. Wie de pagina voor anderen online zet, moet de broncode aanbieden. Daarom staat
er onderaan een link naar deze repo. Haal die niet weg.

Het lettertype Plus Jakarta Sans heeft een eigen licentie, de SIL Open Font License 1.1, zie
[plus-jakarta-sans-OFL.txt](../public/plus-jakarta-sans-OFL.txt).
