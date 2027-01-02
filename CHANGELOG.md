# Wat er veranderde

Release notes per uitgebrachte versie, geschreven vanuit wat een bezoeker van de site merkt —
niet als lijst van commits, die staat al in de git-geschiedenis.

De nummering volgt MAJOR.MINOR.PATCH; zie de sectie Versienummering in
[de release-werkwijze](./.claude/skills/release/SKILL.md).
Elke uitgebrachte versie draagt op `main` de tag `v<versie>`.

---

## 3.3.0 — 2 januari 2027

**Je leest nu op één plaats wat er met je gegevens gebeurt en wat je van de site mag verwachten.** Onderaan
elke pagina staat een link naar allebei.

- **In de privacyverklaring** staat welke diensten je adres of IP-adres krijgen, wat we meten, wat je
  browser bewaart en hoe je het wist. Dat geldt ook voor Schoolschrift.
- **In de gebruiksvoorwaarden** staat waarvoor je de site niet moet gebruiken, en wat je met de gegevens en
  de code mag doen.
- **"Over deze site" en Schoolschrift zijn korter.** De lange uitleg is vervangen door een link.

We zetten ook een fout recht. Bij "Over deze site" stond dat je zoekopdracht in je eigen browser blijft. Dat
klopte niet: ze staat in het webadres van de pagina, samen met het adres dat je koos. Wie je link krijgt, ziet
dat adres dus ook, en het kan ook bij Netlify terechtkomen, het bedrijf waar onze site staat. Dat was altijd
al zo. Aan wat de site meet, bewaart of verstuurt, verandert er niets.

Van de geolocatiedienst van de Vlaamse overheid, die je adres opzoekt, vonden we niet wat ze bewaart. Dat staat
ook zo in de privacyverklaring.

## 3.2.1 — 2 januari 2027

**Gebruik je de site met een toetsenbord of een schermlezer, dan raak je op een smal scherm je plaats
niet meer kwijt nadat je iets in het menu koos.**

- **Sluit je een venster dat je uit het menu opende, dan sta je weer op de menuknop.** Dat geldt voor
  "Alle richtingen", "Hoe werkt deze site?" en "Over deze site". Vroeger begon je opnieuw bovenaan de
  pagina.
- **Ook als je in het menu de weergave kiest**, sta je daarna op de menuknop. Dat doe je met de
  knoppen Licht, Systeem en Donker. Systeem volgt de instelling van je toestel.

Op een breed scherm verandert er niets.

## 3.2.0 — 28 december 2026

**De afstand en de reistijd gaan nu mee naar Schoolschrift.** Je hoeft ze niet meer zelf over te
schrijven.

- **Koos je een adres of gemeente in de zoekbalk, dan is de afstand al ingevuld** als je in de
  vergelijking op "Verder in Schoolschrift" klikt. Het is de afstand in vogelvlucht vanaf die plek. Bij
  enkel een gemeente meten we vanaf het centrum.
- **De reistijd met de fiets en met het openbaar vervoer gaat mee voor elke school die je in de lijst
  al aanklikte.** De site berekent die pas als je een school aanklikt.
- **Bij elke waarde staat dat ze automatisch berekend is**, bij het openbaar vervoer om tegen 8.30 uur
  aan te komen. Pas je ze aan, dan wordt het jullie eigen
  antwoord. Wat er al stond, blijft staan.

Een reistijd blijft leeg als we ze niet konden berekenen, of als te voet sneller is dan het openbaar
vervoer. Herlaad je de zoeker, dan moet je de scholen opnieuw aanklikken. Zoek je later vanaf een andere
plek, dan veranderen de cijfers die al in je schrift staan niet mee. Maak ze dan eerst leeg.

Je adres zelf gaat niet mee. Uit de afstanden tot enkele scholen kan iemand wel ongeveer afleiden waar
je woont. Ze blijven in je eigen browser, maar staan ook op een afdruk en in een kopie van je schrift.
Dat lees je nu ook bij "Over deze site".

## 3.1.0 — 26 december 2026

**Je ziet nu vooraf welke knop in de balk bovenaan je naar een andere pagina brengt, en je raakt je
pagina niet meer kwijt.**

- **"Uitleg voor ouders" en "Schoolschrift" hebben een pijltje (→).** Die knoppen brengen je naar
  een andere pagina van de site. Op de pagina zelf valt het pijltje weg, want daar ben je al.
- **"Hoe werkt deze site?" en "Over deze site" openen nu boven de pagina die je leest**, ook bij de
  uitleg, in Schoolschrift en op de pagina's per gemeente. Sluit je het venster, dan sta je nog op
  dezelfde plek. Vroeger kwam je op de startpagina terecht. Die twee knoppen hebben geen pijltje.
- **De twee vensters zijn aangepast voor wie ze buiten de startpagina opent.** Bij "Hoe werkt deze
  site?" staat er dan bovenaan dat de uitleg over het zoeken op de startpagina gaat, met een
  link ernaartoe. Er stond ook dat je hier geen leerlingenaantallen vindt, maar Schoolschrift toont
  die soms wel. Dat is rechtgezet.

"Alle richtingen" opent nog altijd op de startpagina. Dat venster telt op hoeveel adressen je elke
richting vindt, en daarvoor zijn de gegevens van alle scholen nodig. Enkel de startpagina haalt die
gegevens op. Op de andere pagina's heeft die knop daarom ook een pijltje. Staat JavaScript uit in je browser, dan
brengen "Hoe werkt deze site?" en "Over deze site" je zoals vroeger naar de startpagina.

## 3.0.0 — 25 december 2026

**Van vergelijken naar kiezen: neem je scholen mee naar Schoolschrift.** Dat is een nieuwe pagina
waarop je per school noteert wat je hoort op de infodag. Ze vervangt "Jullie keuze".

- **Klik in de vergelijking op "Verder in Schoolschrift".** De naam, de gemeente, de website en het
  studieaanbod van je scholen staan er dan al in, met het schooljaar erbij. Je kiest zelf welke je
  overneemt, en wat je al schreef blijft staan.
- **Kind en ouders kiezen elk apart** of een school overblijft, twijfel is of afvalt, met een reden.
- **Je notities staan er nog als je terugkomt**, enkel in je eigen browser. Bij "Jullie keuze" waren
  ze weg zodra je de pagina sloot. Je browser kan ze wel zelf wissen, op een iPhone soms al na een
  week. Bewaar dus na elk bezoek een kopie. Gebruiken anderen dezelfde computer en browser, dan kunnen ze meelezen. Je kan
  altijd alles wissen.
- **Je drukt er ook een blad af** om mee te nemen naar de infodag. De knop staat bij "Vergelijken".
- **"Schoolschrift" staat in de balk bovenaan**, zodat je je notities later vlot terugvindt.

**De pagina's zien er nu meer uit als één site**

- **Titels, knoppen en keuzeknoppen zijn overal hetzelfde.** Kiezen tussen lijst en kaart, tussen
  graden, tussen jaren of tussen licht en donker gaat nu telkens met dezelfde soort knop.
- **Invoervelden hebben een donkerdere rand**, zodat je beter ziet waar je kan typen.
- **Links in de uitleg hebben dezelfde kleur als elders.** Ze waren grijs.

"Jullie keuze" is weg, en dus ook de volgorde die het uit jullie gewichten berekende. Schoolschrift
geeft geen score, en je schrijft je kind er niet mee in. Een onthaaljaar voor anderstalige nieuwkomers en hoger beroepsonderwijs gaan niet
mee. Je schrift staat op één toestel; naar een ander toestel gaat het met een kopie als bestand.

**Achter de schermen**

- **Het script dat de bezoeken telt, staat nu vast op één versie, met een controlecode.** Wordt
  dat bestand bij Simple Analytics ooit gewijzigd, dan weigert je browser het. De site werkt dan
  gewoon verder, enkel het tellen stopt.

## 2.23.1 — 23 december 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **De tests van "Jullie keuze" letten nu ook op de rest van het vergelijkingsvenster.** Ze
  keken enkel in het blad zelf na of er niets van in een link belandt. Nu falen ze ook als een
  ander deel van de site dat het ingevulde blad kent, er iets nieuws mee doet.

## 2.23.0 — 23 december 2026

**De pagina's per gemeente beginnen nu met de vraag voor welk jaar je zoekt.** Je ziet bij elke
school welke jaren je er kan volgen. Voordien stonden scholen zonder eerste jaar tussen de andere,
zonder dat je het zag.

- **Kies alle jaren, het 1ste, het 3de of het 5de jaar.** De scholen, de kaart en de gemeenten in
  de buurt passen zich aan. In Antwerpen en Brussel volgen ook de aantallen per district of
  gemeente.
- **Bij elke school staat een balkje van 1 tot 6**, met de jaren in woorden ernaast. Heeft een
  school enkel 1A of enkel 1B, dan staat dat erbij. Ook een 7de jaar of een onthaaljaar voor
  anderstalige nieuwkomers wordt vermeld.
- **"In de buurt van ..." staat meteen na de scholen.** De afstand is die tot de dichtstbijzijnde
  school met het gekozen jaar, en het aantal adressen geldt voor de hele gemeente.
- **De studiedomeinen staan in één lijst**, ook die je in de gemeente niet vindt, met de
  afstand tot de dichtstbijzijnde gemeente. Zevende jaren tellen niet mee.
- **De netten krijgen een korte uitleg** onder "Goed om te weten".

De keuze per jaar vraagt JavaScript. Zonder zie je gewoon alle scholen. Bij onafhankelijke scholen
staat nog geen uitleg over het net.

## 2.22.0 — 22 december 2026

**Kom je op een adres dat niet bestaat, dan krijg je nu een Nederlandse pagina in de stijl van de
site.** Voordien zag je een Engelstalige standaardpagina, zonder weg terug naar de zoeker.

- **Eén knop brengt je naar de startpagina.** Ook het gewone menu staat erop, en de pagina
  volgt je keuze voor licht of donker.

De pagina raadt niet welke pagina je zocht en stuurt je niet vanzelf door.

## 2.21.1 — 19 december 2026

De uitleg [Scholen en nummers](https://zoekjeschool.be/uitleg/scholen/) leest vlotter en klopt
beter.

- **De startdatum voor een nieuwe inschrijving staat er nu juist.** Er stond dat je kan
  inschrijven vanaf de eerste schooldag na de paasvakantie. Dat is de vroegste dag: de school
  kiest zelf wanneer ze begint.
- **De tekening toont wat de tekst zegt.** De middenschool en de bovenbouw met elk een eigen
  nummer dragen in het voorbeeld nu dezelfde naam, zoals de tekst uitlegt.
- **De tekst na de tekening sluit beter aan.** Er staat meteen dat het nummer bepaalt of je
  opnieuw inschrijft.

## 2.21.0 — 18 december 2026

**De fiche zegt nu waar de andere jaren van een school zitten, als die niet op hetzelfde adres
zijn.** Veel scholen spreiden hun graden over meerdere adressen. Tot nu zag je in de fiche enkel
wat er op dit adres te volgen is, niet waar je kind de jaren ervoor of erna zou volgen.

- **Jaren op een ander adres.** Ontbreken er op een adres jaren die dezelfde school elders wel
  inricht, dan staat er onder het studieaanbod waar, met het aantal richtingen en het dichtste
  adres eerst. Een klik opent die fiche. Dat werkt in beide richtingen: bij een middenschool zie je
  waar jaar 3 tot 6 zitten, bij een bovenbouw waar jaar 1 tot 4 zitten. Het gaat om 230 adressen.
  Staan er meerdere scholen op het adres, dan zie je ook welke school het andere adres heeft.
- **Richtingen zonder vervolg op dit adres.** Heeft een richting van de tweede graad op dit adres
  in jaar 5 en 6 niets in hetzelfde studiedomein, dan staat dat eronder, en ook waar dezelfde
  school dat domein wel heeft, als we dat vinden. In de kop van de tweede graad zie je hoeveel
  richtingen dat zijn.
- **Nieuw stuk uitleg: "Eén school, soms twee nummers".** Op een eigen pagina,
  [Scholen en nummers](https://zoekjeschool.be/uitleg/scholen/), met een derde tab naast de
  terminologie en het inschrijven. Er staat, met een tekening, dat een middenschool en een
  bovenbouw voor de overheid twee scholen kunnen zijn. Wat dat betekent bij de overstap na het
  tweede jaar: opnieuw inschrijven, tenzij het schoolbestuur de inschrijving laat doorlopen en dat
  in het schoolreglement zet.
- **[Aanmelden en inschrijven](https://zoekjeschool.be/uitleg/inschrijven/) leest vlotter.** De zinnen zijn herschreven zonder dat de uitleg
  verandert, op één punt na: er stond dat je in de ene gemeente voor alle scholen samen aanmeldt
  en in de andere helemaal niet. Er bestaat ook een tussenvorm, waarbij enkel sommige scholen
  aanmelden, elk apart.

Wat dit niet kan: een middenschool en haar bovenbouw staan vaak als twee scholen met elk een eigen
nummer, en niets in de officiële gegevens koppelt ze aan elkaar. Bij zo'n school zegt de fiche dus
niets over de andere jaren. Ze zegt ook nooit dat een school iets "nergens" heeft, want dat weten
we niet. Het gaat altijd om dezelfde school, niet om de scholengemeenschap. Een zevende jaar telt
niet mee, want dat volgt pas op het zesde. De site zegt ook niet welke richting de logische
vervolgrichting is. Dat staat nergens als open data, en een verkeerde raad is hier erger dan geen.

## 2.20.2 — 15 december 2026

Wie de site met JavaScript bezoekt, merkt niets. Dit gaat over hoe zoekmachines de startpagina
lezen.

- **De startpagina heeft nu tekst en links zonder JavaScript.** Tot nu was ze leeg voor wie geen
  JavaScript draait, en dat geldt ook voor een deel van de zoekmachines. Er staat nu een kop,
  een zin over wat de site doet, en links naar de scholen per gemeente, de uitleg over het
  secundair onderwijs en veertien grote steden. Zodra de zoeker laadt, neemt die de plaats in.
- **robots.txt** sprak nog van één publieke pagina. Dat zijn er intussen veel meer.

## 2.20.1 — 15 december 2026

Op de site zelf verandert er niets. Dit gaat over de wekelijkse controle van de live site.

- **De rooktest meldt een storing pas als ze blijft duren.** Faalt de test, dan probeert hij
  het twintig minuten later nog eens, en pas als dat ook misloopt, komt er een melding. Op
  15 december gaf de geolocatiedienst van Vlaanderen 's nachts even geen antwoord, en dat leidde
  tot een vals alarm, terwijl er met de site niets mis was. Een fout op de site zelf blijft ook
  na twintig minuten bestaan en wordt dus nog altijd gemeld, alleen iets later.

## 2.20.0 — 13 december 2026

**Scholen vergelijken is opnieuw opgebouwd**, in dezelfde stijl als de nieuwe schoolfiche.

- **Bovenaan elke kolom staat de naam van de school**, met het net en het adres eronder. Op een
  computer blijft die kop staan terwijl je scrolt, zodat je altijd weet welke kolom welke
  school is.
- **De gegevens staan in drie blokken:** studieaanbod, leerlingenkenmerken en contact. Het
  aantal richtingen staat groot, zodat je het in één blik naast elkaar ziet.
- **De graden klappen open en dicht**, voor alle scholen tegelijk. Dicht zie je per school
  hoeveel richtingen er zijn, of een streepje als de school die graad niet heeft. Op papier
  staan de richtingen er altijd bij.
- **Op een telefoon staan twee scholen naast elkaar**, met hun naam boven de kolom. Die namen
  blijven staan terwijl je scrolt, zodat elke waarde onder haar eigen school staat. Vergelijk
  je er drie of vier, tik dan een naam aan om een andere school in die kolom te zetten.
- **"Jullie keuze" is één gelinieerd blad**, zonder de kaartjes die bij elk onderwerp de naam
  en het adres van elke school herhaalden. Links staat de vraag, in elke kolom de notities
  over één school. De beste krijgt een donkere lijn en een lichte achtergrond.
- **Jullie volgorde staat onder de kolom van elke school**, met de plaats en het getal. Op
  papier krijgt een lege notitie een paar lijnen om met de pen in te vullen.

## 2.19.0 — 13 december 2026

**De schoolfiche is opnieuw opgebouwd.** Wat een ouder het eerst wil weten, staat nu ook het
eerst.

- **De reistijd staat bovenaan, en groot.** Een lijn loopt van jullie adres naar de school, met
  de minuten met de fiets en met het openbaar vervoer erop. Op een telefoon staan ze naast
  elkaar, zodat je beide ziet zonder te scrollen.
- **Op een computer is de fiche breder, met twee kolommen.** Links hoe je er geraakt en hoe je
  de school bereikt. Rechts wat je er kan studeren en de leerlingenkenmerken.
- **De graden in het studieaanbod klappen open en dicht.** In de kop staat hoeveel richtingen
  er zijn. Een graad met een richting die jullie bij de filters kozen, staat altijd open. Op
  een telefoon zijn de andere dicht, op een computer enkel de lange.
- **De link naar de officiële fiche staat hoger**, direct onder de contactgegevens.
- **Op een telefoon blijft de sluitknop bovenaan staan** terwijl je scrolt, en zijn de rijen
  met telefoon, e-mail en website groot genoeg om met je duim aan te tikken.

## 2.18.5 — 13 december 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **Het beslisblad "Jullie keuze" heeft nu tests.** Ze bewaken de vier voorwaarden waaronder
  het blad punten mag optellen: dezelfde vragen voor elke school, gewicht en keuze van de
  ouder, niets bewaard, en een uitkomst die nergens anders op de site opduikt. Breekt een
  latere wijziging een van die vier, dan faalt de controle op de PR in plaats van dat het
  ongemerkt live gaat.

## 2.18.4 — 13 december 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **De automatische tag bij een nieuwe versie is weer een geannoteerde tag**, zoals alle tags
  sinds 0.7.0. Bij 2.18.2 en 2.18.3 zette de nieuwe workflow een gewone tag. Die twee blijven
  zoals ze zijn: ze omzetten zou betekenen dat we tags op GitHub overschrijven.

## 2.18.3 — 13 december 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **Een tag die al vooraf op een verkeerde plaats stond, valt nu op.** Dan maakt de automatische
  Release op GitHub geen Release meer op de verkeerde versie, maar meldt hij het probleem.
- **De werkwijze om bij een fout terug te keren naar de vorige versie van de site is
  rechtgezet**, volgens de documentatie van Netlify.

## 2.18.2 — 13 december 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **Elke versie krijgt voortaan vanzelf haar tag en haar Release op GitHub**, met dezelfde tekst
  als hier. Tot nu gebeurde dat met de hand na elke nieuwe versie, en dat liep al eens mis.
- **Een automatische controle kijkt bij elke wijziging of het versienummer en deze lijst bij
  elkaar passen.** Zo kan er geen versie meer uitkomen waarvan de uitleg hier ontbreekt.

Wat er niet in zit: een automatische test van de live site meteen na elke nieuwe versie. Netlify
meldt een nieuwe versie niet aan GitHub, dus er is niets om op te wachten. De wekelijkse test
blijft.

## 2.18.1 — 11 december 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **Zeven pakketten staan op hun nieuwste versie**, waaronder Vite (8.4.2), het pakket waarmee de
  site gebouwd wordt. Ze dienen om de site te bouwen en te testen. Er was geen lek dat gedicht
  moest worden.

## 2.18.0 — 11 december 2026

**Alle gemeenten met een middelbare school staan nu bij elkaar**, op
[Scholen per gemeente](https://zoekjeschool.be/gemeente/). Je vindt de link onderaan elke pagina.
De gemeenten staan per provincie en op alfabet, met het aantal scholen erbij.

- **Van de ene gemeente naar de andere.** Onder "In de buurt" op een gemeentepagina klik je nu
  door naar de pagina van de buurgemeente. Vroeger opende de zoeker.
- **De uitleg over aso, tso, kso en bso heeft een eigen stukje.** Je ziet er per finaliteit welke
  van die vier erbij horen.
- **Duidelijkere titels in Google en Bing.** Bij een gemeente met vijf scholen of meer staat het
  aantal in de titel. Bij kleinere gemeenten staat er nu "Middelbare scholen in de buurt van", waar
  het woord "middelbare" ontbrak. De teksten onder het resultaat zijn ook herschreven; daar stond
  soms "1 middelbare scholen".

Zoekmachines nemen zulke wijzigingen pas over bij een volgend bezoek, en dat kan weken duren. Of
de site er hoger door komt te staan, beslissen ze zelf.

## 2.17.0 — 24 november 2026

**De eerste graad staat nu ook in "Alle richtingen".** Naast de tweede en de derde graad is er
een derde knop, "Eerste graad". Daar staat geen raster, want in de eerste graad bestaan er nog
geen studiedomeinen of finaliteiten. Je ziet een lijst per leerjaar:

- **Eerste leerjaar**: 1A en 1B. Basisopties zijn er pas vanaf het tweede jaar; wat een school
  met de vrije uren van het eerste jaar doet, staat op haar eigen website.
- **Tweede leerjaar A**: de basisopties, zoals Klassieke talen, Sport of Stem-wetenschappen.
- **Tweede leerjaar B**: de basisopties en de combinaties van twee of drie opties, die enkel in
  2B bestaan.

De matrix opent voortaan op de eerste graad: voor een kind in het zesde leerjaar is dat de
keuze die nu speelt. De tweede en de derde graad staan één klik verder.

Bij elke optie staat op hoeveel adressen in je gebied ze in dat leerjaar bestaat. Een optie die
er niet is, blijft gedimd op 0 staan. Een klik voegt de optie toe aan je gekozen richtingen,
net als in de rest van de matrix.

Wat je moet weten:

- **Een klik zoekt op de optie in 2A en 2B samen.** Sport staat in beide lijsten, met elk een
  eigen getal. Klik je op Sport in 2B, dan krijg je ook de scholen die Sport enkel in 2A hebben.
- **De namen van de combinaties zijn ingekort**, zoals "Econ.-org. -Maatsch.-welzijn
  -Stem-tech.". Zo staan ze in de officiële lijst, en we schrijven ze niet zelf voluit.
- De Franstalige jaren van het buitengewoon onderwijs staan er niet bij: die horen niet bij het
  gewoon secundair onderwijs waar deze site over gaat.

## 2.16.8 — 24 november 2026

Aan de site zelf verandert niets.

**Achter de schermen**

- **TypeScript 7.** Het programma dat de code nakijkt op fouten voor ze live gaat, is
  herschreven en draait nu een kleine drie keer zo snel: ongeveer 0,65 seconden in plaats van
  1,9 bij elke build. Het keurt dezelfde code goed en af als voorheen.
- Daarmee staat alles uit het onderhoudsrapport van deze maand op de nieuwste versie.

## 2.16.7 — 24 november 2026

Aan de site zelf verandert niets.

**Achter de schermen**

- **De site draait nu op Node 26.** Dat is de software die de site bouwt en die de fietsroute
  berekent. Node 22, waar we op draaiden, krijgt vanaf 30 april 2027 geen beveiligingsupdates
  meer; Node 26 krijgt ze tot 30 april 2029. Het onderhoudsrapport van 2.16.5 had het gemeld.
- Alle automatische controles op GitHub draaien mee op Node 26, zodat ze nakijken wat er ook
  echt live staat.

## 2.16.6 — 24 november 2026

Aan de site zelf verandert niets.

**Achter de schermen**

- **Elf onderdelen bijgewerkt naar hun nieuwste versie**, de eerste ronde uit het
  onderhoudsrapport van 2.16.5: React, Vite, Tailwind, Vitest en zeven hulpmiddelen voor de
  bouw en de controles. Telkens een kleine stap binnen dezelfde hoofdversie.
- Nog niet mee: TypeScript 7 en de overstap van Node 22. Die vragen meer werk en krijgen elk een
  eigen versie.

## 2.16.5 — 24 november 2026

Aan de site zelf verandert niets.

**Achter de schermen**

- **Elke maand een onderhoudsrapport.** Op de eerste van de maand kijkt een controle na welke
  onderdelen onder de site een nieuwere versie hebben, of er bekende lekken in zitten, hoe lang
  de versie van Node nog beveiligingsupdates krijgt en of de automatische controles op GitHub
  nog bij zijn. Wat er te doen is, komt in één melding die we zelf bijhouden.
- Het eerste rapport vindt al iets: Node 22, waar de site op draait, krijgt vanaf 30 april 2027
  geen beveiligingsupdates meer. Die overstap staat nu op de lijst.

## 2.16.4 — 24 november 2026

Aan de site zelf verandert niets.

**Achter de schermen**

- **Elke week een proefrit op de echte site.** Een test zoekt op een adres, opent een school,
  wacht op de reistijd met de fiets en met bus of trein, bekijkt de fietsroute op de kaart en
  volgt de link naar de planner van Transitous. Werkt een van die stappen niet meer, dan krijgen
  wij een melding, ook als het aan een andere dienst ligt. Zo was de link naar de lege kaart
  van openrouteservice, die 2.16.0 moest vervangen, veel sneller opgevallen.
- **Die proefrit telt niet mee als bezoek.** De test laat het script van Simple Analytics niet
  laden, dus er vertrekt niets naar de bezoekersteller.
- Wat hij niet ziet: of iets er goed uitziet. Een lijn in de verkeerde kleur, zoals in 2.16.1,
  valt er niet mee op.

## 2.16.3 — 24 november 2026

- **De bezoekersteller ziet minder van je link.** Simple Analytics, het programma dat
  bezoekers telt, keek sinds kort ook naar de namen van de filters in het adres van de pagina,
  zoals `gemeenten` of `richting`. Wat je invulde ging nooit mee, enkel de naam van de filter.
  Wij gebruikten dat niet, dus het staat weer uit (#78).

## 2.16.2 — 22 november 2026

- **Geen lijntjes meer over de kaart op je gsm.** Op een telefoon liep er een fijne lichte lijn
  dwars over de kaart, telkens waar twee stukken kaart elkaar raken. Dat was zo op de grote
  kaart en in het venster met de fietsroute, in Safari en in Chrome.

## 2.16.1 — 21 november 2026

- **De fietsroute is beter te zien op de kaart.** In 2.16.0 stond de lijn er dun en lichtblauw
  op, en viel ze weinig op tussen de straten. Nu is ze dikker, in dezelfde kleur als de balk
  bovenaan en met een witte rand, en heeft je vertrekpunt een duidelijk bolletje.

## 2.16.0 — 21 november 2026

**De fietsroute weer op een kaart**

- **"Bekijk de fietsroute" opent een kaart met de route, hier op de site.** Op een laptop of
  tablet in een groot venster, op een telefoon over het hele scherm. Je ziet langs waar je kind
  zou fietsen, met een bolletje bij je adres en een speldje bij de school.
- Dat was nodig omdat de link niet meer werkte. Hij ging naar de kaart van openrouteservice, en
  die is vervangen door een nieuwe kaart die geen route meer uit een link overneemt. Je kwam op
  een lege kaart van Europa terecht.
- De route komt nog altijd van openrouteservice, dezelfde als de km en minuten in de fiche. Een
  stap-voor-stapbeschrijving zoals op hun oude kaart zit er niet bij.

## 2.15.0 — 5 november 2026

**Zien welke van jullie richtingen een school heeft**

- **Op elk kaartje staat welke gekozen richtingen dat adres aanbiedt.** Kies je er twee of
  meer, dan zie je bijvoorbeeld "Van jullie 2 keuzes: Sportwetenschappen (derde graad),
  Wetenschappen-Wiskunde (derde graad)". Zo zie je meteen welke scholen ze allebei hebben.
- **In de fiche zijn de gekozen richtingen gemarkeerd**, met een vinkje, in het vet en op een
  lichte achtergrond. Je hoeft niet meer door het hele studieaanbod te lezen om te vinden
  waarom een school in je lijst staat.
- De lijst blijft elk adres tonen waar minstens één van je keuzes te volgen is. Een school die
  enkel sport heeft, kan net de juiste zijn als je kind uiteindelijk voor sport kiest.

## 2.14.3 — 5 november 2026

Kleine herstellingen, vooral voor wie op een telefoon zoekt.

- **Alle adressuggesties zijn weer te zien.** Op een telefoon schoof de balk met het aantal
  resultaten over het midden van de lijst. Typte je "fruithoflaan", dan zag je Boechout niet
  en kon je het ook niet aanklikken.
- **"Kies alle" toont altijd hoeveel richtingen er zijn.** Had je er al twee gekozen, dan stond
  er "Kies alle 22" terwijl er 24 richtingen met "sport" in de naam zijn.
- **De lijst met studierichtingen sluit je met "Klaar".** Op een klein scherm vult die lijst het
  scherm, en was er amper plaats om ernaast te tikken. De knop sluit ook het toetsenbord.
- **Ook de filters sluit je met "Klaar"**, bovenaan rechts, waar eerst een kruisje stond. Een
  kruisje deed denken aan annuleren, terwijl elk vinkje meteen meetelt.

## 2.14.2 — 2 november 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **Vite staat op 8.3.5**, het pakket waarmee de site gebouwd wordt. Daarmee zijn zes
  beveiligingsmeldingen van Dependabot dicht, één als "high", vier als "medium" en één als "low"
  gemarkeerd. Ze gingen allemaal over de ontwikkelserver op de computer van wie aan de site
  werkt: bestanden die die server te ruim toonde, of een editor die verkeerd geopend werd. Een
  bezoeker van de site komt nooit bij die server, dus het raakte de site zelf niet.

## 2.14.1 — 2 november 2026

Een onderhoudsversie. Op de site zelf verandert niets, maar met deze versie komt 2.14.0 pas echt
online.

**Achter de schermen**

- **2.14.0 werd niet gebouwd.** Netlify slaat een build over als er enkel documentatie
  veranderde. Die controle vergelijkt met de vorige gebouwde commit, maar als Netlify zijn
  buildcache kwijt is, vergelijkt ze de nieuwe commit met zichzelf. Ze vond dan niets, en de
  merge van 2.14.0 werd geannuleerd. Nu bouwt Netlify altijd wanneer er geen vorige commit is om
  mee te vergelijken.

## 2.14.0 — 2 november 2026

**Meerdere studierichtingen tegelijk**

- **Het veld "Zoek op studierichting" toont nu een lijst.** Typ "sport" en je ziet elke richting
  met sport in de naam, met de graad erbij en op hoeveel adressen in je gebied ze te volgen is.
  Vink er één of meer aan, met de muis of met de pijltjes en Enter.
- **Je kan meerdere richtingen kiezen.** Je ziet dan elk adres waar minstens één ervan te volgen
  is. Met "Kies alle" bovenaan de lijst neem je alle treffers in één keer mee.
- **Een richting aanklikken in "Alle richtingen" voegt ze toe** aan wat je al gekozen had, in
  plaats van de vorige keuze te vervangen.
- **Elke gekozen richting staat als chip** in de filterkolom en onder de zoekbalk, en is apart
  weg te klikken.
- Zoeken negeert hoofdletters en accenten. Het zoekt op een stukje van de naam, dus bij "sport"
  staat ook "Bestuurder interne transportmiddelen" in de lijst, helemaal onderaan.
- Gedeelde links van vroeger blijven werken, ook die met een getypte zoekterm erin.

## 2.13.6 — 10 oktober 2026

Een onderhoudsversie. Op de site zelf verandert niets.

**Achter de schermen**

- **Dependabot houdt de pakketten in het oog.** GitHub meldt nu wanneer een pakket waar de site
  op steunt een bekend lek heeft of kwaadaardige code bevat, en stelt bij een lek meteen een
  oplossing voor. Nieuwe versies zonder beveiligingsreden komen er bewust niet automatisch bij.
- **Een eerste lek is meteen gedicht**, in `source-map-js`. Dat pakket draait alleen tijdens het
  bouwen van de site, niet in je browser, dus het risico was klein. Het staat nu op 1.2.2.
- **De badge in de README kijkt of de site online is**, in plaats van de laatste Netlify-build te
  tonen, en gebruikt het logo van de site.

## 2.13.5 — 8 oktober 2026

Ook nu verandert er niets aan de site zelf. Op GitHub staat beter uitgelegd hoe je iets meldt.

**Achter de schermen**

- **Een beveiligingsprobleem meld je privé**, via GitHub of via mail, zodat het niet publiek
  staat voor het opgelost is.
- **Een uitleg over toegankelijkheid**: wat er nagekeken wordt, wat nog niet goed is en hoe je
  een drempel meldt.
- **Een sjabloon voor pull requests**, met de controles die moeten slagen.
- **Een gedragscode**, de Nederlandse vertaling van de Contributor Covenant 2.0.

## 2.13.4 — 8 oktober 2026

Op de site zelf verandert niets. Op GitHub is het wel makkelijker geworden om mee te helpen.

**Achter de schermen**

- **Een fout in de schoolgegevens melden gaat via een formulier.** Wie een GitHub-account
  heeft, vult de school in, wat er niet klopt en wat er zou moeten staan. Zonder account blijft
  een mailtje naar info@zoekjeschool.be de weg.
- **Er staat een handleiding voor wie wil meehelpen**, met hoe je een fout meldt, waar de
  gegevens vandaan komen en welke keuzes bewust vastliggen.

## 2.13.3 — 8 oktober 2026

De laatste van drie onderhoudsversies. Op de site zelf zie je niets veranderen.

**Achter de schermen**

- **De scholendata wordt bij het ophalen nagekeken.** Verandert Onderwijs Vlaanderen de vorm
  van de gegevens, bijvoorbeeld door een veld te hernoemen, dan stopt de verversing met een
  foutmelding. Voordien kon er dan stil een lege waarde in de dataset belanden, zoals een
  school zonder net of een richting zonder graad.
- **Een mislukte verversing valt nu op.** Lukt het ophalen niet, dan bleef de site tot nu stil
  op de vorige gegevens staan. Nu krijgen we daar een melding van.

## 2.13.2 — 8 oktober 2026

Ook nu verandert er niets aan de site zelf. Een handvol dingen die eerder al eens stukgingen,
wordt voortaan bij elke wijziging automatisch nagekeken.

**Achter de schermen**

- **Tests op wat al eens misging.** Bijvoorbeeld: een oude gedeelde link met het net
  "Officieel gesubsidieerd" moet nog altijd resultaten geven, de OV-reistijd moet op 8u30
  rekenen ook rond de overgang naar wintertijd, en een schoolnaam met een schuine streep moet
  de fietsroute heel laten.
- **De tests draaien bij elke push en pull request**, samen met de controles van 2.13.1.

## 2.13.1 — 8 oktober 2026

Aan de site zelf verandert niets. Achter de schermen wordt elke wijziging nu automatisch
nagekeken voor ze live kan gaan.

**Achter de schermen**

- **Elke push en elke pull request wordt gelint en gebouwd** op GitHub, met dezelfde Node-versie
  als Netlify. Een fout in een wijziging, ook in de gemeentepagina's, valt zo op vóór de merge in
  plaats van bij de deploy.
- **De automatische workflows gebruiken de nieuwste versie** van de standaardacties van GitHub.

## 2.13.0 — 1 oktober 2026

Kom je via een gemeentepagina in de zoeker terecht, dan staat er nu `ref=gemeente-<naam>` in
het adres, bijvoorbeeld `?ref=gemeente-aalst`. Daarmee zien we in Simple Analytics welke
gemeentepagina's ouders naar de zoeker brengen. Het zegt iets over de pagina, niets over jou: er
komt geen cookie of herkenbaar gegeven bij.

**Nieuw**

- **Elke link van een gemeentepagina naar de zoeker draagt de naam van die gemeente mee**: de
  kopbalk, het kruimelpad, de knoppen bovenaan, de studiedomeinen, de scholen in de lijst en op
  de kaart, en de buurgemeenten.

**Goed om te weten**

- De parameter verdwijnt uit het adres zodra je een filter aanpast. Kopieer je de link meteen na
  het openen, dan reist hij wel mee, en telt een bezoek via die gedeelde link ook als een bezoek
  via de gemeentepagina.

## 2.12.0 — 24 september 2026

Wie een gemeente zoekt die geen centrumstad is, vindt nu ook een eigen pagina: van 14 naar 172
gemeenten in Vlaanderen en Brussel met minstens één school voor secundair onderwijs, telkens op
`/gemeente/<naam>/` (bv. [Wijnegem](https://zoekjeschool.be/gemeente/wijnegem/),
[Mol](https://zoekjeschool.be/gemeente/mol/)).

**Nieuw**

- **158 nieuwe gemeentepagina's**, automatisch afgeleid uit de dataset in plaats van met de hand
  bijgehouden zoals de 14 centrumsteden tot nu toe.
- **Gemeenten met minder dan 5 scholen tonen een andere hoofdlijst.** In plaats van een dunne
  lijst met enkel de eigen school(en) wordt "Scholen in de buurt van [gemeente]" de hoofdlijst,
  met de eigen school(en) er gewoon tussen.
- **Zes fusiegemeenten van 1 januari 2025 tonen hun juiste naam**
  ([Bilzen-Hoeselt](https://zoekjeschool.be/gemeente/bilzen-hoeselt/),
  [Tongeren-Borgloon](https://zoekjeschool.be/gemeente/tongeren-borgloon/),
  [Merelbeke-Melle](https://zoekjeschool.be/gemeente/merelbeke-melle/),
  [Nazareth-De Pinte](https://zoekjeschool.be/gemeente/nazareth-de-pinte/),
  [Tessenderlo-Ham](https://zoekjeschool.be/gemeente/tessenderlo-ham/) en
  [Beveren-Kruibeke-Zwijndrecht](https://zoekjeschool.be/gemeente/beveren-kruibeke-zwijndrecht/))
  — de brondata van Onderwijs Vlaanderen zelf loopt daar nog op achter.

**Fix**

- Bij precies 1 school stond er "Samen richten ze ... studierichtingen in"; dat is nu "Ze richt
  ... studierichtingen in".

**Wat je hier niet vindt**

- Gemeenten zonder enige school in de dataset (zo'n 130 van de ~319 in Vlaanderen en Brussel)
  krijgen geen pagina: er is voor hen geen naam of coördinaat uit onze eigen data te halen.

## 2.11.0 — 23 september 2026

Wie "middelbare scholen Kortrijk" of "middelbare school Turnhout" zoekt, vindt nu een eigen
pagina, net als voor Mechelen, Gent, Brugge, Antwerpen en Brussel. Daarmee heeft elke Vlaamse
centrumstad een eigen gemeentepagina.

**Nieuw**

- **Een pagina voor [Aalst](https://zoekjeschool.be/gemeente/aalst/).** Op niscode, dus met
  Gijzegem erbij: 17 adressen, 24 scholen, 154 studierichtingen.
- **Een pagina voor [Genk](https://zoekjeschool.be/gemeente/genk/).** 12 adressen, 12 scholen,
  146 studierichtingen.
- **Een pagina voor [Hasselt](https://zoekjeschool.be/gemeente/hasselt/).** Op niscode, dus met
  Stevoort erbij: 16 adressen, 20 scholen, 177 studierichtingen.
- **Een pagina voor [Kortrijk](https://zoekjeschool.be/gemeente/kortrijk/).** Op niscode, dus met
  Heule erbij: 21 adressen, 25 scholen, 172 studierichtingen.
- **Een pagina voor [Leuven](https://zoekjeschool.be/gemeente/leuven/).** Op niscode, dus met
  Heverlee, Kessel Lo en Wijgmaal erbij: 22 adressen, 31 scholen, 159 studierichtingen.
- **Een pagina voor [Oostende](https://zoekjeschool.be/gemeente/oostende/).** 13 adressen, 14
  scholen, 132 studierichtingen.
- **Een pagina voor [Roeselare](https://zoekjeschool.be/gemeente/roeselare/).** 14 adressen, 19
  scholen, 165 studierichtingen.
- **Een pagina voor [Sint-Niklaas](https://zoekjeschool.be/gemeente/sint-niklaas/).** 17
  adressen, 24 scholen, 134 studierichtingen.
- **Een pagina voor [Turnhout](https://zoekjeschool.be/gemeente/turnhout/).** 13 adressen, 20
  scholen, 142 studierichtingen.

## 2.10.0 — 23 september 2026

Wie "middelbare scholen Gent" zoekt, vindt nu een eigen pagina, net als voor Mechelen, Brugge,
Antwerpen en Brussel.

**Nieuw**

- **Een pagina voor [Gent](https://zoekjeschool.be/gemeente/gent/).** Op niscode, dus met
  Drongen, Gentbrugge, Ledeberg, Mariakerke, Oostakker, Sint-Amandsberg, Sint-Denijs-Westrem en
  Zwijnaarde erbij: 57 adressen, 53 scholen, 229 studierichtingen.

## 2.9.1 — 23 september 2026

**Gecorrigeerd**

- **De nettentelling op de pagina's voor Antwerpen en Brussel klopte niet.** "Welke netten zijn
  er?" telde een school die op meerdere adressen in dezelfde stad lesgeeft, ook meermaals — de
  som lag daardoor hoger dan het aantal scholen dat de pagina zelf belooft (Antwerpen: 136 in
  plaats van 77, Brussel: 67 in plaats van 45). Nu telt elke school er één keer, net als overal
  elders op de pagina.

## 2.9.0 — 22 september 2026

Wie "middelbare scholen Antwerpen" of "Nederlandstalige middelbare school Brussel" zoekt, vindt
nu een eigen pagina, net als voor Mechelen en Brugge.

**Nieuw**

- **Een pagina voor Antwerpen**, met de scholen per district. Bovenaan staan de districten met
  hun aantal adressen; een klik brengt je naar dat stuk van de lijst. Elk district opent ook
  apart in de zoeker.
- **Een pagina voor het Brussels Hoofdstedelijk Gewest**, met de scholen per gemeente. De pagina
  zegt erbij dat ze enkel de Nederlandstalige scholen toont, en in welke gemeenten er geen
  Nederlandstalige middelbare school staat.

**Nog niet**

- Het district Berendrecht-Zandvliet-Lillo staat er niet bij: daar staat geen middelbare
  school. Anders dan bij Brussel zegt de pagina dat nog niet.

---

## 2.8.0 — 21 september 2026

Wie via een zoekmachine op een stadspagina of op de uitleg binnenkwam, zag een kale tekst zonder
kop. Geen logo, geen menu, niets dat zei waar hij terechtgekomen was. Die vier pagina's dragen nu
dezelfde balk als de zoeker.

**Nieuw**

- **Dezelfde kopbalk op elke pagina.** Het logo, de vier ingangen en de themaknop staan nu ook
  op "Het secundair onderwijs uitgelegd", "Aanmelden en inschrijven" en de twee stadspagina's.
  Op een telefoon zit hij achter hetzelfde uitklapmenu als op de zoeker.
- **Licht, systeem of donker werkt overal.** Je keuze geldt op de hele site en blijft bewaard,
  ook als je van een stadspagina naar de zoeker gaat.
- **"Alle richtingen", "Hoe werkt deze site?" en "Over deze site"** openen vanaf deze pagina's
  de zoeker met dat venster meteen open.

**Gewijzigd**

- **"← Terug naar de zoeker" is een kruimelpad geworden**, bijvoorbeeld "Zoek je school ›
  Middelbare scholen in Mechelen". Dat zegt ook waar je zit, en het logo in de kop is nu de weg
  terug.
- **De voet loopt over de volle breedte**, net als de kopbalk en net als op de zoeker. De streep
  erboven stopte eerder bij de rand van de tekstkolom.
- **Het logo staat in lijn met de rest van de pagina.** Op een breed scherm begon het twaalf
  pixels verder naar rechts dan de zoekbalk en de voet eronder. Dat gold ook op de zoeker zelf,
  dus die schuift mee. De kopbalk houdt wel zijn hoogte.

**Goed om te weten**

- De pagina's blijven leesbaar zonder JavaScript, ook het menu op een telefoon. Alleen de
  themaknop heeft script nodig; zonder script volgt de pagina je eerdere keuze of je toestel.
- De voet van deze pagina's blijft de korte versie, met de disclaimer, de herkomst, het
  contactadres en de broncodelink.

## 2.7.0 — 21 september 2026

Ouders zoeken niet op "middelbare school Vlaanderen" maar op hun eigen stad. Daar had de site
tot nu niets voor: alles stond op één adres, en wie "middelbare scholen Mechelen" intikte, kreeg
ons niet te zien. Twee steden krijgen daarom een eigen pagina, als proef.

**Nieuw**

- **Een pagina per stad, om te beginnen [Mechelen](https://zoekjeschool.be/gemeente/mechelen/)
  en [Brugge](https://zoekjeschool.be/gemeente/brugge/).** Je leest er in één blik hoeveel
  scholen er staan, op hoeveel adressen, welke studiedomeinen je er vindt en welke niet, welke
  netten er zijn, of er een onthaaljaar voor anderstalige nieuwkomers is en of er duaal geleerd
  kan worden. Elke regel is een dieplink naar de zoeker, met de filters al goed gezet.
- **"Wat vind je hier niet?"** Ontbreekt een studiedomein in de stad, dan staat erbij waar het
  dichtstbij wél kan, met de afstand in vogelvlucht. In Brugge is dat Land- en tuinbouw, op
  zes kilometer in Oedelem. In Mechelen ontbreekt er niets.
- **Een lijst met gemeenten binnen tien kilometer**, want een schoolkeuze stopt niet aan de
  gemeentegrens. Bovenaan staat daarom ook meteen de weg naar de zoeker: daar vertrek je vanaf
  je eigen adres, bepaal je zelf hoe ver je wil kijken en zie je de reistijd met de fiets en het
  openbaar vervoer erbij.
- **Een kaart met alle adressen van de stad.** Klik een speld aan voor de scholen die er staan.
  Liggen er meerdere dicht bij elkaar, dan zie je eerst een bol met hun aantal; klik die aan om
  in te zoomen. Handig bij een stad die ver uitloopt: Brugge toont eerst het hele grondgebied
  tot Zeebrugge, en met één klik zit je in het centrum. Zet je JavaScript uit, dan verdwijnt de
  kaart en blijft de volledige lijst eronder gewoon staan.

**Goed om te weten**

- **De hele gemeente telt mee.** De brondata noemt elke postcode apart, dus Brugge staat er als
  Assebroek, Sint-Andries, Sint-Kruis, Sint-Michiels, Zeebrugge en Brugge. De pagina voegt die
  samen op NIS-code, zoals je het zelf zou verwachten.
- **Alleen adressen met studieaanbod**, net zoals de zoeker die standaard toont. De cijfers op
  de pagina kloppen dus met wat je na het doorklikken ziet.
- **Geen volgorde en geen oordeel.** De adressen staan op alfabet van de straatnaam. De pagina
  zegt niets over de kwaliteit van een school, en dat blijft zo.

**Nog niet**

- **Elf andere centrumsteden wachten.** Dit zijn er bewust twee: eerst kijken of ze opgepikt
  worden en of ze echt van elkaar verschillen, dan pas doorschalen. Antwerpen vraagt daarbij
  nog een eigen blik, want de stad staat in de data als negen districten.

## 2.6.1 — 19 september 2026

**Gecorrigeerd**

- **Een afgedrukte vergelijking draagt nu het logo.** Bovenaan het blad staat het beeldmerk met
  zoekjeschool.be, zowel bij de gegevens als bij "Jullie keuze". Wie het blad later terugvindt,
  weet zo waar het vandaan komt. Op het scherm verandert er niets.

## 2.6.0 — 18 september 2026

Voor wie tussen twee of drie scholen twijfelt: de vergelijking helpt je nu ook kiezen, met je
eigen oordeel en niet met dat van de site.

**Nieuw**

- **"Jullie keuze" in het vergelijkingsvenster.** Naast de gegevens staat een beslisblad met
  elf vragen om mee te nemen naar de infodag: de grootte van het eerste jaar, de breedte van
  het aanbod, de route met fiets en openbaar vervoer, kostprijs, laptop, uitstappen, kledij,
  zorg, de schooldag, de sfeer op de infodag en de klik van je kind zelf. Per school noteer je
  wat jullie opviel. Per onderwerp zeg je hoe zwaar het weegt en welke school jullie het beste
  vinden. Onderaan volgt daaruit jullie volgorde, met een zin die eerlijk zegt wanneer het
  verschil te klein is om iets te betekenen.
- **Wat niet meetelt, klapt in.** Zet je een onderwerp op "Telt niet mee", dan blijft enkel de
  titel staan en wordt het blad een stuk korter. Een ander gewicht klapt het weer open, met je
  notities er nog in.
- **Het blad spreekt over scholen, niet over straten.** Elk adres staat er met de naam van de
  school, het adres klein eronder. Staan er op één adres meerdere scholen met een andere naam,
  dan kies je bovenaan welke school jullie bedoelen.
- **Afdrukken zoals je het nodig hebt.** Leeg geeft het een blad om met de pen in te vullen op
  de infodag, ingevuld een overzicht om te bewaren.

**Goed om te weten**

- **De site oordeelt nog altijd niet over scholen.** De vragen zijn voor elke school dezelfde,
  en de punten komen volledig uit jullie eigen antwoorden.
- **Niets wordt bewaard.** Wat je invult blijft staan zolang de pagina openstaat, ook als je
  het venster even sluit. Haal je een adres met notities weg of wis je alles, dan vraagt de
  site eerst of je dat zeker wil. Herlaad je de pagina, dan vraagt je browser eerst of je dat
  zeker wil. Op een telefoon slaat de browser die vraag vaak over, dus druk daar af of neem een
  schermafbeelding als je het wil houden.
- **Enkel een beste en een tweede kiezen.** Bij vier adressen krijgen de laatste twee evenveel
  punten; een derde en vierde plaats aanduiden kan niet.

---

## 2.5.0 — 15 september 2026

Deze versie is vooral voor wie de site met het toetsenbord of een schermlezer gebruikt. Met de
muis merk je weinig verschil, behalve dat de zoekbalk je nu vertelt wanneer iets misloopt.

**Nieuw**

- **De suggesties onder de zoekbalk kies je met de pijltjes.** Enter bevestigt de suggestie,
  Escape sluit de lijst. Vroeger kon dat enkel met de muis: probeerde je er met Tab naartoe te
  gaan, dan was de lijst al dicht voor je er was. Druk je Enter zonder een suggestie te kiezen,
  dan zoekt de site op wat je getypt hebt.
- **De vensters houden de focus bij.** Open je een school, de uitleg of de vergelijking, dan
  springt de focus in dat venster en blijft Tab erbinnen. Sluit je het, dan sta je terug waar
  je was. Een schermlezer kondigt het detail- en het vergelijkvenster nu ook aan als venster,
  met de naam erbij.

**Opgelost**

- **Een locatie die niet gevonden wordt, meldt dat ook.** Liep het opzoeken fout, dan gebeurde
  er niets terwijl je gekozen adres gewoon in het veld stond. Nu staat er een korte melding
  onder.
- **Suggesties komen niet meer in de verkeerde volgorde binnen.** Een traag antwoord op wat je
  eerder typte, kon de lijst voor je nieuwe invoer overschrijven, of de lijst weer openklappen
  nadat je het veld had leeggemaakt.
- **Een mislukte reistijd probeert het opnieuw.** Was de fiets- of OV-route even niet
  beschikbaar, dan bleef dat zo tot je de pagina herlaadde, ook al stond er "probeer later
  opnieuw". Open je de school nog eens, dan volgt nu een nieuwe poging.
- **De OV-reistijd rekent met de juiste ochtend.** Stond het tabblad een nacht open, dan
  plande de site nog voor de ochtend van de dag ervoor.

## 2.4.8 — 13 september 2026

**Gecorrigeerd**

- **De korte omschrijving van de pagina over aanmelden en inschrijven is ingekort.** Zoekmachines
  zoals Bing kappen een omschrijving langer dan 160 tekens af en melden ze als fout. De inhoud van
  de pagina zelf bleef hetzelfde.

## 2.4.7 — 13 september 2026

**Gecorrigeerd**

- **De uitleg over het secundair zei dat ASO, TSO en BSO niet meer bestaan. Dat klopte niet.**
  Die onderwijsvormen bestaan in de tweede en de derde graad nog, ook KSO, en ze staan naast de
  finaliteit. Een richting met doorstroomfinaliteit kan dus ook TSO zijn. Hetzelfde stond kort in
  het hulppaneel van de zoeker, en ook dat is rechtgezet.
- **Een leerling met een getuigschrift basisonderwijs kan ook in 1B starten**, als de klassenraad
  daar gunstig over beslist. Dat staat nu bij de uitleg over de eerste graad.
- **De uitleg over duaal leren en over de netten is preciezer.** Er stond dat je met een duale
  richting hetzelfde diploma haalt als zonder. Dat klopt niet altijd, dus die zin is weg. Duaal
  wordt nu enkel kort vermeld: op deze site kies je een school, niet al een traject voor later.
  Bij de netten staan de drie officiële netten, met een link naar Onderwijs en
  Vorming. De zin dat het net het schoolreglement bepaalt, is weg: daar vonden we geen bron voor.

## 2.4.6 — 13 september 2026

**Achter de schermen**

- **Het themascript en het telscript staan nu op één plaats in de code**, in plaats van als kopie
  in elke pagina. Voor een bezoeker verandert er niets: de pagina's laden exact dezelfde scripts
  in dezelfde volgorde. Een pagina die er later bijkomt, krijgt ze vanzelf mee en kan dus niet
  vergeten worden bij de telling of het donkere thema.

## 2.4.5 — 13 september 2026

**Verbeterd**

- **Onderaan de pagina staat nu een badge van Simple Analytics, naast de steunknop.** Die dienst
  telt hoeveel mensen de site bezoeken, zonder cookies en zonder je te volgen. Het gratis plan
  vraagt die badge in ruil. De afbeelding staat op onze eigen server, dus je browser maakt er
  geen extra verbinding voor. In het donkere thema kleurt de badge mee met de steunknop.
- **Ook de uitleg over het secundair en over aanmelden en inschrijven wordt nu geteld.** Tot nu
  telde Simple Analytics enkel de zoeker. Dezelfde regels gelden: geen cookies, en wie Do Not
  Track aan heeft staan, telt niet mee. Onderaan die pagina's staat nu ook de badge.

## 2.4.4 — 13 september 2026

**Verbeterd**

- **Onder een zoekresultaat in Google staat niet langer de zoektip.** Wie zocht op "scholen
  zoeker", kreeg onder de link de tip over straatnamen en deelgemeenten te lezen in plaats van
  een zin over wat de site doet. Google mag die tip nu niet meer gebruiken, en de beschrijving
  van de site begint met "Scholenzoeker". Op de site zelf verandert niets. Google neemt dit pas
  over bij een volgend bezoek aan de pagina, en een hogere positie in de resultaten levert het
  waarschijnlijk niet op.
- **Ook programma's die het icoon op de klassieke plek zoeken, vinden nu het nieuwe logo.**
  Sommige browsers, feedlezers en tools kijken niet naar wat de pagina aangeeft, maar vragen
  rechtstreeks `favicon.ico` op. Dat bestand bestond niet, en dan toonden ze niets of een oud
  icoon uit hun geheugen. Hoe snel Google het nieuwe logo in de zoekresultaten overneemt,
  beslist Google zelf.

## 2.4.3 — 13 september 2026

**Verbeterd**

- **Google toont de site nu met haar naam.** In de zoekresultaten stond tot nu toe enkel
  "zoekjeschool.be" boven de link. De startpagina vertelt Google nu dat de site "Zoek je school"
  heet, en de twee uitlegpagina's geven hun plaats in de site mee, zodat je boven zo'n resultaat
  "Zoek je school › Het secundair onderwijs uitgelegd" ziet in plaats van een adres. Op de site
  zelf verandert niets. Google beslist zelf wanneer het dit overneemt, en dat kan enkele weken
  duren; een betere positie in de resultaten levert het niet op.
- **De hoofdtitel van de startpagina zegt nu waarover de site gaat.** Voor een zoekmachine was
  die kop enkel "zoekjeschool.be". De regel eronder, "Middelbare scholen in Vlaanderen en
  Brussel", hoort er nu bij. Wie een schermlezer gebruikt, hoort de volledige zin. Op het scherm
  ziet de kop er exact hetzelfde uit.

## 2.4.2 — 10 september 2026

**Opgelost**

- **De zevende jaren staan nu onderaan de derde graad in plaats van bovenaan.** Bij een school
  met bijvoorbeeld "7e leerjaar Verzorgende/Zorgkundige" kwam dat jaar vóór de gewone
  richtingen van de derde graad te staan, terwijl je er pas na het zesde jaar aan begint. Je
  ziet nu eerst de richtingen van de derde graad en daarna pas de zevende jaren, zowel in het
  detail van een school als in de vergelijking. Wat de site niet toont, blijft hetzelfde: de
  brondata zegt niet welke richting van de derde graad op welke van de tweede volgt, en binnen
  een graad blijft de rest alfabetisch.

## 2.4.1 — 9 september 2026

**Opgelost**

- **Het menu op een telefoon sluit nu zichzelf.** Opende je het menu rechtsboven en koos je
  daar "Alle richtingen", dan bleef het menu openstaan bovenop het paneel dat je net had
  geopend — ook nadat je een studierichting had gekozen en weer bij de resultaten stond. Elke
  keuze in dat menu klapt het nu dicht.

## 2.4.0 — 7 september 2026

Meer dan de helft van de bezoekers komt met een telefoon. Deze versie is voor hen: de zoeker
was op een scherm van 375 px vooral scrollen. Op een laptop verandert er zo goed als niets.

**Nieuw**

- **Op een telefoon blijft de balk met het aantal resultaten bovenaan staan.** Daarop staan ook
  de filterknop en de schakelaar tussen lijst en kaart. Vroeger zat je na een stuk of
  vijfentwintig scholen zo'n 4000 px van je zoekopdracht af, en kostte elke aanpassing een reis
  terug naar boven. Op een laptop scrollt die balk gewoon mee, zoals je gewend bent.
- **De filters openen als een eigen scherm.** Ze schoven eerder tussen je zoekveld en je
  resultaten in, ruim anderhalf scherm hoog, met de knop om ze weer te sluiten helemaal
  onderaan. Nu is er een kruisje bovenaan en onderaan een knop "Toon 912 resultaten" die het
  aantal meetelt terwijl je aanvinkt.
- **De kaart vult je scherm.** Je zag er ongeveer de helft van: bovenaan leeg grijs, onderaan
  half afgesneden bollen. Wie op "Kaart" tikt, krijgt nu meteen de volledige kaart in beeld.
- **Twee scholen vergelijken gaat onder elkaar in plaats van in een tabel.** De tabel was ruim
  twee keer zo breed als een telefoonscherm, dus je zag één adres tegelijk en bladerde heen en
  weer. Elk adres staat nu op zichzelf, met dezelfde rijen in dezelfde volgorde. Op een laptop
  en op papier blijft het de tabel.

**Opgelost**

Drie dingen waren geen kwestie van comfort maar tekortkomingen tegenover WCAG 2.2 AA, dat voor
een tikdoel minstens 24 bij 24 pixels vraagt.

- **Het kruisje om een venster te sluiten was 12 px breed.** Op een telefoon is dat de enige
  zichtbare manier om een venster te sluiten. Alle vijf de vensters hebben nu een tikvlak van
  44 bij 44.
- **De filtervinkjes waren 13 px en stonden 8 px uit elkaar**, waardoor je makkelijk Limburg
  aantikte terwijl je Antwerpen bedoelde. De vakjes zijn nu 20 px en de rijen staan ruimer.
- **"Terug naar de zoeker" en "Zoek een school in je buurt"** op de uitlegpagina's waren 18 px
  hoog. Nu 44.
- **De kaart opende te ver uitgezoomd, op een landelijk stuk Schelde in plaats van op je
  resultaten.** Er stond geen enkele school in beeld terwijl de spelden er wel degelijk waren:
  ze lagen buiten het venster. Nu past de kaart zich meteen op je resultaten. Zonder zoekopdracht
  zie je heel Vlaanderen en Brussel; met een adres en een straal van 5 km zie je die buurt.

**Kleiner**

- **Een label als "Vrij gesubsidieerd" breekt niet meer over twee regels.** In de vergelijking op
  een telefoon viel het woord uit elkaar met de gekleurde vulling erdoorheen. Het label schuift nu
  in z'n geheel naar de volgende regel.
- **De tip over deelgemeenten verschijnt pas zodra je typt.** Hij nam vier regels boven je eerste
  resultaat in, terwijl je hem pas nodig hebt wanneer je een gemeente intikt.

**Wat er niet in zit**

- **De balk met aangevinkte adressen blijft op een telefoon een vijfde van het scherm innemen.**
  Die hoort bij een ander openstaand punt over diezelfde balk.

---

## 2.3.2 — 7 september 2026

Onderhoud aan een controle die achter de schermen draait. Aan de site zelf verandert er niets.

**Opgelost**

- **De kwartaalcontrole op dode links noemde een redirect ten onrechte dood.** In `netlify.toml`
  staat een adres met een plaatshouder erin die Netlify pas bij het serveren invult; het script
  las dat als een gewone link. Daardoor opende de controle elk kwartaal een melding over iets
  dat werkt, en dat is precies hoe zo'n rapport ophoudt gelezen te worden.

---

## 2.3.1 — 7 september 2026

**Opgelost**

- **De pagina "Aanmelden en inschrijven" stond niet in de sitemap.** Zoekmachines vonden ze
  daardoor alleen via de links op de site zelf. Voor jou verandert er niets aan wat je ziet.

---

## 2.3.0 — 7 september 2026

Naast de pagina met de termen staat er nu een tweede: hoe aanmelden en inschrijven voor het
eerste jaar secundair verloopt. Bovenaan allebei staat een schakelaar om te wisselen.

**Nieuw**

- **De pagina "Aanmelden en inschrijven".** Wat aanmelden is, waarom het niet overal gebeurt, en
  de stappen op een rij: je scholen in voorkeursvolgorde zetten, een ticket krijgen of een plaats
  op de wachtlijst, en dan zelf gaan inschrijven. Met de nuchtere waarschuwing dat een ticket nog
  geen inschrijving is.
- **Wie voorrang krijgt.** Broers en zussen en kinderen van personeel gaan altijd voor, en in
  Brussel geldt er een extra voorrang. Daarna ordent de school met toeval en met de plaats die ze
  op jouw voorkeurslijst kreeg. Het uur waarop je aanmeldt staat niet bij die criteria.
- **De twee tests van Onderwijskiezer**, I-Like Basic en I-Study Basic, als startpunt voor wie nog
  geen idee heeft. Ze zijn gratis en je vult ze op hun site in.
- **Een schakelaar bovenaan beide uitlegpagina's.** Eén klik tussen "De terminologie" en
  "Aanmelden en inschrijven". De knop in de kop van de zoeker heet daarom nu "Uitleg voor ouders".

**Wat er bewust niet in staat**

- **De data.** Die verschuiven elk schooljaar, dus de pagina verwijst naar het officiële
  overzicht in plaats van ze te herhalen. Een verkeerde datum is erger dan geen datum.
- **Welke school met welk aanmeldsysteem werkt.** Dat staat in geen enkele databron die wij mogen
  ophalen, dus je vindt hier geen aanmeldknop per school.

---

## 2.2.0 — 7 september 2026

Op de pagina "Het secundair onderwijs uitgelegd" staat nu ook wat 1A, 1B, 2A en 2B betekenen.
Dat zijn de labels die je bij het aanbod van een school ziet staan voor de eerste twee jaren,
en tot nu legde de site ze nergens uit.

**Nieuw**

- **Een stuk over de eerste graad, met de uren erbij.** Wie het getuigschrift basisonderwijs
  haalt, start in 1A; wie dat niet haalt, in 1B. Per leerjaar staat er hoeveel uur vastligt als
  basisvorming en hoeveel uur de school zelf invult: 27 plus 5 in het eerste jaar, 25 plus 2 plus
  5 uur basisoptie in 2A, en 20 plus 2 plus 10 in 2B. Daarmee is meteen duidelijk waarom twee
  scholen allebei "1A" aanbieden en er toch anders uitzien.
- **Wat A-stroom en B-stroom echt betekenen.** Er wordt vaak verteld dat de B-stroom alleen
  naar de arbeidsmarkt leidt. Dat klopt niet: na 2B kan je naar de tweede graad met doorstroom-
  of dubbele finaliteit, via de opstroomoptie of met een gunstige beslissing van de klassenraad,
  en na 2A kan je evengoed naar de arbeidsmarktfinaliteit. Met de verwijzing naar het artikel
  waarin dat staat.
- **Uitleg bij de basisoptie.** Ze is nog geen studierichting, maar een eerste kennismaking met
  een vakgebied. Welke basisopties een school inricht, staat op de website van die school; die
  gegevens zitten niet in onze bron.
- **De knop "Steun deze site op Ko-fi" staat nu ook onderaan de uitlegpagina.** Tot nu stond ze
  alleen op de zoeker zelf.

**Wat er niet in staat**

- Aanmelden en inschrijven. Dat is een procedure met data die elk schooljaar verschuiven, en
  die krijgt een eigen pagina in een volgende versie.

---

## 2.1.0 — 6 september 2026

Onderaan de site staat vanaf nu een knop om de site te steunen, en ook onderaan het paneel
"Over deze site". Verder verandert er niets aan wat je kan doen of zien.

**Nieuw**

- **De knop "Steun deze site op Ko-fi", onderaan de voettekst.** De site is gratis en
  advertentievrij, en een bijdrage betaalt de hosting. Klikken brengt je naar onze
  Ko-fi-pagina; een account heb je daarvoor niet nodig. Dezelfde knop staat onderaan het
  paneel "Over deze site", naast Sluiten.

**Wat je niet merkt, maar wel telt**

- **De knop is een gewone link, geen ingebouwde Ko-fi-widget.** Die widget zou bij elke
  paginaweergave contact opnemen met Ko-fi en dus je IP-adres doorgeven, ook als je nooit klikt.
  Zolang je niet zelf op de knop duwt, weet Ko-fi niet dat je hier was.
- Het Ko-fi-kopje op de knop staat op onze eigen server, niet op die van Ko-fi.

---

## 2.0.0 — 5 september 2026

De site draagt vanaf nu overal dezelfde huisstijl. Er is niets bij gekomen dat je kan
aanklikken: alles wat je kon doen, doe je nog altijd op dezelfde manier.

**Nieuw**

- **Bovenaan staat een gekleurde balk met het logo:** een schoolgebouw met een gele klok, en
  daarnaast de naam zoekjeschool.be. Het icoon in je browsertab is mee veranderd. Wie de site
  op zijn beginscherm heeft gezet, ziet daar het nieuwe icoon pas na een keer opnieuw
  toevoegen — dat is iets wat je toestel bewaart, niet wij.
- **Je kan de site nu als app op je beginscherm zetten**, op iPhone en Android. Ze opent dan
  zonder browserbalk, met het eigen icoon. Er wordt niets geïnstalleerd zolang je daar zelf
  niet voor kiest, en er verandert niets aan wat de site over je bijhoudt: nog altijd niets.
- **De site heeft een eigen letter**, Plus Jakarta Sans. Die staat op onze eigen server, dus je
  browser haalt daarvoor niets op bij Google of iemand anders.
- **Schoolnamen in de lijst zijn groter en zwaarder**, zodat je sneller langs de resultaten kan
  scannen. Adres en afstand blijven waar ze stonden.
- **De focusrand is nu overal een gele lijn van 3 pixels.** Wie met de tabtoets door de site
  gaat, ziet altijd waar hij staat, ook op de gekleurde balk en in donkere modus.
- **Op een telefoon zitten de vier knoppen bovenaan achter één menuknop.** Ze namen daar
  anders vier rijen in beslag.

**Veranderd**

- Het logo van versie 1.1.2 — twee haltes met een gestippelde route — is vervangen. Dat was
  een tussenoplossing.
- De voorbeeldafbeelding die je ziet als je een link deelt in WhatsApp, Signal, Slack, Mastodon
  of Bluesky is nieuw. Heb je eerder al eens een link gedeeld, dan kan het zijn dat die apps
  nog een tijd de oude afbeelding tonen: ze bewaren die zelf.

**Nog niet**

- Op een breed scherm staan de lijst en de kaart nog altijd achter een schakelaar en niet naast
  elkaar. Dat staat wel in de nieuwe opzet en volgt in een aparte versie.
- Je eigen adres staat nog niet als geel punt op de kaart.

---

## 1.1.2 — 4 september 2026

**Nieuw**

- **De site heeft een eigen gezicht.** In je browsertab staat nu het logo van zoekjeschool.be:
  twee haltes met een gestippelde route ertussen. Daar stond tot nu een paars icoon dat van een
  ander project kwam en hier per ongeluk was blijven staan.
- **Deel je een link naar de site in WhatsApp, Signal, Slack, Mastodon of Bluesky, dan zie je nu
  een voorbeeldafbeelding** in plaats van een kale link. Zet je de site op je beginscherm op een
  iPhone of iPad, dan krijgt het icoontje daar ook het logo.

**Nog niet**

- De rest van de site draagt de nieuwe huisstijl nog niet. De kleuren op het scherm blijven
  voorlopig zoals ze waren; het logo staat nog niet bovenaan de pagina.

---

## 1.1.1 — 4 september 2026

**Opgelost**

- **De cijfers over de leerlingen waren bij een deel van de scholen verdwenen.** Dat lag niet
  aan die scholen en niet aan de cijfers zelf: bij de automatische dataverversing kon de server
  de publicatie van Onderwijs en Vorming even niet bereiken, en dan viel het hele blok weg. De
  cijfers staan terug, voor 983 scholen, met hetzelfde schooljaar en dezelfde teldatum als
  voorheen.
- Een mislukte ophaling wist die cijfers voortaan niet meer: dan blijven de vorige staan tot ze
  wél opgehaald raken.

---

## 1.1.0 — 4 september 2026

Een tweede pagina, en een reeks kleinere ingrepen zodat zoekmachines de site kunnen vinden. Aan
de zoeker zelf verandert niets.

**Nieuw**

- **Een pagina met uitleg bij het secundair onderwijs**, te vinden via "Wat betekenen de
  termen?" bovenaan, via de footer en onderaan "Hoe werkt deze site?". Wat de drie finaliteiten betekenen, welke acht studiedomeinen er zijn,
  wat duaal leren is en wat een net is. Die uitleg zat tot nu verspreid over het helppaneel en de
  filters; nu staat ze op één plaats, met een eigen adres waar je naartoe kan linken.
- Het helppaneel blijft wat het was: dat gaat over hoe je de zoeker gebruikt, en dat lees je
  liever zonder de zoeker te verlaten.

**Verbeterd**

- De site heeft een eigen adres: **zoekjeschool.be**. De oude netlify.app-URL blijft werken.
- De paginatitel zegt nu waar de site over gaat in plaats van enkel "Zoek je school", en een
  gedeelde link toont een deftig voorbeeld in chat-apps en op Mastodon of Bluesky.
- Een `robots.txt` en een `sitemap.xml` wijzen zoekmachines naar de juiste adressen, zodat elke
  gedeelde zoeklink niet als een aparte pagina in de resultaten belandt.

**Nog niet**

- Bij een gedeelde link ontbreekt voorlopig het voorbeeldbeeld: dat moet nog getekend worden.
- Hoger in de zoekresultaten komen duurt sowieso maanden. Een nieuw adres moet eerst opgepikt
  worden, en daar helpt geen enkele instelling aan.

---

## 1.0.0 — 3 september 2026

De eerste versie met een nummer dat niet meer met een nul begint, en meteen de grootste
toevoeging sinds de site heel Vlaanderen toont: je kan nu vertrekken van een studierichting in
plaats van van een adres.

**Nieuw**

- **"Alle richtingen" bovenaan opent de matrix.** Dat is de officiële indeling van het secundair
  onderwijs: acht studiedomeinen (STEM, sport, taal en cultuur, en zo verder) tegen drie
  finaliteiten (doorstroom, dubbel, arbeidsmarkt), apart voor de tweede en de derde graad. Alle
  572 studierichtingen staan erin.
- **Achter elke richting staat op hoeveel adressen ze te vinden is**, geteld binnen de gemeente,
  de straal of het net dat je al gekozen had. Klik erop en je krijgt precies die adressen in de
  lijst en op de kaart.
- **Een richting die hier nergens bestaat, verdwijnt niet maar staat op nul.** Dat is met opzet.
  Zien dat een richting bestaat maar niet in je buurt, is even bruikbaar als zien waar ze wel is.
- **Filteren op studiedomein**, ook rechtstreeks in de filterkolom naast finaliteit.
- **Zevende leerjaren staan per domein in een apart uitklapbaar blok.** Ze hebben wel een domein
  maar geen finaliteit, dus ze horen niet in een van de drie kolommen.

**Wat je moet weten**

- **De matrix zegt niet wat er ná een richting komt.** Welke richting van de derde graad op welke
  van de tweede volgt, staat in geen enkele bron die wij kunnen ophalen. Wij verzinnen ze niet.
- De indeling komt uit dezelfde officiële catalogus als het aanbod per school, niet van een
  andere site.
- Zeven richtingen vallen buiten de matrix omdat ze geen studiedomein hebben: het eerste leerjaar
  A en B, het onthaaljaar voor anderstalige nieuwkomers en de HBO5-verpleegkunde. Die blijven
  gewoon vindbaar via de zoekvelden.
- Een gedeelde link naar een aangeklikte richting draagt nu ook de graad. Dezelfde richtingnaam
  bestaat soms in de tweede en de derde graad, en zonder die graad kreeg je er te veel.

## 0.12.2 — 3 september 2026

**Opgelost**

- **Scholen zonder studieaanbod verdwijnen nu ook van een adres waar de buren wél lesgeven.** Op
  Guffenslaan 27 in Hasselt stond "Hast Katholiek Onderwijs Hasselt 039107" tussen de scholen,
  terwijl die daar dit schooljaar geen enkele richting inricht. Wie doorklikte, las het aanbod
  van de buurscholen en vond dat adres op de officiële fiche niet terug. Het vinkje "zonder
  studieaanbod" verborg tot nu enkel hele adressen; het geldt nu ook per school. Dat ruimt 404
  lege schoolrijen op, bovenop de 163 adressen die al wegvielen.

**Wat je moet weten**

- Er verdwijnt geen enkele richting van het scherm: een verborgen school is er per definitie een
  zonder aanbod. Wil je ze toch zien, dan zet je hetzelfde vinkje aan als voorheen, in de
  filterkolom onder "Zonder studieaanbod".
- De teller in die filterkolom telt nu allebei, bijvoorbeeld "1 adres en 2 scholen vallen nu
  weg". Vroeger bewoog dat cijfer niet wanneer er enkel een schoolrij wegviel.
- Eén school valt hierdoor helemaal weg zolang het vinkje uit staat: Safe college heeft op geen
  van haar adressen aanbod geregistreerd. Alle andere verborgen scholen blijven vindbaar op hun
  adressen waar ze wél lesgeven.

## 0.12.1 — 3 september 2026

**Opgelost**

- **De kaart is zo hoog als je scherm.** Hij was zo hoog als de filterkolom ernaast geworden: op
  een laptop liep hij ruim 700 pixels onder de rand van het venster door, en de onderkant
  bereiken kon niet, want scrollen boven de kaart zoomde. Nu scrol je er een stukje naartoe en
  vult de kaart je hele scherm.
- **Scrollen boven de kaart scrolt de pagina.** Het muiswiel zoomde in en uit, waardoor je boven
  de kaart vastzat. Inzoomen met het wiel gaat nog steeds, met ctrl of ⌘ erbij; de kaart zegt dat
  ook kort wanneer je scrolt.
- **Je kunt niet meer voorbij de voettekst scrollen.** Er zat ruim 2000 pixels lege ruimte onder
  de site, veroorzaakt door de verborgen teksten voor schermlezers in de gemeentenlijst.

**Wat je moet weten**

- De kaart begint onder de zoekbalk en is een volle schermhoogte hoog, dus je ziet hem pas
  helemaal nadat je een stukje gescrold hebt. Op een heel laag venster houdt hij een
  minimumhoogte van 400 pixels aan: een kaartstrook van honderd pixels is onbruikbaar.

---

## 0.12.0 — 2 september 2026

**Nieuw**

- **De site toont heel Vlaanderen en Brussel.** Waar er eerst enkel scholen in provincie
  Antwerpen stonden, zijn het er nu 2145 op 1075 adressen. De data werd al opgehaald en meteen
  weggegooid; dat gebeurt niet meer.
- **Brussel zit erbij**, met de 80 Nederlandstalige scholen van de Vlaamse Gemeenschap.
  Franstalige scholen staan niet in de bron en dus ook niet hier.
- **Filter op provincie**, met Brussel als aparte keuze onderaan de lijst. Het is een gewest,
  geen provincie, en het tussen Antwerpen en Limburg zetten zou iets anders suggereren.
- **De gemeentefilter is herbouwd.** Er zit een zoekveldje boven, de lijst toont enkel gemeenten
  waar na je andere filters nog iets staat, en achter elke gemeente staat hoeveel adressen je
  eraan overhoudt. Met 245 gemeenten was de oude lijst met vinkjes onwerkbaar geworden.
- **Je straal stopt niet aan een provinciegrens.** Wie in Rumst woont en 15 km instelt, ziet ook
  wat er in Vlaams-Brabant ligt.

**Wat je moet weten**

- **Antwerpen staat in de bron als districten.** Deurne, Berchem, Borgerhout en Wilrijk zijn
  aparte gemeenten in de filterlijst. Wie "Antwerpen" aanvinkt, krijgt Deurne er niet bij. Dat
  was al zo, maar het valt nu meer op.
- **De hele dataset wordt in één keer geladen**, ongeveer 190 KB. Bij een volgend bezoek haalt je
  browser hem niet opnieuw op zolang de gegevens niet veranderd zijn.
- **Zoeken op schoolnaam geeft vaker naamgenoten**, simpelweg omdat er nu vijf keer zoveel scholen
  in staan. Het adres onder de naam zegt welke je voor je hebt.

---

## 0.11.0 — 2 september 2026

**Nieuw**

- **De kaart is niet langer een blauwe soep.** Adressen die dicht bij elkaar liggen worden
  samengevoegd tot één bol met het aantal erin. Klik erop en de kaart zoomt in tot de bol uit
  elkaar valt; vanaf straatniveau staan alle speldjes weer los, met hun popup eronder. Zonder
  filters stonden er 303 speldjes over elkaar zodra de kaart uitzoomde naar de hele provincie.
- **Het aantal in de bol is zelf informatie.** "Hier zitten er elf bij elkaar" is precies wat
  eerder in de overlap verdween.
- **Ook met het toetsenbord.** Een bol is met Tab te bereiken, wordt als knop aangekondigd en
  leest voor als "11 adressen, open om te spreiden".

**Wat je moet weten**

- **Een bol is geen school en geen campus.** Het is een tijdelijke groepering die van het
  zoomniveau afhangt: zoom in en hij valt uit elkaar. Het resultaataantal boven de lijst blijft
  het aantal adressen tellen, niet het aantal bollen.
- **Er is niets verborgen.** De kaart toont nog steeds alle resultaten, ook die op "pagina 2"
  van de lijst staan. Clusteren stapelt op, het knipt niets weg.
- De bollen hebben in donkere modus dezelfde kleur als in lichte. De kaart zelf blijft ook in het
  donker een lichte kaart, en een lichtere bol zou daarop juist wegvallen.

---

## 0.10.0 — 1 september 2026

**Nieuw**

- **Vier leerlingenkenmerken per school, in het detailpaneel.** Onder het studieaanbod staat nu
  hoeveel procent van de leerlingen een moeder zonder diploma secundair onderwijs heeft, een
  schooltoeslag krijgt, thuis geen Nederlands spreekt, en in een buurt met veel schoolse
  vertraging woont. Met een balkje erbij, in neutraal grijs: het zijn geen punten en er is geen
  goede of slechte kant.
- **Er staat bij waar het vandaan komt en wat je ermee kan.** Elk kenmerk krijgt een zin uitleg,
  en onder het blok staat het schooljaar (2024-2025), de teldatum (1 februari 2024) en waarvoor
  die telling dient: de berekening van de werkingstoelagen. Uitdrukkelijk vermeld: het zijn
  indicatieve achtergrondcijfers over de leerlingengroep, ze zeggen niets over de kwaliteit van
  het onderwijs, en het is geen basis voor een schoolkeuze.
- **Ook in de vergelijkingstabel**, als vier extra rijen met hetzelfde percentage en balkje.
  Alle banen zijn daar even breed, ook als de ene kolom breder is dan de andere — anders zou een
  hoger percentage in een smalle kolom een korter balkje krijgen. Staan er meerdere scholen op
  een adres, dan krijgt elke school haar eigen regel in de cel, want anders dan de rest van de
  tabel gaan deze cijfers per school en niet per adres. Op de afdruk blijven de balkjes staan,
  ook als je "Achtergrondbeelden" uitzet.
- **"Over deze site" vermeldt de nieuwe bron**, met de link naar de publicatie zelf en met de
  kanttekening dat de percentages hier berekend zijn uit aantallen.

**Wat je moet weten bij deze cijfers**

- **Ze lopen een schooljaar achter op de rest van de site.** Het studieaanbod gaat over
  2026-2027, deze telling over 2024-2025. Dat is de meest recente publicatie die er is.
- **Ze gelden per school, niet per adres.** Anders dan het studieaanbod worden ze níét
  samengeteld over scholen die een campus delen: dat zou een gemiddelde over andere
  leerlingengroepen maken. Staan er meerdere scholen op een adres, dan zegt het paneel er
  expliciet bij over welke school het gaat.
- **266 van de 272 scholen hebben cijfers.** De zes andere staan niet in de publicatie omdat ze
  geen werkingstoelagen krijgen of pas onlangs zijn opgericht of gesplitst. Bij die scholen staat
  dat er met zoveel woorden, in plaats van dat het blok stil verdwijnt.

**Bewust niet gedaan**

- **Geen OKI-cijfer.** De gemiddelde onderwijskansarmoede-indicator is met deze vier tellingen
  na te rekenen, maar dat blijft een afleiding en geen gepubliceerd cijfer. Zolang die niet naast
  het officiële cijfer gelegd is, staan er vier percentages en geen samengesteld getal.

---

## 0.9.1 — 1 september 2026

**Opgelost**

- **Op een smalle telefoon paste de site niet meer op het scherm.** De rij knoppen bovenaan
  ("Hoe werkt deze site?", "Over deze site" en de keuze Licht/Systeem/Donker) bleef op één
  regel staan en stak buiten het scherm, waardoor je de hele pagina zijwaarts moest schuiven en
  "Donker" half wegviel. De knoppen zakken nu naar een tweede regel als ze niet passen. Op een
  scherm van 320 pixels breed was de pagina 464 pixels breed; dat is nu exact 320. Op een breed
  scherm verandert er niets aan de kop.

---

## 0.9.0 — 31 augustus 2026

**Nieuw**

- **"Hoe werkt deze site?".** Rechtsboven in de kop, naast "Over deze site", staat nu een
  venster met de uitleg bij het gebruik: waar je je adres invult en wat de straal doet, welke
  filters het snelst een korte lijst geven (studierichting eerst), dat een kaartje een adres is
  en geen school, en hoe je twee tot vier adressen naast elkaar zet en afdrukt. Het sluit met
  Escape of een klik ernaast, en de open stand staat in de link (`?help=1`), dus je kan de
  uitleg doorsturen aan wie ermee worstelt.
- **Een blok "Wat je hier niet vindt".** Infodagen, aanmelden en een oordeel over kwaliteit
  staan niet op deze site. Dat staat nu in de uitleg, met waar je het wel vindt, in plaats van
  dat je blijft zoeken naar iets dat er niet is.

**Niet veranderd**

- **Het venster gaat nooit vanzelf open**, ook niet bij een eerste bezoek. De site houdt niets
  bij over wie er langskomt, dus een eerste bezoek is niet van een tiende te onderscheiden.
  Onthouden dat je de uitleg al gezien hebt, zou net het bijhouden van bezoekgedrag zijn dat
  deze site niet doet. De knop staat daarom gewoon zichtbaar in de kop, en jij beslist.

---

## 0.8.0 — 30 augustus 2026

**Nieuw**

- **"Over deze site".** Rechtsboven in de kop, en ook onderaan, staat nu een venster met waar de informatie vandaan komt, wat
  deze site ermee doet (scholen per adres samenvoegen, richtingen per graad samenvatten,
  afstand in vogelvlucht), wat er met je gegevens gebeurt, en waarvoor je de site beter niet
  gebruikt. Het opent met de link in de footer en sluit met Escape of een klik ernaast.
  De open stand staat in de link (`?over=1`), dus je kan die tekst doorsturen.
- **Een disclaimer die altijd zichtbaar is.** Bovenaan de footer staat, ook zonder doorklikken:
  deze site is geen officiële bron, en de fiche van Onderwijs en Vorming gaat altijd voor.
  De volledige tekst — bewerkte en mogelijk verouderde gegevens, geen rechten te ontlenen, niet
  te gebruiken als brondata — staat in "Over deze site".

**Opgelost**

- **Knoppen tonen weer een handje.** De muisaanwijzer veranderde nergens in de app als je over
  een knop ging, waardoor niet duidelijk was dat er iets aan te klikken viel. Dat gold voor
  alle knoppen, niet enkel voor de nieuwe link.

**Niet veranderd**

- De contactgegevens en de link naar de broncode blijven in de footer staan en zijn niet naar
  het venster verhuisd. Ze zijn allebei een voorwaarde van de diensten en de licentie waar deze
  site op draait, en horen zichtbaar te zijn zonder dat je eerst iets moet openklikken.

---

## 0.7.0 — 30 augustus 2026

**Veranderd**

- **"Hemelsbreed" heet nu "in vogelvlucht".** Dezelfde afstand, duidelijker woord. Het staat op
  de resultatenkaart, in het detailpaneel, in de vergelijkingstabel en in de voetnoot eronder —
  overal aangepast. Het blijft de rechte lijn tussen twee punten, dus nog altijd geen
  reisafstand; daarvoor staan de fiets- en OV-tijden in het detailpaneel.
- **Het versienummer staat onderaan in de footer**, met een link naar deze pagina met
  wijzigingen. Zo weet je welke versie je voor je hebt wanneer je een fout meldt.

---

## 0.6.0 — 30 augustus 2026

**Nieuw**

- **Twee tot vier adressen naast elkaar vergelijken.** Onder elke kaart in de resultatenlijst
  staat "Vergelijk dit adres". Vink er twee tot vier aan en je krijgt ze naast elkaar in één
  tabel: afstand, welke scholen er staan met hun net, hoeveel richtingen er zijn, welke
  finaliteiten, het volledige aanbod per graad, en de contactgegevens met de link naar de
  officiële fiche. Een graad die één van de adressen niet aanbiedt, laat daar een streepje —
  zo zie je in één blik dat de ene school geen derde graad heeft.
- **De vergelijking kan je afdrukken** met de knop bovenaan, ook naar PDF. Op papier valt de
  rest van de site weg en blijft alleen de tabel over, in de lichte kleuren — ook als je de site
  in donkere modus gebruikt. Of je in kleur of in zwart-wit afdrukt, kies je gewoon in het
  printvenster van je browser; de gekleurde labels voor net en finaliteit houden hun vorm, ook
  als je achtergronden niet mee laat afdrukken. De tabel past op de breedte van een A4, ook met vier adressen
  naast elkaar; een lange lijst richtingen loopt door op een volgend blad, met de adressen
  opnieuw bovenaan.

**Details**

- Vergelijken werkt ook op een telefoon. De tabel past daar niet in de breedte, dus die scrolt
  zijwaarts terwijl de kolom met de kenmerken links blijft staan; er staat bij dat je moet
  scrollen. De functie weglaten op mobiel zou precies de bezoeker straffen die geen laptop bij
  de hand heeft.
- De vergelijking gaat over een adres, niet over één school. Op 130 van de 303 adressen staan
  meerdere apart geregistreerde scholen die samen één gebouw en één studieaanbod delen; die
  krijgen dus één kolom, met de scholen als rij erin.
- Je selectie blijft staan als je daarna de filters aanpast. Ze staat wel niet in de link: wie
  de vergelijking wil bewaren of doorsturen, drukt ze af.
- Maximum vier, omdat een vijfde kolom smaller wordt dan een schoolnaam en je dan alleen nog
  aan het bladeren bent in plaats van aan het vergelijken.

**Opgelost**

- **Huisnummers als "2_B" staan er nu leesbaar in.** De brondata schrijft samengestelde
  huisnummers met een liggend streepje: `81_83` voor een reeks, `2_B` voor een nummer met een
  letter. Dat stond zo op de kaartjes, op de kaart en in de vergelijking. Nu wordt dat `81-83`
  en `2B`. Het nummer wordt niet ingekort — in Puurs bestaan Begijnhofstraat 3 en 3-5 als twee
  verschillende adressen.

**Wat er niet in zit**

- De GOK-leerlingenkenmerken. Die horen thuis in deze vergelijkingstabel en de bron is al
  gecontroleerd, maar ze komen in een aparte versie — zie [ROADMAP.md](./ROADMAP.md).
- De vergelijking toont geen fiets- of reistijd per adres. Die berekening gebeurt bij één
  school tegelijk in het detailpaneel; vier adressen tegelijk laten uitrekenen is precies de
  belasting waar de gebruikte diensten voor waarschuwen.

---

## 0.5.0 — 29 augustus 2026

**Nieuw**

- **Adressen zonder studieaanbod staan niet meer in de weg.** 50 van de 303 adressen in de
  bron hebben geen enkele studierichting: dat is meestal het administratieve adres van een
  school, terwijl de lessen ergens anders doorgaan. Die staan nu niet meer standaard in de
  lijst, zodat je er niet meer op klikt om vast te stellen dat er niets te zien is.
  Ze verdwijnen niet stiekem: boven de lijst staat hoeveel er verborgen zijn met een knop om
  ze toch te tonen, en in de filterkolom staat een vinkje "Toon ze ook". Dat het aanbod
  ontbreekt, betekent trouwens niet altijd dat er geen les gegeven wordt — vandaar dat je er
  altijd bij kan.

**Details**

- Het filter zit in de link, net als de andere filters (`?zonderaanbod=1`), dus een gedeelde
  zoekopdracht toont bij de ander hetzelfde.
- Het wordt als laatste toegepast, ná alle andere filters. Zo telt "x adressen verborgen"
  alleen wat door dít filter wegvalt, en niet wat een ander filter al had weggenomen.
- Leeg betekent hier: geen enkele school op dat adres heeft een richting. Staat er één school
  mét aanbod, dan blijft het hele adres zichtbaar.

---

## 0.4.0 — 28 augustus 2026

**Nieuw**

- **"Bekijk de rit stap voor stap"** onder het reisadvies in het detailpaneel. Die link opent de
  reisplanner van Transitous met jouw adres, de school en dezelfde aankomsttijd (8u30) al
  ingevuld, zodat je de haltes, de vertrekuren en de alternatieven ziet die niet in het paneel
  passen. De link verschijnt zodra je je eigen adres hebt ingevuld.
- **"Bekijk de fietsroute op de kaart"** doet hetzelfde voor de fiets: die opent de kaart van
  openrouteservice met jouw route erop, inclusief de weg die genomen wordt en het hoogteprofiel.
  Let op: die kaart opent soms sterk ingezoomd en heeft even nodig om naar de hele route uit te
  zoomen; met de knop rechtsboven op de kaart forceer je dat meteen.

**Gewijzigd**

- **De bovenkant van het detailpaneel is opgeruimd.** Adres, telefoon, e-mail en website stonden
  als gewone regels tussen de fiets- en OV-informatie, waardoor je ze moest zoeken. Het adres
  staat nu groot bovenaan met de afstand ernaast, en telefoon, e-mail en website staan daaronder
  in een apart kadertje. Die rijen zijn volledig aanklikbaar: op een telefoon bel je met één tik,
  en de website toont enkel het domein in plaats van een lange URL. De reisinformatie is
  samengebracht onder de kop "Hoe geraak je er?".
- De algemene link naar Transitous in het detailpaneel is vervangen door die dieplink; hij stond
  onderaan de pagina toch al.

---

## 0.3.0 — 27 augustus 2026

De eerste versie met een tag, en de eerste die je met het openbaar vervoer laat rekenen.

**Nieuw**

- **Reistijd met bus of trein** in het detailpaneel, naast de fietstijd die er al stond. Er wordt
  gerekend op aankomst om 8u30 op de eerstvolgende weekdag, dus je ziet een realistische
  schoolrit en niet de dienstregeling van het moment waarop je toevallig zit te zoeken. Het
  resultaat vermeldt het aantal overstappen, de lijnnummers en hoeveel je onderweg stapt, met de
  datum waarvoor gerekend is erbij.
- Ligt de school om de hoek, dan zegt het paneel dat wandelen sneller is in plaats van een
  busrit te zoeken die niet bestaat.
- **De resultatenlijst laadt per 25 scholen**, met een "Toon meer"-knop onderaan. Zonder filters
  stonden er ruim 300 kaartjes tegelijk op de pagina, wat het doorscrollen traag maakte. Het
  aantal resultaten bovenaan blijft het totaal tonen.

**Gewijzigd**

- De footer draagt nu een contactadres, een link naar de broncode en de bronvermelding voor de
  reisadviezen.

**Onder de motorkap**

- De code staat onder de **AGPL-3.0**-licentie en de repository is publiek.
- Reisadviezen komen van [Transitous](https://transitous.org/), een gratis, niet-commerciële
  dienst die de dienstregelingen van De Lijn en NMBS inleest. Er is geen server van ons bij
  betrokken: je browser praat rechtstreeks met hen, en alleen voor de school die je opent.

**Goed om te weten**

- De reistijd houdt geen rekening met schoolvakanties: valt de eerstvolgende weekdag in een
  vakantie, dan zie je de vakantiedienstregeling. De datum staat er daarom altijd bij.

---

De versies hieronder zijn **achteraf gereconstrueerd** uit de git-geschiedenis en dragen geen
tag; het nummeren begon pas bij 0.3.0.

## 0.2.1 — 27 augustus 2026

- Licht, donker of "volg mijn toestel" als weergave, met een schakelaar rechtsboven.
- Nieuw kleurenpalet, getoetst op kleurenblindheid. De finaliteiten kregen er een vormteken bij
  (▲ ◆ ■), zodat kleur nergens het enige onderscheid is.
- De actieve filters staan als wegklikbare labels onder de zoekbalk, met "Alles wissen".
- Het detailpaneel sluit nu ook met Escape.

## 0.2.0 — 27 augustus 2026

- Alle schoolgegevens komen voortaan van de API's van Onderwijs en Vorming, in plaats van uit
  gedownloade bestanden.
- **Het studieaanbod staat in de app**: per graad gegroepeerd, met de finaliteit erbij
  (doorstroom, dubbel, arbeidsmarkt). Je kan erop filteren en vrij zoeken op studierichting.
- Het net is opgesplitst in GO!, Provinciaal, Gemeentelijk en Vrij gesubsidieerd, in plaats van
  alles wat niet GO! of vrij was op één hoop te gooien.

## 0.1.1 — 25 augustus 2026

- Fietsafstand en fietstijd per school in het detailpaneel.

## 0.1.0 — 25 augustus 2026

- De eerste werkende versie: alle middelbare scholen in de provincie Antwerpen, gesorteerd op
  hemelsbrede afstand tot je adres, met filters op net, gemeente en naam, een kaartweergave, een
  detailpaneel per school en een deelbare link die je zoekopdracht onthoudt.
- Scholen die hetzelfde adres delen staan samen op één kaartje in plaats van als losse
  resultaten.
