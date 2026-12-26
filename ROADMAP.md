# Roadmap — Zoek je school

Wat er nog komt. Wat er al is, staat in [CHANGELOG.md](./CHANGELOG.md); de projectconventies in
[CLAUDE.md](./CLAUDE.md) en `.claude/rules/`, en het bronnenonderzoek per thema in
[docs/onderzoek/](./docs/onderzoek/).

**Wat hier hoort, en wat niet.** Dit bestand houdt de **volgorde** bij van wat er nog niet is,
en het onderzoek naar wat nog niet af is. Wat af is, wordt hier leeggehaald in plaats van te
blijven staan.

| Waar | Wat |
| --- | --- |
| Hier | De volgorde, plus het onderzoek naar wat nog niet af is |
| [docs/onderzoek/](./docs/onderzoek/) | Afgerond of doodgelopen bronnenonderzoek, per thema |
| `.claude/rules/` | Regels die vastliggen en niet omgekeerd mogen worden |
| [CHANGELOG.md](./CHANGELOG.md) | Wat een bezoeker gemerkt heeft |
| [GitHub Issues](https://github.com/stefanbckn/Zoek-je-school/issues) | Wat kapot is |

Zo staat elk stuk op één plaats. Bij de opruimronde van 03/09/2026 zijn de secties over 0.2.0,
0.2.1, 0.3.0, 0.11.0 en 0.12.0 op die manier verdeeld; ze stonden hier grotendeels dubbel, en de
sectie over 0.2.0 beschreef de netfilter nog met de achterhaalde waarde "Stedelijk". Later die
dag zijn ook het afgeronde onderzoek naar aanmelden, ScholenKompas, de GOK-routes en de
De Lijn-API naar `docs/onderzoek/` verhuisd. Op 07/09/2026 volgde het onderzoek naar de uitleg
voor ouders diezelfde weg, na 2.2.0 en 2.3.0:
[docs/onderzoek/uitleg-voor-ouders.md](./docs/onderzoek/uitleg-voor-ouders.md).

**Versienummers staan hier niet bij wat er nog moet komen — bewust.** Een nummer krijgt een
thema pas op het moment dat het af is en naar `main` gaat. Zo kan elk stuk los uitgebracht
worden zonder dat alles eronder verschuift, en klopt SemVer vanzelf: nieuwe functionaliteit is
een MINOR, ook als het maar één filter is. Deze tabel houdt dus de **volgorde** bij, niet de
nummering. De regels voor het nummeren zelf staan in de skill `release`
(`.claude/skills/release/SKILL.md`).

(Deze nummering verving eerder al de oorspronkelijke backlog-nummering uit de opzet; de oude
v0.2 "Reizen" is deels opgeleverd als 0.1.1. Dat vooraf nummeren is nu helemaal losgelaten.)

## Uitgebracht

Wat er per versie veranderd is, staat in [CHANGELOG.md](./CHANGELOG.md) — niet hier.

| Versie | Thema | Inhoud |
| --- | --- | --- |
| **0.1.0** | Basis | Vestigingen → campussen, afstand (hemelsbreed), filters (net/gemeente/naam), kaart, detailpaneel, URL-state, mobiel |
| **0.1.1** | Fiets | Fietsafstand/-tijd per school in detailpaneel (OpenRouteService via api.heigit.org) |
| **0.2.0** | API Onderwijs Vlaanderen | Schooldata via API · studieaanbod + finaliteit per vestiging · net-onderscheid via soort_bestuur. Infodagen geschrapt: geen bron |
| **0.2.1** | UI-verbeteringen | Actieve filters onder de zoekbalk + reset · kleurenpalet herzien (kleurenblindheid) · thema's/dark mode |
| **0.3.0** | Openbaar vervoer + pagineren | AGPL-3.0-licentie · reistijd met bus/trein via Transitous · contactgegevens in de footer · lijst pagineren |
| **0.4.0** | Dieplinks + opgeruimd detailpaneel | Link naar de rit in de Transitous-planner en naar de fietsroute op de ORS-kaart · adres en contactgegevens bovenaan het detailpaneel, reisinfo apart onder "Hoe geraak je er?" |
| **0.5.0** | Lege adressen wegfilteren | Adressen zonder studieaanbod standaard verborgen, met teller boven de lijst en een vinkje in de filterkolom om ze terug te tonen |
| **0.6.0** | Campussen vergelijken | 2–4 adressen naast elkaar in één tabel (afstand, scholen, aanbod per graad, contact), aan te vinken vanaf de resultatenkaarten en afdrukbaar naar papier of PDF |
| **0.7.0** | UI-details | "Hemelsbreed" heet "in vogelvlucht" op alle plaatsen · versienummer met changelog-link onderaan in de footer |
| **0.8.0** | Disclaimer + over deze site | Paneel "Over deze site" met herkomst, bewerkingen, privacy en disclaimer (deelbaar via `?over=1`), te openen vanuit de kop én de footer · korte disclaimerregel altijd zichtbaar in de footer |
| **0.10.0** | GOK-leerlingenkenmerken | Vier leerlingenkenmerken per school in het detailpaneel (opleiding moeder, schooltoeslag, thuistaal, buurt) én als rijen met balkje in de vergelijkingstabel, met schooljaar, teldatum en de kadering dat het indicatieve achtergrondcijfers zijn · automatisch opgehaald uit de AgODi-xlsx, join op 266 van de 272 scholen |
| **0.9.0** | Uitleg- en helppaneel | Paneel "Hoe werkt deze site?" in de kop met uitleg bij zoeken, filteren, één adres bekijken en vergelijken, plus een blok over wat de site niet toont (deelbaar via `?help=1`) |
| **0.11.0** | Markers clusteren | Nabije adressen op de kaart samengevoegd tot één bol met het aantal erin, die bij klikken en inzoomen uit elkaar valt · vanaf zoom 16 staan alle markers los |
| **0.12.0** | Heel Vlaanderen en Brussel | Alle 2145 vestigingen op 1075 adressen in één keer geladen in plaats van enkel provincie Antwerpen · filter op provincie · gemeentefilter met zoekveld, resultaataantallen en enkel gemeenten die nog resultaten hebben |
| **1.0.0** | De matrix | Alle 572 studierichtingen als raster van studiedomein × finaliteit per graad, in een paneel achter "Alle richtingen" (`?matrix=1`) · teller per richting binnen de gekozen gemeente of straal, ook wanneer die nul is · klikken filtert de lijst op die richting en graad · filter op studiedomein in de filterkolom |
| **2.2.0** | De eerste graad uitgelegd | 1A, 1B, 2A en 2B op `/uitleg/`, met per leerjaar de uren basisvorming, differentiatie en basisoptie en de bron erbij · steunknop ook onderaan die pagina |
| **2.3.0** | Aanmelden en inschrijven | Nieuwe pagina `/uitleg/inschrijven/` met de procedure voor het 1ste jaar, de twee tests van Onderwijskiezer, voorrang en ordening, en een link naar de officiële data · schakelaar tussen de twee uitlegpagina's · knop in de kop heet nu "Uitleg voor ouders" |
| **2.4.0** | Mobiel | Sticky resultatenbalk met de filterknop en de lijst/kaart-schakelaar erop · filters als eigen scherm met een teller op de sluitknop · kaart die het scherm vult · vergelijking als stapel per adres in plaats van een tabel · tip over deelgemeenten pas bij het typen · tikdoelen op 44 px · kaart past zich op de resultaten in (#42, #43, #36) |
| **2.5.0** | Toetsenbord en schermlezer | Suggesties onder de zoekbalk met de pijltjes te kiezen · vensters die de focus bijhouden · een melding wanneer een locatie niet gevonden wordt · mislukte reistijden proberen opnieuw |
| **2.6.0** | Jullie keuze | Beslisblad in het vergelijkingsvenster naast de gegevens: elf infodagvragen met een notitie per adres, een gewicht en een beste en tweede keuze per onderwerp, en daaruit de eigen volgorde van de ouders · niets bewaard, wel een waarschuwing voor het verloren gaat · afdrukbaar leeg of ingevuld |
| **2.7.0** | Gemeentepagina's (proef) | Eigen build-time pagina op `/gemeente/<slug>/` voor Mechelen en Brugge, op niscode gegroepeerd, met dieplinks naar de zoeker |
| **2.8.0** | Kopbalk overal | Gemeente- en uitlegpagina's dragen dezelfde kopbalk als de zoeker, met kruimelpad en themaknop |
| **2.9.0** | Antwerpen en Brussel | Pagina's voor Antwerpen (per district) en het Brussels gewest (per gemeente), met inhoudsopgave |
| **2.10.0** | Gent | Pagina voor Gent |
| **2.11.0** | Alle centrumsteden | Aalst, Genk, Hasselt, Kortrijk, Leuven, Oostende, Roeselare, Sint-Niklaas en Turnhout: alle dertien Vlaamse centrumsteden gedekt |
| **2.12.0** | Alle gemeenten met een school | 172 gemeentepagina's, de niet-centrumsteden afgeleid uit de dataset · andere opbouw onder 5 scholen · juiste namen voor zes fusiegemeenten · sitemap gegenereerd in plaats van gecommit |
| **2.13.0** | Herkomst via gemeentepagina | Links van een gemeentepagina naar de zoeker dragen `ref=gemeente-<naam>`, zichtbaar in Simple Analytics |
| **2.14.0** | Meerdere studierichtingen | "Zoek op studierichting" toont een lijst met elke richting die het getypte stukje in de naam heeft, met graad en aantal adressen · meerdere richtingen kiezen, een adres blijft staan als het er minstens één aanbiedt · "Kies alle" · een klik in de matrix voegt toe in plaats van te vervangen · oude links blijven werken |
| **2.15.0** | Van jullie keuze | Op elk kaartje een regel met de gekozen richtingen die dat adres heeft (vanaf twee keuzes) · gekozen richtingen gemarkeerd in het studieaanbod van de fiche · de filter blijft bewust een OF, een EN-filter is niet gebouwd (beslist door de gebruiker op 05/11/2026) |
| **2.17.0** | Matrix: eerste graad | Derde keuze "Eerste graad" in "Alle richtingen", geen raster maar een lijst per leerjaar: 1A en 1B, basisopties 2A, basisopties 2B (met de combinaties) · aantal adressen per leerjaar, een klik zoekt op de optie in 2A en 2B samen · het leerjaar komt uit de officiële naam van elke aangeboden rij · de Franstalige BuSO-jaren en opleidingsvorm 4 staan er niet in |
| **2.18.0** | Vindbaarheid | Overzicht van alle gemeentepagina's op `/gemeente/`, met één link in de footer · buurgemeenten linken naar hun eigen pagina · nieuwe titels en beschrijvingen voor de zoeker, de uitleg en de gemeentepagina's · aso, tso, kso en bso naast de finaliteit op `/uitleg/` |
| **2.21.0** | Waar zitten de andere jaren | In de fiche: een blok met de jaren die op dit adres ontbreken en de adressen waar dezelfde school ze wel inricht, in beide richtingen (middenschool en bovenbouw), op 230 adressen · een regel onder elke richting van de tweede graad zonder jaar 5 en 6 in haar studiedomein op dit adres · met de schoolnaam erbij als er meerdere scholen op het adres staan · enkel dezelfde school, nooit "nergens", geen "logische vervolgrichting" |
| **2.22.0** | Eigen 404-pagina | Nederlandse pagina met kopbalk, footer en één knop naar de startpagina op elk adres dat niet bestaat · bewust geen link naar `/gemeente/` in de tekst: ouders zoeken liefst vanaf hun adres |
| **2.23.0** | Gemeentepagina herwerkt | De pagina vertrekt van "Voor welk jaar zoek je?" · bij elke school een balkje van 1 tot 6 met de jaren in woorden, en of het 1ste jaar enkel 1A of 1B is · scholen, kaart, districten en buurgemeenten volgen de keuze · de studiedomeinen en wat ontbreekt in één lijst |
| **3.0.0** | Schoolschrift | Van de vergelijker naar een eigen schrift op `/schoolschrift/`, met de gekozen scholen al ingevuld · kind en ouders kiezen elk apart of een school overblijft · vervangt "Jullie keuze" uit 2.6.0 |

## Nog te doen

In volgorde. Het bovenste is het eerstvolgende; het nummer wordt bij de merge toegekend.

**Stand op 09/09/2026, van de gebruiker.** De site doet wat ze moet doen. Van wat hier nog staat
hoort er één ding echt bij, **aanmelden**, en is de rest nice to have: leuk als het lukt, geen
reden om er iets voor uit te stellen. Dat verandert de volgorde hieronder, niet de
inhoud: aanmelden stond bewust buiten de rij omdat er geen bron voor is, en staat nu bovenaan
mét die beperking erbij.

**Op 02/11/2026** heeft de gebruiker meerdere studierichtingen kiezen bovenaan gezet, boven
aanmelden. Dat is uitgebracht in 2.14.0; de eerste graad in de matrix kwam eruit voort en is
uitgebracht in 2.17.0.

**Op 18/12/2026** heeft de gebruiker aanmelden geparkeerd, zie hieronder. Daardoor staat er
in de tabel geen punt meer dat "echt" bij de site hoort: alles wat overblijft is nice to have.

| # | Thema | Inhoud | Status / blocker |
| --- | --- | --- | --- |
| 1 | Wat volgt er na deze richting? | Tonen welke richting van de derde graad officieel aansluit op een richting van de tweede graad, ook buiten dit adres | *Nice to have.* **Deel 1 uitgebracht in 2.21.0** (wat er op dit adres ontbreekt en waar dezelfde school het wel heeft). **Deel 2, de officiële doorstroommatrix, heeft nog geen bron**: niet in het API-portaal. Zie hieronder |
| 2 | Dropouts + doorstroom hoger onderwijs | Vroegtijdige schoolverlaters en rechtstreekse doorstroom naar het hoger onderwijs, per school | *Nice to have.* **Bron gevonden, data afgesloten.** Staat per school in ScholenKompas, maar daar is download uitgezet (`allowDataAccess: false`); niet in Dataloep (enkel Vlaams + gemeente) en niet in het API-portaal. Volgende stap is de cijfers opvragen onder het recht op hergebruik, zie [docs/onderzoek/scholenkompas.md](./docs/onderzoek/scholenkompas.md) |
| 3 | Infodagen | Infomomenten en opendeurdagen per school | *Nice to have.* **Geen bron.** In 0.2.0 al geschrapt en sindsdien niets veranderd: de volledige catalogus van het onderwijsportaal is nagekeken en geen enkel product bevat ze. onderwijskiezer.be heeft ze wel maar valt juridisch af, en hun API (OKAPI) bevat ze niet (bevestigd door de beheerder, oktober 2026). **Volgende stap: maart/april 2027** opnieuw contact opnemen over de nieuwe Onderwijskiezer-API, die tegen september 2027 komt. Dan ook de CLB per school meevragen. Zie [docs/onderzoek/databronnen.md](./docs/onderzoek/databronnen.md). Tot dan valt er niets te bouwen |
| 4 | Praktisch | Fietsvriendelijkheid route, fietsenstalling, fietsbus, afstand tot halte, warme maaltijden, opvang | Afstand tot halte: **bron gevonden** (`/haltes/indebuurt/{lat,lng}` bij De Lijn, zie [docs/onderzoek/openbaar-vervoer.md](./docs/onderzoek/openbaar-vervoer.md)). Rest nog te onderzoeken |
| 5 | Code in het Engels | Namen, comments, bestandsnamen en de sleutels in de JSON-data in het Engels; wat een bezoeker ziet blijft Nederlands | *Voorkeur van de gebruiker, geen functionaliteit.* **Klaar om te bouwen.** Een bezoeker merkt er niets van. Plan en afbakening: zie [Code in het Engels](#code-in-het-engels-besproken-15122026) hieronder |
| 6 | Richtingen in en rond je gemeente | Op elke gemeentepagina per studiedomein welke richtingen er zijn, met het aantal adressen in de gemeente en het aantal in de gemeente of binnen 10 km | *Nice to have.* **Klaar om te bouwen**, de data is er. Eerst Mechelen en één kleine gemeente als voorbeeld. Zie [Richtingen in en rond je gemeente](#richtingen-in-en-rond-je-gemeente-besproken-22122026) hieronder |
| 7 | Privacy en gebruiksvoorwaarden | Twee aparte pagina's voor de hele site, ook voor Schoolschrift. **Privacyverklaring:** wat Simple Analytics meet, wat in de browser bewaard blijft en hoe je het wist, en welke diensten een adres krijgen. **Gebruiksvoorwaarden:** de voorwaarden om de site te gebruiken | *Gevraagd door de gebruiker op 25/12/2026; op 26/12/2026 beslist dat het twee pagina's worden, elk op een eigen adres.* Nog uit te schrijven. De teksten staan nu verspreid over het Over-paneel en het blok "Bewaren en delen" van Schoolschrift; de privacyverklaring vervangt die uitleg door een korte zin met een link. Schoolschrift noemt nu enkel hoe vaak en hoelang, terwijl ook herkomst, taal, toestel en browser gemeten worden: zet dat hier volledig. Het Over-paneel zegt dat je zoekopdracht in je browser blijft, maar ze staat in het adres van de pagina: wie herlaadt of een link deelt, stuurt ze naar onze host. Zet dat recht. Laat de voorwaarden nalezen door iemand die er iets van kent |
| 8 | Filters in "Alle richtingen" | In het venster zelf zoeken en filteren op studierichting, zodat je niet het hele raster moet doorlopen | *Gevraagd door de gebruiker op 26/12/2026.* **Nog te beslissen: welke filters.** Ideeën: op naam, op studiedomein, enkel wat er in de buurt is. Het raster toont nu bewust ook richtingen met 0 adressen; een filter die ze verbergt, staat dus standaard uit |
| 9 | Overlays in de kopbalk | Eén: vóór de klik zien welke knop een overlay opent en welke naar een andere pagina gaat. Twee: een overlay opent boven de pagina waar je bent, niet op de startpagina | *Gevraagd door de gebruiker op 26/12/2026.* Oorzaak van beide uitgezocht, oplossing nog te kiezen. Zie [Overlays in de kopbalk](#overlays-in-de-kopbalk-besproken-26122026) hieronder |

**Geparkeerd: aanmelden** (18/12/2026, beslist door de gebruiker). Tonen of en waar je per
school moet aanmelden. De reden: dat is informatie voor ná de keuze, terwijl de site over de
keuze zelf gaat. Het onderzoek is af en blijft bruikbaar: de systemen per regio en het officiële
veld per vestigingsplaats staan in
[docs/onderzoek/aanmelden-inventaris.md](./docs/onderzoek/aanmelden-inventaris.md). Op 1
februari 2027 kijkt een geplande taak op de Mac van de gebruiker na of dat veld dan gevuld is.
Niet terug bovenaan zetten zonder de gebruiker.

Uit de parkeerstand gehaald: **reistijd met de bus** stond geparkeerd en is in 0.3.0 uitgebracht
via Transitous. De Lijn zelf heeft nog steeds geen routeplanner-API — niet opnieuw gaan zoeken.

## Kleine open punten

Losse wensen, te klein voor een eigen regel in de tabel hierboven. Ze zijn hier bewaard omdat ze
anders begraven bleven in secties over versies die al uit zijn.

- **Nieuwe versie van het meetscript zichtbaar maken** (gevraagd door de gebruiker op
  26/12/2026). `controles.yml` draait `scripts/meetscript-check.mjs` al per kwartaal, maar een
  nieuwere versie van Simple Analytics is daar enkel een `::notice` in het logboek van een groene
  run. Kijk op regelmatige tijdstippen en meld een nieuwe versie waar iemand ze ziet, bijvoorbeeld
  in het maandelijkse onderhoudsrapport. Niet automatisch overnemen: eerst nalezen wat de nieuwe
  versie verstuurt, zie `scripts/meetscript.ts`.
- **Filterkolom sticky met één scrollgebied (desktop).** Nu is het het slechtste van twee
  werelden: de `<aside>` scrollt weg bij lange resultatenlijsten, terwijl de gemeentelijst erin
  wél een eigen scrollbalk heeft (`max-h-48 overflow-auto`). Doe het als één scrollgebied: aside
  sticky met eigen overflow én die `max-h-48` weghalen. Enkel desktop. Stond open sinds 0.2.1;
  het pagineren van 0.3.0 maakte het minder nijpend maar loste het niet op.
- ~~**Filteren op studiegebied.**~~ Geschrapt op 03/09/2026. Het veld bestaat, maar is in de
  bron zelf zo goed als leeg (8 van de 1160 records). De bruikbare indeling is `domein`, niet
  `studiegebied`; zie [docs/onderzoek/matrix-studiedomein.md](./docs/onderzoek/matrix-studiedomein.md).
- **Vergelijkbalk compacter op mobiel.** Blijft open na 2.4.0: die versie pakte de tabel aan,
  niet de balk eronder. Met drie adressen is de balk 162 px hoog, met vier
  ruim 190 px: een vijfde tot een kwart van een telefoonscherm. Elke chip krijgt een eigen regel,
  want ze zijn 183 tot 191 px breed in een venster van 343 px. De balk is `sticky bottom-0` en
  dekt dus niets af, het is puur ruimtebeslag. Voorstel: op mobiel één regel met "3 adressen
  gekozen · Vergelijk · Wissen", en de chips pas uitklappen bij een tik op het aantal. Genoteerd
  bij [#35](https://github.com/stefanbckn/Zoek-je-school/issues/35), dat over het plakgedrag in
  Vivaldi op iOS gaat; als die balk toch onder handen genomen wordt, kan dit mee.
- **Naamgenoten in de naamfilter.** Sinds 0.12.0 zoekt de naamfilter in heel Vlaanderen, dus
  dezelfde schoolnaam komt vaker meerdere keren terug. Als dat in de praktijk stoort, is de
  oplossing de gemeente in het resultaat prominenter maken, niet de filter aanpassen.

## Wat volgt er na deze richting? (deel 1 uitgebracht in 2.21.0)

De vraag die een ouder bij de tweede graad eigenlijk stelt, is niet "wat kan mijn kind hier
kiezen" maar "waar loopt dat op uit". Een richting kiezen in het derde jaar is in de praktijk
al half kiezen wat het vijfde en zesde jaar worden. De site toont dat vandaag nergens: het
aanbod staat per graad gegroepeerd, zonder enig verband tussen die groepen.

Er zitten twee dingen in, met een heel verschillende zekerheid. Niet door elkaar halen.

**1. Wat loopt er door op dít adres? Uitgebracht in 2.21.0.**

Wat er gebouwd is, staat in `src/lib/vervolg.ts`. Twee bijsturingen tegenover het plan
hieronder, allebei na het tellen op de dataset van 24/11/2026:

- **Ook in de andere richting.** Op voorstel van de gebruiker (18/12/2026) toont het blok elke
  graad die op een adres ontbreekt, niet enkel de derde: een bovenbouw ziet waar de eerste en
  tweede graad zitten, een middenschool waar de hogere graden zitten. Geteld: 230 adressen.
- **Nooit "nergens".** Een middenschool en haar bovenbouw staan vaak als twee scholen met elk een
  eigen nummer, zonder enig veld dat ze koppelt. Voorbeeld: Sint-Annacollege in Antwerpen, met de
  middenschool (46813) aan de Halewijnlaan en de bovenbouw (47282) aan de Oscar De Gruyterlaan.
  Een tussenversie zei bij die middenschool "Geen jaar 3 en 4, en deze school richt ze op geen
  ander adres in". Dat klopte formeel, maar las als "je kind moet na twee jaar weg". Beslist met
  de gebruiker: enkel tonen wat we vinden, nooit een afwezigheid buiten dit adres. Nagekeken en
  afgewezen als koppeling: de scholengemeenschap (gemiddeld 5 kandidaten, tot 16) en het bestuur
  (bij 8 van de 74 bovenbouwen één kandidaat; samen met dezelfde website bij 22). Dat blijft een
  afleiding, geen officieel verband.
- **"Doodlopen" betekent meestal van gebouw veranderen, niet van school.** Van de 44 adressen
  met een tweede graad zonder derde graad, richt dezelfde school de derde graad bij 40 op een
  ander adres in. Van de 64 richtingen zonder vervolg in hun domein op hun adres, heeft dezelfde
  school 34 keer een ander adres met dat domein. Daarom toont de fiche altijd dat andere adres.
  Een zevende leerjaar telt niet als derde graad: dat volgt op het zesde jaar, niet op de
  tweede graad.
- **Enkel de uitzonderingen, geen regel "zelfde domein en finaliteit".** Alle aso-richtingen
  hebben het domein Domeinoverschrijdend: "Latijn" kreeg dan tien richtingen in de derde graad als
  mogelijk vervolg. Dat is ruis, en het blijft een afleiding.

De oorspronkelijke tekst:

We hebben per adres alle richtingen met `graad`, `studiegebied` en `finaliteit` (zie
`Richting` in `src/types.ts`). Daarmee is te tonen welke richtingen van de tweede graad hier
een voortzetting hebben in de derde, en welke niet. Dat laatste is het waardevolste stuk: kiest
je kind hier iets waarvan de derde graad op dit adres niet bestaat, dan verandert het na twee
jaar van school. Dat is een harde, controleerbare uitspraak over onze eigen dataset, geen
inschatting over het onderwijssysteem.

Aandachtspunten:

- **Op adresniveau, net als de rest van het aanbod.** `campusAanbod()` in
  `src/lib/aanbod.ts` voegt de scholen op één adres al samen; een buurschool op dezelfde
  campus die de derde graad wél inricht, telt dus mee. Dat is hier terecht, maar het moet er
  wel bij staan wanneer het om een andere school gaat.
- **De koppeling zelf blijft een afleiding**, ook al zijn de velden een feit. Studiegebied plus
  finaliteit zeggen dat twee richtingen bij elkaar in de buurt liggen, niet dat de ene officieel
  op de andere volgt. Formuleer dus wat we écht weten ("in hetzelfde studiegebied biedt dit
  adres in de derde graad ..."), nooit "dit is de logische vervolgrichting".
- **Groepeer op `domein`, niet op studiegebied.** Studiegebied is in de bron zo goed als leeg;
  domein zit er wel op, behalve bij eerste graad, OKAN en HBO5. Die vallen buiten deze
  weergave, ze horen er niet in geforceerd te worden. Zie
  [docs/onderzoek/matrix-studiedomein.md](./docs/onderzoek/matrix-studiedomein.md).

**2. De officiële doorstroommatrix. Bron nog niet gevonden.**

Om te kunnen zeggen wat er ná een richting komt, ook buiten dit adres, is de officiële structuur
van de matrix secundair onderwijs nodig: welke richtingen van de derde graad op welke richting
van de tweede graad aansluiten. Wat we daarover weten:

- **Het API-portaal heeft er geen veld voor.** `/administratievegroep` levert per richting
  finaliteit, graad, leerjaar, onderwijsvorm, studiegebied, studierichting, duaal, modulair,
  niche, stem-categorie en gemoderniseerd (opsomming in
  [docs/onderzoek/databronnen.md](./docs/onderzoek/databronnen.md)). Geen enkel
  veld verwijst naar een voorafgaande of volgende richting. **Opnieuw nagekeken op een live
  respons op 03/09/2026** (bij het onderzoek naar studiedomein): nog steeds geen doorstroomveld.
- **Eén nieuw spoor, niet geverifieerd:** elk catalogusrecord draagt een
  `structuuronderdeel.structuuronderdeel_nummer`, en het API design document verwijst voor de
  details naar een aparte **Structuuronderdelen API**. Of die op ons portaal beschikbaar is en of
  ze toelatingsvoorwaarden of doorstroom bevat, is niet nagekeken. Dat is het eerste wat je moet
  proberen als je hier terugkomt.
- **onderwijskiezer.be heeft dit wél en valt af.** Daar staat per richting waar ze naartoe leidt,
  maar hun voorwaarden verbieden kopiëren en herdistribueren. Alleen naar linken mag. Zelfde
  verhaal als bij de infomomenten.
- **Nog uit te zoeken, in deze volgorde:** of de matrix als bestand op het documentenportaal van
  Onderwijs en Vorming staat (daar stond de GOK-xlsx ook, dus het is geen gek idee), en of de
  toelatingsvoorwaarden per administratieve groep ergens machineleesbaar zijn. Niets hiervan is
  geverifieerd. Ga niet bouwen op een gereconstrueerde matrix: fout doorverwijzen is hier erger
  dan niets tonen.

**Vorm, als stuk 1 er komt.** Een regel of blokje bij het aanbod in `DetailPanel`, niet een
apart paneel, en zeker geen pijlendiagram: het gaat om een handvol richtingen per adres. In de
vergelijkingstabel hoort het voorlopig niet thuis, daar staat het aanbod al per graad.

## Code in het Engels (besproken 15/12/2026)

**Waarom.** Voorkeur van de gebruiker: code hoort in het Engels, en Nederlandse namen als
`parseRichtingKeuzes` of `toonZonderAanbod` lezen als een recept dat halverwege van taal
wisselt. Er is geen bijdrager of andere externe aanleiding.

**Omvang** (gemeten op 15/12/2026, versie 2.20.1): 85 codebestanden met samen zo'n 14.000
regels, waarvan zo'n 2.350 commentaarregels; ongeveer 830 eigen namen (functies, types,
constanten); zo'n twintig Nederlandse bestandsnamen in `src/` en `scripts/`; de sleutels in
`public/data/*.json` (`opgehaaldOp`, `naam`, `graad`…). Inschatting: drie tot vijf lange
sessies.

**Wat Engels wordt:**

- Namen van functies, types, variabelen en props, en alle comments.
- Bestandsnamen in `src/`, `scripts/`, `netlify/` en `e2e/`.
- De sleutels in de JSON-data. Die horen bij de code, ook al staan ze in `public/data/`. Pas
  ze aan in `fetch-data.ts` en schrijf de dataset opnieuw weg; de waarden zelf veranderen niet.

**Wat Nederlands blijft:**

- Alles wat een bezoeker ziet, en de changelog.
- **De URL-parameters** (`straal`, `richting`, `finaliteit`, `rcode`…). Die zitten in links die
  ouders al gedeeld hebben; hernoemen maakt die kapot.
- Waarden uit de dataset, zoals "Eerste graad". Die zijn data, geen code.
- `CLAUDE.md`, `.claude/rules/`, de skills en `docs/`, maar met de nieuwe bestandsnamen erin,
  anders wijzen ze naar bestanden die niet meer bestaan. Docs vertalen kan later nog.
- De commitberichten, tenzij de gebruiker anders beslist.

**Volgorde.** Elke stap is een eigen PR; build, tests en rooktest slagen telkens.

1. Een regel in `CLAUDE.md`: code, comments en bestandsnamen in het Engels, zichtbare tekst in
   het Nederlands. Zonder die regel komt er tijdens de omzetting nieuwe Nederlandse code bij.
2. Een woordenlijst voor begrippen zonder vanzelfsprekende vertaling (vestiging, campus,
   finaliteit, graad, net, GOK, studiedomein…), zodat één begrip overal dezelfde Engelse naam
   krijgt. Die lijst komt in `.claude/rules/`.
3. `scripts/` en de sleutels in de data.
4. `src/lib/`.
5. De componenten. Hier het grootste risico: namen en zichtbare tekst staan door elkaar, en er
   mag geen enkele tekst op het scherm verschuiven.
6. `e2e/`, de workflows en de verwijzingen in de docs.

**Wat het kost buiten het werk:** `git blame` wordt voor bijna elke regel onbruikbaar. Zet de
grote hernoemcommits daarom in een `.git-blame-ignore-revs`, dan slaat GitHub ze over.

## Richtingen in en rond je gemeente (besproken 22/12/2026)

Een gemeentepagina toont de studiedomeinen, maar noemt geen enkele richting.
Een ouder ziet dus niet of een richting er bestaat, en op "Latijn Mechelen" valt er niets te
vinden.

**Uitgangspunt van de gebruiker:** ouders zoeken vanaf hun adres en kijken over de
gemeentegrenzen. Daarom staat `/gemeente/` ook bewust niet in het kruimelpad. Een lijst die aan
de gemeentegrens stopt, past daar niet bij.

**Het voorstel.** Een blok "Welke richtingen vind je in en rond Mechelen?" vervangt de
domeinlijst onder "Wat kan je kiezen vanaf het 3de jaar?", want die links filteren op de gemeente.

- Per studiedomein een dichtgeklapte `<details>`, met de tweede en de derde graad apart. Werkt
  zonder JavaScript.
- Per richting twee aantallen: adressen in de gemeente, en adressen in de gemeente of binnen
  10 km van het midden, in vogelvlucht. Voorbeeld: Latijn in de tweede graad, 5 en 12.
- Op alfabet en zonder schoolnamen, dus geen rangorde.
- De link draagt `rcode` en `rgraad`, en bewust geen `gemeenten` en geen `straal`. De zoeker
  opent dan met de richting gekozen, en na het invullen van een adres geldt de standaardstraal
  van 10 km. Zo leest het in `useSearchState.ts`; in de browser nog na te kijken.
- Zevende jaren en duale richtingen blijven weg: het gaat om de schoolkeuze.

**Geteld op de dataset van 24/11/2026**, per richting en graad, zevende jaren en duaal
inbegrepen: Mechelen heeft er 149. Daarvan zijn er 55 op meer adressen te volgen als je 10 km ver
kijkt, en 8 andere bestaan enkel buiten de stad. Over alle 172 pagina's telt de lijst met 10 km
erbij 10 tot 277 richtingen, met 125 als mediaan.

**Wat het niet oplost:** de gemeentepagina's gaan er niet minder door op elkaar lijken.
Buurgemeenten delen dezelfde omgeving, dus ook hun lijsten lijken op elkaar.

**Waaraan je merkt of het werkt:** in Search Console duiken zoektermen op met een richting en een
gemeente.

## Overlays in de kopbalk (besproken 26/12/2026)

"Alle richtingen", "Hoe werkt deze site?" en "Over deze site" openen een overlay. "Uitleg voor
ouders" en "Schoolschrift" zijn een eigen pagina. Daar lopen twee dingen mis.

**1. Je ziet het verschil niet meer.** Achter "Uitleg voor ouders" stond een pijltje (↗), net
omdat die knop de pagina verlaat. Bij het gelijktrekken van de knoppen in 3.0.0 is dat
weggevallen, en "Schoolschrift" kwam er zonder pijltje bij. Alle vijf zien er nu hetzelfde uit.
Let op bij het terugzetten: in de fiche en de vergelijking staat ↗ bij links naar een andere
site, terwijl deze twee binnen onze site blijven.

**2. Vanaf een andere pagina kom je op de startpagina terecht.** De overlays bestaan enkel in de
zoeker. Op de uitleg, Schoolschrift, de gemeentepagina's en de 404-pagina zijn die knoppen links
naar `/?matrix=1`, `/?help=1` en `/?over=1`. Sluit je de overlay, dan sta je op de zoeker en ben
je de pagina kwijt die je las. Dat is zo sinds de gedeelde kopbalk van 2.8.0, en was toen een
bewuste keuze: die pagina's zijn statische HTML en moeten werken zonder JavaScript. De code staat
in `scripts/paginakop.ts`.

**Aandachtspunten:**

- De links blijven als terugval bestaan voor wie geen JavaScript heeft.
- "Hoe werkt deze site?" en "Over deze site" zijn vooral tekst. "Alle richtingen" heeft de hele
  dataset nodig en filtert de zoeker, dus een klik op een richting moet daar sowieso naartoe.
- Schoolschrift heeft een strengere CSP dan de rest van de site; zie `vite.config.ts`.
- De kopbalk staat op twee plaatsen, in `App.tsx` en in `scripts/paginakop.ts`. Pas ze samen aan.

## Kwaliteitsbewaking: CI, tests en schemavalidatie (besproken 01/09/2026)

Eén thema, want de losse stukken hangen samen: zonder CI draait er niets automatisch, en zonder
tests bewaakt die CI niets dat de build niet al bewaakt. Stap 1 is uitgebracht in 2.13.1, stap 2
in 2.13.2, stap 3 in 2.13.3. Daarmee is het thema af; wat er nog zou kunnen, staat onderaan.

**De aanleiding.** Op 01/09/2026 draaide er niets automatisch. Sinds 04/09/2026 doet
`controles.yml` de kleurcheck bij een PR die aan `src/index.css` komt, en per kwartaal de
linkcheck. Wat nog altijd ontbreekt, is een controle bij élke push en PR: lint en build draaien
pas op Netlify, en enkel op `main`. Sinds 2.7.0 weegt dat zwaarder, want `npm run build`
genereert ook 172 gemeentepagina's en de sitemap. Een fout in dat script merk je nu pas bij de
deploy.

### Stap 1: een CI-workflow bij elke push en PR (uitgebracht in 2.13.1)

`.github/workflows/ci.yml` draait `npm ci`, `oxlint --deny-warnings` en `npm run build` op de Node-versie uit `netlify.toml`,
bij elke push op `main` en elke PR. Waarom elke keuze zo is, staat als commentaar in het bestand.
Twee dingen die anders liepen dan het plan van 01/09/2026:

- **De kleurcheck zit er niet in.** Die draait sinds 04/09/2026 al in `controles.yml`, bij elke PR
  die aan `src/index.css` komt. Een rechtstreekse push op `main` die aan de kleuren komt, valt
  daar wel buiten.
- **Met `--deny-warnings` faalde oxlint op vier waarschuwingen** (`react/set-state-in-effect` op
  drie bewuste plaatsen, een ongebruikte catch-parameter in `public/thema.js`). Of die er op
  01/09/2026 al waren, is niet bekend: die meting liep zonder de vlag, en dan eindigt oxlint ook
  met waarschuwingen op exitcode 0. Ze staan per regel uit, met de reden erbij, zodat de regel
  voor nieuwe code blijft gelden.

Alle workflows staan sindsdien op `actions/checkout@v7` en `actions/setup-node@v7`.

**Deploy previews staan aan** (gezien op PR #67, 08/10/2026): Netlify bouwt PR-branches dus al,
en de buildstap in CI is deels dubbel. Ze blijft dan nog steeds nuttig als snelle
faalmelding en omdat ze los staat van de `ignore`-regel in `netlify.toml`.

### Stap 2: tests, maar alleen op wat al eens misging (uitgebracht in 2.13.2)

Vitest, met `npm test`, en in CI tussen lint en build. 31 tests in vijf bestanden naast de code
die ze testen: de netmigratie (`parseNetten`), `volgendeSchooldagOchtend()` en
`transitousPlannerUrl()`, `orsKaartUrl()`, `campusAanbod()` en `korteNaam()`, de adressleutel,
en de slugs en afgeleide gemeenten, ook op de echte dataset. Niet naar dekkingsgraad streven:
een nieuwe test komt er wanneer er iets misgaat dat een test had kunnen vangen.

- **`npm test` draait in `Europe/Brussels`.** De datumlogica rekent in lokale tijd, en op GitHub
  staat de klok op UTC. Zonder die tijdzone kan de zomertijdtest daar niets vangen.
- **Drie functies moesten verhuizen om testbaar te zijn**, omdat `fetch-data.ts` en
  `genereer-gemeentepaginas.ts` bij het importeren meteen draaien: `adresSleutel()` staat nu in
  `scripts/adres.ts`, `controleerSlugs()` in `steden.ts`, en `parseNetten()` wordt geëxporteerd.
- **Nagekeken dat ze iets vangen:** de UTC-tijdstempel, de lat/lon-volgorde en de netmigratie
  teruggezet, en telkens werd de suite rood.

### Stap 3: schemavalidatie op de API-responses (uitgebracht in 2.13.3)

`scripts/api-schemas.ts` beschrijft per endpoint de velden die `fetch-data.ts` leest. Elk record
moet erin passen, en een optioneel veld dat in geen enkel record meer voorkomt, geeft ook een
fout: een hernoemd optioneel veld ontbreekt anders gewoon overal, en dat vindt een schema
geldig. De werkregels staan in `.claude/rules/data-import.md`.

- **Verplicht of optioneel is gemeten** op een live respons van 08/10/2026, met het aantal
  records zonder erbij in het schema. Geen enkel veld kwam als `null` terug; ontbrekende velden
  ontbreken echt.
- **Bewezen zonder gedragswijziging:** de oude en de nieuwe versie van het script schreven op
  dezelfde dag byte voor byte dezelfde data weg, op het tijdstip in `meta.json` na.
- **Een schemafout valt niet terug op de oude dataset.** Gewone ophaalfouten doen dat wel, met
  exitcode 0. Voor een schemafout zou dat een groene kwartaalrun met "ongewijzigd" geven,
  terwijl niemand weet dat de bron veranderd is. Daarom een eigen fouttype, `BronVeranderd`, dat
  de terugval overslaat. De onbekende provincie gebruikt het ook: die liep tot 2.13.3 in
  dezelfde val. Nagespeeld met een hernoemd veld: exitcode 1, `public/data` onaangeroerd.
- **In de kwartaalverversing wordt elke ophaalfout rood** (beslist 08/10/2026 door de
  gebruiker). De Action draait `fetch-data -- --streng`, zonder terugval, zodat GitHub een mail
  stuurt. Mislukken enkel de leerlingenkenmerken, dan blijft de run groen met een gele melding
  bovenaan: daar is de terugval op de vorige cijfers een bewuste keuze. Een echte oranje status
  bestaat in Actions niet, en een gele melding stuurt geen mail.
- **Enkel in het buildscript, niet in de browser.** `vestigingen.json` maakt ons eigen script;
  die opnieuw valideren kost bundle en parsetijd voor nul winst.

**Wat er nog kan, niet gepland.** De codes zelf worden niet gecontroleerd: een nieuwe
finaliteitscode of bestuurssoort valt vandaag stil terug op `null`, net als voor 2.13.3. Een
`v.picklist` zou dat luid maken, maar dan stopt de kwartaalverversing ook op een onschuldige
nieuwe code. Pas doen als het eens misgaat.

### Wat er bewust NIET in zit

De CI-badge stond hier tot 2.13.2, met als voorwaarde dat er eerst tests waren. Die zijn er nu,
dus de badge staat in de README.

- **CodeQL: mag, maar verwacht er weinig van.** Dit is een client-side app zonder database of
  authenticatie; het enige serverpad is de ORS-proxy. Via *default setup* (Settings → Code
  security) kost het bijna niets en is er geen workflowbestand te onderhouden. Dependabot levert
  hier meer op, want het risico zit in dependencies; zie hieronder. ⚠️ Niet geverifieerd:
  default setup zet géén workflowbestand in de repo, en de badge-URL verwijst naar een
  workflowbestand. Wil je per se een CodeQL-badge, dan moet je waarschijnlijk de advanced
  variant nemen.
- **Dependabot: alleen de beveiligingskant, geen versie-updates** (aangezet op 10/10/2026,
  beslist door de gebruiker). Aan staan de alerts, de malware alerts en de security-updates,
  gegroepeerd per package manager. Dat zijn instellingen in GitHub (`/settings/security_analysis`
  van de repo), geen bestand in de repo. Er is bewust géén `dependabot.yml`: versie-updates geven
  een stroom bot-PR's voor dingen die we bij een volgende versie toch zelf optillen, en wie zo'n
  stroom laat liggen, merget op den duur blind. Sinds 2.16.5 houdt een maandelijks
  onderhoudsrapport (`onderhoud.yml`) bij hoe ver de pakketten, Node en de Actions achterop
  raken, als één issue in plaats van een reeks PR's. Raken ze toch ver achterop, dan is een
  maandelijkse, gegroepeerde `dependabot.yml` de volgende stap. Na het mergen van een
  Dependabot-PR lokaal `git pull` en `npm ci`, anders draait de dev-server nog de oude versie.

## Bewust geschrapt

Ideeën die uit de volgorde gehaald zijn, met de reden erbij. Ze staan hier zodat ze niet over een
half jaar opnieuw als goed idee binnenkomen en het uitzoekwerk overgedaan wordt.

**Doorlichting** (geschrapt 03/09/2026, beslist door de gebruiker). Was: een link naar het
doorlichtingsverslag met de datum erbij, per school. **De reden om het te laten: het staat al op
de officiële fiche waar we per school naar doorlinken.** Twee keer naar hetzelfde verslag linken
voegt niets toe, en het bespaart ons een bron die nooit geverifieerd is (of de verslagen per
`schoolnummer` op te halen zijn, was nog open).

Wat het waard is om te bewaren voor als er ooit iets in deze hoek terugkomt: **nooit als score
tonen.** Niet elke school heeft een verslag, en in een lijst met cijfers belanden die scholen
onderaan zonder dat er iets over hen gezegd is; afwezigheid van informatie leest dan als een
slecht rapport. Eén punt doet een school bovendien onrecht, en verslagen van verschillende jaren
naast elkaar vergelijken twee momenten in plaats van twee scholen. Dezelfde lijn als bij de
GOK-cijfers: context met uitleg, geen kwaliteitsoordeel.

**Lijst en kaart naast elkaar** (geschrapt 09/09/2026, beslist door de gebruiker na het te
hebben gebouwd en bekeken). Was: op een breed scherm drie kolommen, met de kaart vast naast de
lijst en één gedeelde hover-toestand, zodat een speld en zijn resultaatkaart samen oplichten.

**De reden om het te laten: het oplichten werkt niet waar het het meest nodig is.** De kaart
clustert nabije adressen tot één bol, en in een stad zit het merendeel van de resultaten in zo'n
bol. Wijs je dan een kaartje in de lijst aan, dan is er geen speld om te laten oplichten en
gebeurt er zichtbaar niets. Net in de gevallen met veel scholen dicht bij elkaar, precies waar
"waar ligt dit ten opzichte van dat?" een echte vraag is, geeft de koppeling dus geen antwoord.
Zonder die koppeling blijft er een kaart over die de lijst van 1170 naar 660 px knijpt in ruil
voor niets dat de bezoeker nog niet kon.

Wat het waard is om te bewaren: **een oplossing hiervoor moet bij het cluster beginnen, niet bij
de speld.** Denkbaar is een bol die zelf oplicht en zegt dat het aangewezen adres erin zit, of
inzoomen bij het aanwijzen. Dat eerste botst op de regel dat een cluster nooit iets over één
school mag zeggen; het tweede laat de kaart bewegen bij elke muisbeweging over de lijst. Beide
zijn dus een eigen ontwerpvraag en geen detail bij deze indeling. De bouw zelf was klein (twee
commits, branch `v2.5.0-kolommen`, verwijderd): het probleem zit in het idee, niet in het werk.

**Kostprijs** (geschrapt 03/09/2026, beslist door de gebruiker). Was: maximumfactuur en
materiaalkost bij de start (boeken, laptop, kaften). **De reden om het te laten: er is geen
centrale bron en het is te schoolafhankelijk.** Het zou neerkomen op de informatie per school
opzoeken en met de hand bijhouden, voor een cijfer dat per richting en per leerjaar verschilt en
elk jaar verandert. Dat is precies het soort onderhoud dat een statische site zonder backend niet
kan dragen.

⚠️ **Gevolg in de code:** `SchoolOpCampus.kostprijs` in `src/types.ts` is een placeholder die op
`null` staat en die nu geen bestemming meer heeft. Het veld wordt door `fetch-data.ts`
weggeschreven en staat dus ook in `public/data/vestigingen.json`. Weghalen kan, maar vraagt een
verse dataset; het is geen opruiming die tussendoor moet.
