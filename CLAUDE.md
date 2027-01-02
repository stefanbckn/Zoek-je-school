# Zoek je school — projectconventies

Zoeker voor middelbare scholen (voltijds gewoon secundair onderwijs) in Vlaanderen en Brussel,
voor ouders die een school kiezen. Volledig client-side (Vite + React + TypeScript + Tailwind
v4), gehost op Netlify, zonder backend en zonder database.

## Begin van elke sessie

Een SessionStart-hook in `.claude/settings.json` zet de open GitHub-issues bij de start in je
context. Meld ze kort in je eerste antwoord. Staat er niets open, zeg dat in één zin.

## Harde productregels

Deze liggen vast. Keer ze niet om zonder de gebruiker.

- **Geen accounts, geen login, geen cookies, geen persoonsgegevens.** Bezoekersaantallen worden
  geteld met Simple Analytics: zonder cookies, zonder IP-adressen, met respect voor Do Not Track.
  Dat is de enige meting op de site, en de voorwaarde blijft dat er niets bijkomt dat een
  bezoeker herkenbaar maakt. Verder bewaart de site niets, behalve de themakeuze en
  Schoolschrift in `localStorage`. Het script komt uit `vite.config.ts`, op een **vaste versie met een
  controlecode** (`scripts/meetscript.ts`), en heeft bewust géén `data-collect-dnt`; de
  bijbehorende CSP-regels staan in `netlify.toml`. **Ruim dit niet op** als een schending van een
  privacyregel: het is een genomen beslissing (commit `0849547`), en de privacyverklaring
  (`/privacy/`) vertelt ze aan de bezoeker.
- **Schoolschrift bewaart wel, op `zoekjeschool.be/schoolschrift/`** (beslist door de gebruiker op
  25/12/2026: het moet aanvoelen als één site). De notities van het gezin staan daar in
  `localStorage`, en elk script op dit domein kan daar technisch bij. Daarom: **zet er nooit een ander
  extern script op, op geen enkele pagina, en het meetscript nooit zonder controlecode.** De CSP in
  `netlify.toml` laat enkel dat ene bestand toe, en Schoolschrift krijgt er in `vite.config.ts` een
  strengere bij. In de link gaan enkel gegevens uit de dataset mee, plus de afstand in
  vogelvlucht en de reistijden die de fiche al berekende (beslist door de gebruiker op 28/12/2026, bij
  3.2.0). Alles staat achter het `#`, dus nooit naar een server. **Het adres, het zoeklabel en de
  coördinaten van de bezoeker gaan nooit mee**, en de klik doet geen enkele routecall; zie
  `src/lib/schoolschrift.ts`.
- **Geen backend.** De scholendata wordt build-time opgehaald en als statische JSON
  meegecommit. De enige live calls uit de browser zijn geolocatie, de reistijd met openbaar
  vervoer, onze eigen Netlify Function voor de fietsroute, en het telbericht van Simple
  Analytics.
- **Geen ranglijsten, geen scores, geen kwaliteitsoordeel over scholen.** Cijfers over
  leerlingen zijn context met uitleg, nooit een rapport.
  - **Kiezen doet het gezin in Schoolschrift, zonder punten** (beslist door de gebruiker op
    25/12/2026, bij 3.0.0). Het beslisblad "Jullie keuze", dat wel punten optelde, is toen
    weggehaald. Kind en ouders kiezen er elk apart "blijft over", "twijfel" of "valt af". Bouw
    geen score, volgorde of winnaar terug, hier niet en daar niet. Eén ding mag wel, het zat in de
    opdracht: kind en ouders geven per school elk een eigen indruk van 1 tot 5. Tel die nooit op.
- **Geen advertenties en geen betaalmuur.** Een donatieknop kan; commercieel worden kost ons de
  toegang tot Transitous. Eén bewuste uitzondering: de **Simple Analytics-badge** in de footer.
  Die is de prijs voor hun gratis plan (zonder badge sluiten ze het dashboard af) en is dus geen
  overtreding om op te ruimen. Hij staat lokaal in `public/`, niet van hun badgeserver, zodat
  er geen extra live call bijkomt.
- De code staat onder **AGPL-3.0**. Twee dingen in de footer zijn daarom geen opsmuk maar een
  verplichting: de **broncodelink** (AGPL artikel 13) en de **contactregel `info@zoekjeschool.be`**
  (voorwaarde van Transitous). Ook de attributie van openrouteservice en Transitous moet
  zichtbaar blijven.
- De data in `public/data/` valt **niet** onder de AGPL: die blijft van Onderwijs en Vorming.
- **Geen enkele hardgecodeerde schoolnaam of richting in de code.** Alles komt uit de dataset. Enige
  uitzondering: het voorbeeld in `schoolschrift/js/voorbeeld.js`, met scholen die duidelijk verzonnen zijn.
- **Ouders bereiken ons via de mailto-link in de footer**, niet via een formulier: dat vraagt een
  backend en een verwerking van persoonsgegevens.

## Regel: nooit gokken

Verzin nooit een API-endpoint, veldnaam of URL. Alles wat in dit project genoteerd staat, is
geverifieerd door de respons effectief op te halen. Werkt iets niet meer of blijkt een veld niet
te bestaan: **zeg dat expliciet en stel een alternatief voor.** Verzin geen vervanging.

## Commando's

```
npm run dev          # dev-server, poort via process.env.PORT, standaard 5173
npm run build        # tsc -b && vite build — moet slagen na elke afgeronde stap
npm run lint         # oxlint
npm test             # vitest, daarna node --test voor schoolschrift/; ook in CI bij elke push en PR
npm run rooktest     # Playwright tegen de LIVE site; Simple Analytics wordt in de test geblokkeerd
                     # ROOKTEST_URL=<deploy preview> om een preview te testen
npm run fetch-data   # data verversen; vraagt een API-key, hoort NIET bij elke build
node scripts/kleurcheck.mjs   # contrast + kleurenblindheid; draai dit na elke kleurwijziging
node scripts/linkcheck.mjs    # controleert of alle externe links nog werken; past niets aan
                              # exitcode 2 = bevindingen, 1 = script stukgelopen
node scripts/onderhoud.mjs    # verouderde pakketten, lekken, einddatum Node, versies Actions
                              # na npm ci; zelfde exitcodes als de linkcheck
```

Netlify bouwt elke push op `main` en deployt vanaf daar. Feature branches gaan via een PR.

De workflow `controles.yml` (in Actions: "Links en kleuren") draait de kleurcheck bij elke PR die aan `src/index.css` komt, en de
linkcheck per kwartaal. Vindt de linkcheck iets, dan opent hij één issue met het label `links`
en werkt dat bij in plaats van er elk kwartaal een nieuw te maken.

De workflow `rooktest.yml` (in Actions: "Rooktest live site") loopt elke maandag één keer door
zoekjeschool.be: zoeken, de fiche, fiets en OV, de getekende fietsroute en de dieplink naar de
planner van Transitous. Faalt hij, dan wacht hij 20 minuten en probeert hij het nog één keer,
zodat een korte storing bij een dienst geen vals alarm geeft. Faalt ook die herkansing, dan
opent of werkt hij één issue bij met het label `rooktest`, en slaagt hij weer, dan sluit hij
het. Hij draait bewust live en niet bij elke PR:
de fouten die hij vangt (CSP, keys in Netlify, de function, dieplinks bij anderen) bestaan
enkel daar. **Laat de blokkade van Simple Analytics in `e2e/zoeker.e2e.ts` staan**, anders telt
elke run als bezoek.

De workflow `onderhoud.yml` ("Onderhoudsrapport") draait de eerste van elke maand
`scripts/onderhoud.mjs` en houdt één issue met het label `onderhoud` bij: de body is telkens de
stand van nu. Hij vult de Dependabot-alerts aan, die los van elke build komen zodra GitHub een
nieuw lek kent. Updates uit dat rapport zijn een PATCH, tenzij er iets wezenlijks verandert aan
hoe de site werkt. **Vervang een gemelde link
nooit blind:** een adres dat 200 teruggeeft is niet automatisch de juiste pagina.

## Valkuilen van deze machine

- **Start de dev-server zelf** met `npm run dev` in een aparte shell; koppel de preview daarna
  vast aan `http://localhost:5173`.
- **`.claude/launch.json` is bewust attach-only** (enkel een `url`, geen `runtimeExecutable`).
  Laat je de preview-tool de server spawnen, dan botst dat op een sandbox-`EPERM`. Dit is al
  twee keer opnieuw uitgevonden (25/08/2026 en 27/08/2026). Zet er geen
  `runtimeExecutable`/`runtimeArgs` in.

## Versies, branches en releases

- **Nooit pushen zonder expliciet akkoord op dat moment.** Committen mag vrij; één akkoord geldt
  niet voor volgende pushes.
- **Vraag eerst of het MAJOR, MINOR of PATCH wordt, vóór je een branch aanmaakt.** Ook bij een
  kleine vraag die niet in de roadmap staat. Niet zelf inschatten, de gebruiker beslist.
- Kleine stappen, één commit per afgeronde stap, en `npm run build` moet per stap slagen.
- Het versienummer op de site komt uit `package.json` via `__APP_VERSION__` en staat in de
  footer, met een link naar de changelog.

De volledige werkwijze (changelog, tags, dataverversing, PR-afspraken) staat in de skill
**`release`**. Roep die aan zodra er een versie, een branch, een tag of een dataverversing in
het spel is.

## Waar hoort wat

Eén onderwerp staat op één plaats. Zet je iets bij, kies de plaats bewust.

| Waar | Wat |
| --- | --- |
| Dit bestand | Wat altijd geldt, in elke sessie |
| `.claude/rules/*.md` | Conventies per gebied; laden vanzelf bij het juiste bestand |
| `docs/onderzoek/*.md` | Bronnenonderzoek per thema; laadt nooit vanzelf, open wat je nodig hebt |
| [ROADMAP.md](./ROADMAP.md) | Wat er nog komt, in volgorde, en wat bewust geschrapt is |
| [CHANGELOG.md](./CHANGELOG.md) | Wat een bezoeker per versie gemerkt heeft |
| [GitHub Issues](https://github.com/stefanbckn/Zoek-je-school/issues) | Wat kapot is |

**Lees ROADMAP.md vóór je begint** wanneer er een versienummer of een `v0.x.y`-branch valt, er
gevraagd wordt wat er nu aan de beurt is, of er een functionaliteit besproken wordt die nog niet
bestaat. Bij bugfixes, refactors en tekstwijzigingen hoeft het niet.
