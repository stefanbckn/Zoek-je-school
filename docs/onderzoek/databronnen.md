# Databronnen — wat er bestaat, en wat bewust ontbreekt

Alle schooldata komt uit het **API-portaal Onderwijs en Vorming**
(`https://onderwijs-api-portaal.vlaanderen.be/documentatie/instellingsgegevens`). Eén API-key
geeft toegang tot alle producten hieronder; geverifieerd, geen aparte aanvraag per product.

De praktische valkuilen bij het ophalen (paginatie, filters, auth) staan **niet hier** maar in
`.claude/rules/data-import.md`, want die heb je nodig terwijl je aan `scripts/` werkt.

## Producten die we gebruiken

| Product | Endpoint | Wat we ermee doen |
| --- | --- | --- |
| Instellingslocatie v1 | `.../instellingsgegevens/instellingslocatie/v1/instellingslocatie` | Adres + WGS84-coördinaten per vestigingsplaats. Basis van de dataset. |
| Instellingen v2 | `.../instellingsgegevens/instelling/v2/instelling` | Naam, net, levensbeschouwing, contact, erkenning, scholengemeenschap, bestuur per school. |
| Onderwijsaanbod SO v2 | `.../onderwijsaanbod_so/v2/ingerichteadministratievegroep` | Koppeling school+vestiging aan richting. Bevat géén inhoudelijke velden. |
| Onderwijsaanbod SO v2 | `.../onderwijsaanbod_so/v2/administratievegroep` | Catalogus van richtingen: finaliteit, graad, onderwijsvorm, studiedomein, studierichting, duaal. |
| Codelijst v1 | `.../codelijst/v1/codelijst/{lijst}` | Decodeert codes (o.a. `soort_bestuur`, `net`). Eenmalig geraadpleegd, niet in het script. |

## Scope: heel Vlaanderen en Brussel

Scope-filter: vestigingsplaatsen met `filter_instellingslocatie_hoofdstructuur=311` (gewoon
voltijds secundair onderwijs). **Sinds 0.12.0 gaat alles mee wat die filter teruggeeft.** Tot dan
werd er client-side op `instellingslocatie_provincie === 'Provincie Antwerpen'` gefilterd en ging
ruim driekwart meteen weg.

**Brussel hoort erbij en vraagt geen extra filter.** De bron is de API van de Vlaamse
onderwijsadministratie, dus er zit per definitie enkel onderwijs van de Vlaamse Gemeenschap in;
de Brusselse vestigingen zijn de Nederlandstalige scholen. Franstalige scholen komen er niet in
voor. Verdeling geverifieerd op 02/09/2026: Oost-Vlaanderen 569, Antwerpen 560, West-Vlaanderen
461, Limburg 277, Vlaams-Brabant 204, Brussel 80.

De API heeft géén provinciefilter (`filter_instellingslocatie_provincie` geeft HTTP 400); het
provincieveld staat wel op elke vestigingsplaats.

## Gemeentenaam: deelgemeente, niet fusiegemeente

`instellingslocatie_gemeente` bevat de **deelgemeente zoals de school ze zelf opgeeft**, niet de
fusiegemeente. Dat is zo bedoeld: de technische specificatie (Instellingslocatie v1.8,
23/10/2024, p. 7) omschrijft het veld als "Deelgemeente van de instellingslocatie", en
`instellingslocatie_gemeente_nis` als "Niscode van de fusiegemeente". Bron:
<https://onderwijs-api-portaal.vlaanderen.be/system/files/api/doc/2026-02/20241023_Instellingslocatie_v1_8.pdf>

Gevolg: bij de fusies van 01/01/2025 draagt de niscode al de nieuwe gemeente, maar de naam blijft
de plaatsnaam van de school (bv. 73110 met "Bilzen", "Munsterbilzen" en "Hoeselt", nooit
"Bilzen-Hoeselt"). Om dezelfde reden staan Berchem en Sint-Andries apart van Antwerpen en Brugge.

Op 24/09/2026 als mogelijke fout gemeld bij de Centrale Cel ICT van Onderwijs en Vorming. Hun
antwoord van 02/10/2026: het veld werkt zoals bedoeld, enkel de omschrijving in de specificatie
wordt verduidelijkt. **Er komt dus geen correctie in de data.** De overrides voor de zes
fusiegemeenten in `scripts/steden.ts` zijn blijvend, en groeperen hoort op niscode te gebeuren,
nooit op dit naamveld. De actuele gemeentenaam staat wel in het Adressenregister van
Basisregisters Vlaanderen, via `best_address_id`.

## Finaliteit is officieel beschikbaar, niet afgeleid

Codes: `DO` Doorstroomfinaliteit, `DU` Dubbele finaliteit, `A` Arbeidsmarktfinaliteit,
`E` NVT (eerste graad), `7E` n.v.t. (7e leerjaar). Dekking geverifieerd: 758/758 richtingcodes
in ons aanbod staan in de catalogus; 2909 van 3021 catalogusrecords hebben een finaliteit. De
12 richtingen in onze data zonder finaliteit zijn HBO5 (9), eerste graad (2) en OKAN (1),
terecht leeg.

⚠️ Een eerdere versie van de projectdocumentatie beweerde dat finaliteit in
`/ingerichteadministratievegroep` zit. **Dat klopt niet**: dat endpoint heeft 11 velden en geen
enkel inhoudelijk veld. Wie enkel daar kijkt, concludeert ten onrechte dat finaliteit niet
bestaat in de API.

## Studiedomein wel, studiegebied niet

`administratievegroep_domein` geeft de acht studiedomeinen van de matrix, plus
domeinoverschrijdend. Live geverifieerd op 03/09/2026: 998 van de 1010 richtingcodes in onze
dataset hebben er een.

`administratievegroep_studiegebied` is de indeling van vóór de modernisering en is in de bron
zo goed als leeg (8 van de 1160 records voor hoofdstructuur 311). Reken er niet op, en bouw er
geen filter op. Beide staan uitgewerkt in [matrix-studiedomein.md](./matrix-studiedomein.md).

## Wat er NIET in zit

- **Infodagen en infomomenten.** De volledige catalogus is nagekeken: geen enkel product bevat
  ze. onderwijskiezer.be heeft ze wel, maar valt juridisch af (zie onder).
- **Aanmelden.** Geen veld in de API (opnieuw nagekeken op 17/12/2026). Het staat wel per
  vestigingsplaats in het onderwijsaanbod op data-onderwijs.vlaanderen.be, van 1 februari tot
  30 juni. Zie [aanmelden-inventaris.md](./aanmelden-inventaris.md).
- **Doorstroommatrix** (welke richting van de derde graad volgt op welke van de tweede).
  `/administratievegroep` levert finaliteit, graad, leerjaar, onderwijsvorm, studiegebied,
  studierichting, duaal, modulair, niche, stem-categorie en gemoderniseerd. Geen enkel veld
  verwijst naar een voorafgaande of volgende richting. Zie ROADMAP.md.
- **Loopbaan- en doorstroomcijfers.** Zie [scholenkompas.md](./scholenkompas.md).

## Bewust niet gebruikt

- **Inschrijvingsaantal SO** (`.../inschrijvingsaantal_so/v1/inschrijvingsaantal`) werkt op
  dezelfde key en geeft leerlingenaantallen per richting per school, inclusief man/vrouw.
  Bewust niet opgenomen, beslist door de gebruiker. Reden om het niet stilletjes toe te voegen:
  de cijfers lopen achter op het aanbod (aanbod schooljaar 2026, aantallen schooljaar 2024), en
  leerlingenaantallen nodigen uit tot een populariteitsranglijst die deze site niet wil zijn.
- **Directeursnaam** (`instelling_directeur`): persoonsgegeven, en voor een zoeksite overbodig
  naast telefoon en website. Beslist door de gebruiker.

## Juridisch uitgesloten

`onderwijskiezer.be` (CLB) heeft studieaanbod mét finaliteit, infomomenten én de doorstroom per
richting, maar de algemene voorwaarden verbieden kopiëren, reproduceren en herdistribueren van
hun materiaal. **Enkel naar linken mag.** Niet als databron gebruiken.

### OKAPI, de API van Onderwijskiezer (nagekeken 05/10/2026)

Onderwijskiezer heeft een eigen API: <https://okapi.onderwijskiezer.be/>, spec op
`/swagger/swagger.json` (titel "OKAPI", versie 0.1). Wat de spec effectief bevat:

- Negen GET-endpoints: `/api/beroepen`, `/api/beroepen/{beroepId}`, `/api/clbs`,
  `/api/clbs/{clbId}`, `/api/instellingclbrelations`, `/api/instellingen`,
  `/api/instellingen/{instellingId}`, `/api/opleidingen`, `/api/opleidingen/{depCode}`.
  `/api/instellingen` neemt onder meer `clb_id` en `postcode` als filter.
- **Geen endpoint voor infomomenten.** Of ze ergens anders in zitten, is niet te zien.
- Elk endpoint vraagt een `apikey`-header. Zonder key: `401 Unauthorized`.
- De spec beschrijft **geen responsvelden**. Hoe een CLB-record of een relatie eruitziet, en
  welke sleutel een instelling heeft (instellingsnummer van Onderwijs of een eigen id), weten
  we pas met een key. Niet invullen op goed geluk.
- Key aanvragen bij Geert Wittoek (Vrij CLB Netwerk), `geert.wittoek@vrijclbnetwerk.be`.

**Status: niet bruikbaar tot er schriftelijke toestemming is.** Een API-key verandert de
voorwaarden van hierboven niet vanzelf.

**Antwoord van Geert Wittoek (oktober 2026):**

- OKAPI bevat enkel basisinformatie die ook op Onderwijskiezer staat: opleidingen,
  instellingen, CLB's en beroepen.
- **De infomomenten zitten er niet in.** Die worden door CLB'ers en scholen ingegeven.
- Elk gebruik van OKAPI wordt voorgelegd aan hun werkgroep. Er is geen vrije toegang.
- Onderwijskiezer wordt opnieuw gebouwd met een externe partner, met als doel online in
  **september 2027**. Daar hoort een nieuwe, wellicht uitgebreidere API bij.
- Hij vond het nu te vroeg om over OKAPI te beslissen en vroeg om **opnieuw contact op te
  nemen in maart/april 2027**, wanneer de nieuwe API duidelijker is.

Dus: tot dan niets bouwen op OKAPI, ook de CLB-koppeling niet. In maart/april 2027 dezelfde
drie vragen opnieuw stellen (hergebruik en voorwaarden, infomomenten in de nieuwe API, CLB per
school), nu voor de nieuwe API.

Waarom het interessant is: `/api/instellingclbrelations` zou het CLB per school geven, nuttig
op de schoolfiche omdat het CLB voor ouders het aanspreekpunt is bij twijfel over de keuze.

## Licentie van de data zelf

Het API-portaal publiceert **geen expliciete hergebruikslicentie** bij deze producten
(nagekeken 27/08/2026). De data in `public/data/` valt dus niet onder de AGPL van de code: die
blijft van Onderwijs en Vorming. Niet gokken dat het open data is; bij twijfel navragen bij het
portaal.
