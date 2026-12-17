# Aanmelden: inventaris per regio

Opgemaakt op 17/12/2026, voor de aanmeldronde van schooljaar 2027-2028. Elke regel hieronder
komt uit een pagina die die dag effectief opgehaald is. Wat niet gevonden of niet bevestigd is,
staat er apart bij. Achtergrond en de eerdere conclusie: [aanmelden.md](./aanmelden.md).

## De belangrijkste vondst: er bestaat wél een officieel veld per school

Het onderzoek van 27/08/2026 besloot dat er geen register is dat scholen aan een aanmelding
koppelt. Dat klopt maar half. De ouderpagina van de Vlaamse overheid
([Aanmelden in het gewoon basis- en 1ste jaar secundair onderwijs](https://www.vlaanderen.be/onderwijs-en-vorming/inschrijving-en-toelating-in-onderwijs/basis-en-secundair-onderwijs/gewoon-onderwijs/aanmelden))
stuurt ouders naar het onderwijsaanbod om op te zoeken of een school aanmeldt. Daar staat het
ook, per vestigingsplaats:

- De lijst van vestigingsplaatsen met 1A
  ([onderwijsaanbod, 1ste leerjaar A](https://data-onderwijs.vlaanderen.be/onderwijsaanbod/so/lijst?ohs=311&g=1&lj=1&o=1&sl=1))
  heeft een kolom **aanmelden**. De pagina laadt haar gegevens met een POST naar
  `https://data-onderwijs.vlaanderen.be/onderwijsaanbod/webservice/lijsten.svc/AdresLijstPagina`.
  Elk adres in het antwoord heeft een veld `aanmelden` met de waarde `"Ja"`, `"Nee"` of `""`.
  Het antwoord heeft ook een blok `aanmeldmeta` met `aanmeldschooljaar: 2027` en
  `aanmeldenIsActief: true`.
- De CSV-download van dezelfde lijst
  (`https://data-onderwijs.vlaanderen.be/onderwijsaanbod/csv.ashx?ohs=311&o=1&g=1&lj=1&sl=1`)
  heeft de kolom `aanmelden` in de kop, naast `schoolnummer` en `intern_vplnummer`. Dat zijn
  dezelfde sleutels waarop `vestigingen.json` al koppelt.

**Maar vandaag is het veld leeg.** Op 17/12/2026 gaven alle 856 vestigingsplaatsen met 1A de
waarde `""` in de JSON, en de CSV-rijen hebben één kolom minder dan de kop (37 tegen 38). De
uitleg zit in de meta zelf: "Tussen 1 februari en 30 juni lees je bij elke school of je eerst
moet aanmelden voor het 1ste leerjaar A en/of B." De waarde `"Nee"` betekent volgens dezelfde
meta "Het is nog niet gekend of er een aanmeldingsprocedure is", dus **niet** "deze school
meldt niet aan".

De bron is de verplichte melding: elke school die een aanmeldingsprocedure organiseert, meldt
dat uiterlijk op 15 november aan AGODI
([stappenplan secundair onderwijs](https://www.vlaanderen.be/onderwijsprofessionals/organisatie-en-administratie/leerlingen-cursisten-en-studentenadministratie/leerlingenadministratie-basis-en-secundair-onderwijs/leerlingen-aanmelden-en-inschrijven/gewoon-onderwijs/stappenplan-secundair-onderwijs)).

Drie kanttekeningen:

- `data-onderwijs.vlaanderen.be` is het domein dat de GitHub-runner weigert (issue #95). Dit
  veld ophalen kan dus enkel lokaal, net als de leerlingenkenmerken.
- Het veld zegt **of** je moet aanmelden, niet **waar**. Welk systeem en welke link, moet nog
  altijd uit een eigen lijst komen. Daarvoor dient de rest van dit document.
- **Het veld zit niet in de API** op `onderwijs.api.vlaanderen.be` (nagekeken op 17/12/2026, zie
  hieronder). De webdienst van het onderwijsaanbod is de enige plaats waar het staat.

### Nagekeken: niet in het API-portaal

- **De vier endpoints die `fetch-data.ts` gebruikt**, live opgevraagd met onze key: alle velden
  van de eerste pagina doorzocht op aanmeld, inschrijv, capaciteit, plaats en toewijz.
  Instellingslocatie (43 velden), Instellingen v2 (73) en Administratievegroep (55): niets. In
  Ingerichte administratievegroep (25) staat `inschrijvingen`, een boolean per school, vestiging
  en richting. Dat is wat wij al als `inschrijvingenOpen` overnemen: of er voor dat aanbod
  ingeschreven mag worden. Over aanmelden zegt het niets.
- **De volledige catalogus** ([onderwijs-api-portaal.vlaanderen.be/apis](https://onderwijs-api-portaal.vlaanderen.be/apis)):
  zestien producten, van Instelling tot Inschrijvingsaantal DKO. Geen enkele productpagina
  bevat het woord "aanmeld".
- **De technische specificaties** van Instellingslocatie 1.8, Instellingen 2.6, Onderwijsaanbod
  SO 2.6 en Inschrijvingsaantal SO 1.0 (samen 73 pagina's, naar tekst omgezet): nul keer
  "aanmeld".

De webdienst achter het onderwijsaanbod is een interne dienst van een publieke pagina, zonder
documentatie of hergebruiksvoorwaarden. Wie erop wil bouwen, gebruikt best de CSV-download, de
knop die de pagina zelf aanbiedt, zodra de kolom gevuld is. Kijk in februari na of dat zo is.

Gebruik daarvoor `https://data-onderwijs.vlaanderen.be/onderwijsaanbod/csv.ashx?ohs=311&lj=1`
(het hele eerste leerjaar). Op 17/12/2026 gaf die 893 vestigingsplaatsen, precies de unie van
de lijst voor 1A (856) en die voor 1B (486). Het scheidingsteken is `;`, de regeleinden zijn
CR, en het bestand begint met een BOM.

## Gemeenschappelijke tijdlijn 2027-2028

Volgens het stappenplan loopt de aanmeldperiode voor 1A en 1B overal van **23 maart tot en met
16 april 2027**. De uren verschillen per regio (van 8 tot 14 uur bij de start, van 12 tot 23.59
uur op het einde). De resultaten komen uiterlijk op 11 mei, inschrijven met een ticket kan van
12 mei tot en met 1 juni, en de vrije inschrijvingen starten op 12 mei 2027.

Vanaf het 2de jaar moet je nooit aanmelden. Een school die niet met aanmelden werkt, mag
niemand weigeren wegens plaatsgebrek (zelfde ouderpagina).

## Systemen en de gemeenten die eronder vallen

De gemeentenamen zijn die uit onze eigen dataset (`gemeenten-afgeleid.ts`). Daardoor staat er
soms een deelgemeente: Betekom is Begijnendijk, Alsemberg is Beersel, Diegem is Machelen,
Sint-Joris-Winge is Tielt-Winge, Oedelem is Beernem, Hechtel is Hechtel-Eksel.

"VLAS" is het gratis aanmeldingssysteem van de Vlaamse overheid. Elke regio krijgt een eigen
adres op `*.aanmelden.vlaanderen`. Die adressen staan pas open tijdens de aanmeldperiode: op
17/12/2026 gaf `bruggeso.aanmelden.vlaanderen` een 404. Link dus naar de LOP-pagina, niet naar
het VLAS-adres zelf.

| Systeem | Gemeenten | Welke scholen | Infopagina |
| --- | --- | --- | --- |
| Meld je aan (stad Antwerpen) | Antwerpen, Boechout, Duffel, Edegem, Hove, Kontich, Mortsel, Wijnegem | Alle leerlingen die schoollopen of wonen in deze gemeenten | [meldjeaansecundair.antwerpen.be](https://meldjeaansecundair.antwerpen.be/stappenplan) |
| aanmelden.school | Aarschot, Begijnendijk, Diest, Tessenderlo-Ham, Beringen (één school), Leopoldsburg, Dilbeek, Ternat, Roosdaal, Asse, Merchtem, Opwijk, Wemmel, Halle, Beersel, Lennik, Sint-Genesius-Rode, Kapelle-op-den-Bos, Londerzeel, Bornem, Puurs-Sint-Amands, Leuven, Herent, Tielt-Winge, Mechelen, Sint-Katelijne-Waver, Keerbergen, Haacht, Rotselaar, Hoegaarden, Landen, Tienen, Vilvoorde, Machelen, Grimbergen, Zaventem, Tervuren, Overijse, Wezembeek-Oppem, Hoeilaart | Lijst per regio op de site | [aanmelden.school, deelnemende scholen](https://www.aanmelden.school/deelnemende-scholen.html) |
| VLAS regio Gent | Gent, Evergem, Lochristi, Merelbeke-Melle, Zelzate | "Alle scholen", lijst op de site. In Zelzate staat maar één school | [Kies een school regio Gent](https://www.kieseenschoolregiogent.be/wie-meldt-mee-aan/) |
| VLAS Brugge | Brugge, Oostkamp, Beernem (Oedelem) | Alle scholen behalve Abdijschool Zevenkerken | [LOP Blankenberge-Brugge](https://blankenberge-brugge-so.lokaaloverlegplatform.be/gewoon-secundair-onderwijs/) |
| VLAS Brussel | Brussels Hoofdstedelijk Gewest | Nederlandstalige scholen | [Inschrijven in Brussel](https://www.inschrijveninbrussel.be/aanmelden) |
| VLAS Zuiderkempen | Herentals, Vorselaar, Kasterlee, Geel, Mol, Westerlo | Alle scholen gewoon onderwijs | [stad Herentals](https://www.herentals.be/aanmelden-secundair-onderwijs) |
| VLAS Brasschaat-Schoten-Schilde | Brasschaat, Schoten, Schilde | Alle secundaire scholen | [gemeente Schilde](https://www.schilde.be/dienstverlening/onderwijs-kinderopvang-en-opvoeding/onderwijs/secundair-onderwijs) |
| VLAS Lokeren | Lokeren | Alle secundaire scholen | [Naar school in Lokeren](https://naarschoolinlokeren.be/second/website/index.php/inschrijven-23-24/aanmelden-inschrijven-1a-1b) |
| VLAS Kortrijk | Kortrijk, Harelbeke, Kuurne, Zwevegem | Alle secundaire scholen, sinds 2023-2024 | [Naar een secundaire school](https://naareensecundaireschool.be/) |
| VLAS Oostende-Middelkerke | Oostende, Middelkerke, Bredene | **Enkel 1B**, in vijf scholen in Oostende en één in Middelkerke en Bredene | [Naar school in Oostende](https://naarschoolinoostende.be/second/website/) |
| VLAS Ronse | Ronse | **Enkel 1B**, en niet verplicht (aangemelde kinderen krijgen voorrang) | [stad Ronse](https://www.ronse.be/nl/kies-je-secundaire-school) |
| VLAS Midden-West-Limburg | Beringen, Lummen, Heusden-Zolder, Houthalen-Helchteren, Zonhoven | Zeven scholen "met mogelijke capaciteitsproblemen". In Houthalen-Helchteren, Heusden-Zolder en Hechtel-Eksel meldt voor 1A enkel Keerpunt Houthalen aan; voor 1B melden alle leerlingen aan | [Aanmelden in Limburg](https://aanmeldeninlimburg.be/scholen) |
| VLAS, één school | Zele | Enkel OLVI-Pius X | [Naar school in Hamme en Zele](https://www.naarschoolinhamme.be/second/website/index.php/aanmelden/aanmelden-in-zele) |
| Samenwerkingsverband, platform niet bevestigd | Aalst, Buggenhout, Dendermonde, Hamme | Lijst van zeventien scholen op de site | [Naar school in Aalst](https://so.naarschoolinaalst.be/regionaal-samenwerkingsverband/) |
| Waasland, platform niet bevestigd | Sint-Niklaas, Temse, Beveren-Kruibeke-Zwijndrecht, Stekene | "De secundaire scholen" van de regio | [Naar school in Sint-Niklaas](https://www.naarschoolinsintniklaas.be/aanmelden-1a-1b/) |
| Lier | Lier | Drie scholen met een eerste graad | [Naar school in Lier](https://naarschoolinlier.be/info-secundair-onderwijs/volgend-schooljaar-aanmelden-inschrijven/gewoon-secundair-onderwijs/) |
| Formulier van de gemeente | Boom | Alle Boomse scholen, sinds 2023 | [gemeente Boom](https://www.boom.be/secundair-onderwijs) |
| Genk, platform niet bevestigd | Genk | Alle scholen met 1A/1B | [stad Genk, veelgestelde vragen](https://www.genk.be/inschrijven-op-school---veelgestelde-vragen) |
| Losse scholen | Hasselt | Enkel De Veranda (Keerpunt Freinetschool, 1A) en GO! Next Sportschool (1B) | [stad Hasselt](https://www.hasselt.be/nl/inschrijven-in-het-secundair-onderwijs) |

## Bevestigd: geen gezamenlijke aanmelding

- **Blankenberge**: "voor 1A en 1B in de secundaire scholen van Blankenberge moet je niet
  aanmelden" (LOP Blankenberge-Brugge). Hetzelfde geldt voor Abdijschool Zevenkerken in Brugge.
- **Hechtel-Eksel**: 1A schrijft fysiek in op school, vanaf 12 mei 2027.
- **Menen**: chronologisch inschrijven, "genoeg vrije plaatsen". Die tekst gaat over 2026-2027;
  voor 2027-2028 stond er op 17/12 nog niets.

## Gevonden, maar verouderd

- **Sint-Truiden**: in 2026-2027 meldde enkel Het Kompas aan. De pagina voor 2027-2028 staat er
  nog niet.
- **Oudenaarde**: enkel Freinetschool Keerpunt meldt aan, maar de stadspagina noemt nog de data
  van 2024.

## Niet gevonden

Voor 75 van de 172 gemeenten met een school vond ik geen regionaal systeem. Samen zijn dat 253
van de 807 scholen met een eerste graad. De officiële LOP-lijst
([contactgegevens lokaal overlegplatform](https://www.vlaanderen.be/onderwijs-en-vorming/inschrijving-en-toelating-in-onderwijs/basis-en-secundair-onderwijs/contactgegevens-lokaal-overlegplatform),
bijgewerkt op 30/07/2026) zegt over gemeenten die er niet in staan: "Dan is er geen lokaal
overlegplatform. Vraag dan informatie aan de school waar je wil inschrijven." Dat betekent
niet dat geen enkele school daar aanmeldt. Het officiële veld vanaf 1 februari is voor deze
gemeenten de enige bruikbare bron.

- **West-Vlaanderen**: Anzegem, Ardooie, Avelgem, De Haan, De Panne, Diksmuide, Ichtegem
  (Eernegem), Gistel, Ieper, Ingelmunster, Izegem, Knokke-Heist, Koekelare, Koksijde,
  Kortemark, Lendelede, Lichtervelde, Nieuwpoort, Poperinge, **Roeselare** (de LOP-site heeft
  een pagina voor 2027-2028, maar de inhoud laadt niet zonder JavaScript), Tielt, Torhout,
  Veurne, Waregem, Wervik, Wevelgem, Zedelgem
- **Antwerpen**: Arendonk, Berlaar, Essen, Heist-op-den-Berg, Hoogstraten, Kalmthout, Kapellen,
  Malle, Niel, Nijlen, Stabroek, **Turnhout** (de stadspagina gaat enkel over het
  basisonderwijs), Willebroek (de gemeentepagina bestaat, maar zonder uitleg over het
  secundair), Wuustwezel, Zandhoven
- **Limburg**: Voeren, Bilzen-Hoeselt, Bocholt, Bree, Diepenbeek, Dilsen-Stokkem, Hamont-Achel,
  Herk-de-Stad, Kinrooi, Lanaken, Lommel, Maaseik, Maasmechelen, Peer, Pelt, Tongeren-Borgloon
- **Oost-Vlaanderen**: Aalter, Brakel, Deinze, Denderleeuw, Eeklo, Geraardsbergen, Herzele,
  Lede, Lievegem, Maldegem, Erpe-Mere, Nazareth-De Pinte, Ninove, Wetteren, Zottegem
- **Vlaams-Brabant**: Liedekerke, Zoutleeuw

Ook nuttig om te weten, maar geen aanmeldbron:
[naarschoolinvlaanderen.be](https://naarschoolinvlaanderen.be/) toont vrije plaatsen voor een
deel van de LOP's. De gegevens laden via JavaScript en zijn hier niet verder onderzocht.

## Wat dit betekent voor het bouwen

1. **Of een school aanmeldt**: het officiële veld uit het onderwijsaanbod, per vestigingsplaats,
   gekoppeld op `schoolnummer` en `intern_vplnummer`. Vanaf 1 februari 2027 op te halen, lokaal
   (#95). Niets daarvan zelf invullen.
2. **Waar je aanmeldt**: een klein gecommit bestand met de systemen uit de tabel hierboven, per
   gemeente, met de link naar de infopagina van het LOP of de gemeente. Elk jaar opnieuw nakijken.
3. **Wat er staat bij een school**: "Voor 1A in 2027-2028 eerst aanmelden" met het jaartal, en
   de link. Geen data overnemen buiten de gemeenschappelijke periode van het stappenplan, en
   ook die enkel met jaartal.
4. Waar het veld "Ja" zegt en de gemeente niet in de tabel staat, toon je enkel dat je moet
   aanmelden en verwijs je naar de school. Dat is ook wat de overheid zelf zegt.
