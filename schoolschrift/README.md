# Schoolschrift

Een webpagina waarop ouders en kinderen zelf info over maximaal 4 secundaire scholen opschrijven
en naast elkaar leggen. De pagina ordent de informatie, het gezin beslist: er is geen totaalscore
en geen winnaar.

Alles komt van de gebruiker zelf, of uit een link van [Zoek je school](https://zoekjeschool.be/) die de
gebruiker bevestigt. De pagina haalt zelf niets op. Er is geen account en geen server die
gegevens krijgt. Enkel het openen van de pagina wordt geteld, met een plaatje (`js/teller.js`). De antwoorden staan in `localStorage`, enkel in die browser. De browser kan ze zelf
wissen. Met "Bewaar een kopie" en "Zet een kopie terug" bewaar je ze als JSON-bestand.

## Openen

De pagina gebruikt JavaScript-modules en werkt daarom niet als je `index.html` rechtstreeks opent.
Start in deze map een kleine webserver en ga naar http://localhost:8000:

    python3 -m http.server 8000

Online zetten kan bij elke host voor statische bestanden. Er is geen buildstap.

## Criteria aanpassen

Alle categorieën, criteria en kleurnamen staan in `js/criteria.js`, met uitleg bovenaan. Verander
nooit het `id` of het `type` van een bestaand criterium, want dan zijn oude antwoorden niet meer
te zien.

## Scholen overnemen van Zoek je school

De knop "Verder in Schoolschrift" opent deze pagina met de gekozen scholen achter `#scholen=` in de
link. Dat deel gaat nooit naar een server. `js/overname.js` beschrijft de vorm en controleert ze.
Bij Zoek je school staat de andere helft in `src/lib/schoolschrift.ts`. Verander je de vorm, pas dan
de twee aan: aan beide kanten bewaakt een test dezelfde voorbeeldlink.

## Online

Deze map is een eigen Netlify-site op `schoolschrift.zoekjeschool.be`, naast de site van Zoek je
school. Zet ze nooit onder `zoekjeschool.be/...`: waarom staat in [CLAUDE.md](../CLAUDE.md). In
Netlify is de *package directory* `schoolschrift` en blijft de *base directory* leeg; de rest staat
in `netlify.toml` hiernaast.

## Tests

    node --test

Er is niets te installeren. De tests kijken ook het contrast van de kleuren in `css/stijl.css` na.

## Bestanden

| Bestand | Rol |
| --- | --- |
| `index.html` | Het geraamte van de pagina, met de Content Security Policy |
| `css/stijl.css`, `css/print.css` | Het scherm (licht en donker) en de afdruk op A4 liggend |
| `fonts/` | Plus Jakarta Sans met zijn licentie (SIL OFL 1.1), zelf gehost |
| `js/criteria.js` | Instellingen: categorieën, criteria, kleuren |
| `js/model.js` | De gegevens en hun regels, zonder DOM |
| `js/opslag.js` | localStorage, versies, en een kopie maken en controleren |
| `js/overname.js` | Scholen uit een link van Zoek je school, zonder DOM |
| `js/vergelijk.js` | Verschillen, gedeelde antwoorden en de totale kost, zonder DOM |
| `js/invullen.js`, `js/tabel.js` | De twee weergaven en de printtabel |
| `js/dom.js` | Hulpjes om elementen te maken, vensters te tonen en de focus te bewaren |
| `js/voorbeeld.js` | De verzonnen scholen |
| `js/teller.js` | Telt een bezoek, met een plaatje in plaats van een script |
| `js/app.js` | Verbindt alles |
| `netlify.toml` | Hoe Netlify de map online zet, met de veiligheidsheaders |

## De vorm van de gegevens veranderen

De opgeslagen gegevens hebben een versienummer. Verander je de vorm, verhoog dan `VERSIE` in
`js/model.js` en voeg in `js/opslag.js` een stap toe aan `MIGRATIES` die de vorige versie omzet.
Gegevens die de pagina niet begrijpt, overschrijft ze nooit uit zichzelf.

## Licentie

De code staat onder de GNU Affero General Public License v3.0 of later, zie [LICENSE](../LICENSE).
© 2026 Stefan Bocken. Wie de pagina voor anderen online zet, moet de broncode aanbieden. Daarom staat
er onderaan een link naar deze repo. Haal die niet weg.

Het lettertype Plus Jakarta Sans heeft een eigen licentie, de SIL Open Font License 1.1, zie
[fonts/OFL.txt](./fonts/OFL.txt).
