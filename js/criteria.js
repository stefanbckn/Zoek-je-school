/*
 * De categorieën en criteria van Schoolschrift.
 *
 * Dit bestand bevat enkel instellingen. Pas je hier iets aan, dan volgt de rest van de pagina
 * vanzelf: het invullen, de vergelijking, de afdruk en de controle van een import.
 *
 * Een criterium ziet er zo uit:
 *
 *   { id: 'afstand', label: 'Afstand', type: 'getal', eenheid: 'km', hulp: 'Van thuis tot school' }
 *
 *   id        Unieke naam in de opgeslagen gegevens: kleine letters, cijfers en streepjes.
 *             VERANDER NOOIT het id of het type van een bestaand criterium. Oude antwoorden blijven
 *             dan wel bewaard, maar zijn niet meer te zien.
 *   label     Wat de bezoeker leest. Dit mag je altijd veranderen.
 *   type      tekst, getal, bedrag, tijd, datum, janee, keuze, meerkeuze, tags of score.
 *   hulp      (mag weg) Korte uitleg onder het label.
 *   eenheid   (mag weg) Bij een getal, bijvoorbeeld 'km' of 'min'.
 *   lang      (mag weg) true geeft bij tekst een groot invulvak.
 *   opties    Verplicht bij keuze en meerkeuze: een lijst van { id, label }.
 *             Ook hier: het label mag veranderen, het id niet.
 *   knoppen   (mag weg) true toont een keuze als knoppen naast elkaar in plaats van een lijst.
 *   teltMee   (mag weg) true bij een bedrag dat meetelt in de totale kost per jaar.
 *
 * Toevoegen:   zet een nieuwe regel in de juiste categorie, met een nieuw id.
 * Weghalen:    verwijder de regel. Oude antwoorden blijven bewaard maar zijn onzichtbaar.
 * Volgorde:    verplaats de regels. De volgorde hier is de volgorde op de pagina.
 */

/* Ook een categorie kan een `hulp` hebben: korte uitleg bovenaan bij het invullen. */

/* Kind en ouders kiezen elk apart. Het id 'valt-af' gebruikt js/model.js om een school te verbergen. */
const KEUZES = [
  { id: 'blijft', label: 'Blijft over' },
  { id: 'twijfel', label: 'Twijfel' },
  { id: 'valt-af', label: 'Valt af' },
];

export const CATEGORIEEN = [
  {
    id: 'keuze',
    naam: 'Blijft deze school over?',
    hulp: 'Nog niet op bezoek geweest? Sla dit dan nog even over. Dit is enkel voor jullie zelf: je schrijft je kind hiermee niet in.',
    criteria: [
      { id: 'keuze-kind', label: 'Keuze van het kind', type: 'keuze', knoppen: true, opties: KEUZES },
      { id: 'reden-kind', label: 'Reden van het kind', type: 'tekst', lang: true },
      { id: 'keuze-ouders', label: 'Keuze van de ouders', type: 'keuze', knoppen: true, opties: KEUZES },
      { id: 'reden-ouders', label: 'Reden van de ouders', type: 'tekst', lang: true },
    ],
  },
  {
    id: 'studieaanbod',
    naam: 'Studieaanbod',
    criteria: [
      { id: 'richtingen-1', label: 'Richtingen eerste graad', type: 'tags', hulp: 'Eerste en tweede jaar' },
      { id: 'keuzegedeelte', label: 'Keuzegedeelte', type: 'tags', hulp: 'Bijvoorbeeld Latijn, techniek of sport' },
      { id: 'richtingen-2', label: 'Richtingen tweede graad', type: 'tags', hulp: 'Derde en vierde jaar' },
      { id: 'richtingen-3', label: 'Richtingen derde graad', type: 'tags', hulp: 'Vijfde en zesde jaar' },
      {
        id: 'finaliteit',
        label: 'Finaliteit',
        type: 'meerkeuze',
        hulp: 'Waar de richtingen op voorbereiden: verder studeren, werken of allebei',
        opties: [
          { id: 'doorstroom', label: 'Doorstroom (verder studeren)' },
          { id: 'dubbel', label: 'Dubbel (verder studeren of werken)' },
          { id: 'arbeidsmarkt', label: 'Arbeidsmarkt (gaan werken)' },
        ],
      },
    ],
  },
  {
    id: 'schooldag',
    naam: 'Schooldag',
    criteria: [
      { id: 'beginuur', label: 'Beginuur', type: 'tijd' },
      { id: 'einduur', label: 'Einduur', type: 'tijd', hulp: 'Op een gewone dag' },
      { id: 'woensdag', label: 'Woensdag', type: 'tekst', hulp: 'Bijvoorbeeld: gedaan om 11.50 uur' },
      { id: 'middagpauze', label: 'Middagpauze', type: 'tekst', hulp: 'Bijvoorbeeld: van 12.05 tot 13 uur' },
      { id: 'lesuur', label: 'Duur van een lesuur', type: 'getal', eenheid: 'min' },
      { id: 'opvang', label: 'Opvang of avondstudie', type: 'tekst' },
    ],
  },
  {
    id: 'laptop',
    naam: 'Laptop en digitaal',
    criteria: [
      { id: 'laptop-nodig', label: 'Laptop nodig', type: 'janee' },
      {
        id: 'laptop-systeem',
        label: 'Hoe kom je aan de laptop?',
        type: 'keuze',
        opties: [
          { id: 'kopen', label: 'Kopen' },
          { id: 'huren', label: 'Huren' },
          { id: 'eigen', label: 'Eigen toestel' },
        ],
      },
      { id: 'laptop-merk', label: 'Merk of type laptop', type: 'tekst' },
      { id: 'laptop-prijs', label: 'Prijs van de laptop', type: 'bedrag', hulp: 'De volledige prijs. Telt niet mee in de kost per jaar.' },
      { id: 'laptop-schade', label: 'Wat bij schade aan de laptop?', type: 'tekst' },
      { id: 'platform', label: 'Digitaal platform', type: 'tekst', hulp: 'Waar je punten, taken en berichten vindt' },
      { id: 'gsm', label: 'Gsm-beleid', type: 'tekst' },
    ],
  },
  {
    id: 'kosten',
    naam: 'Kosten per jaar',
    criteria: [
      { id: 'kost-boeken', label: 'Boeken', type: 'bedrag', teltMee: true },
      { id: 'kost-laptop', label: 'Laptop per jaar', type: 'bedrag', teltMee: true, hulp: 'De huur, of de prijs gedeeld door het aantal jaren. Geen laptop? Vul 0 in.' },
      { id: 'kost-uitstappen', label: 'Uitstappen per jaar', type: 'bedrag', teltMee: true },
      { id: 'kost-kledij', label: 'Kledij', type: 'bedrag', teltMee: true, hulp: 'Bijvoorbeeld turnkledij of werkkledij' },
      { id: 'kost-andere', label: 'Andere kosten', type: 'bedrag', teltMee: true },
    ],
  },
  {
    id: 'uitstappen',
    naam: 'Uitstappen',
    criteria: [
      { id: 'daguitstappen', label: 'Daguitstappen', type: 'tekst' },
      { id: 'reizen', label: 'Meerdaagse reizen', type: 'tekst' },
      { id: 'reizen-jaar', label: 'In welk jaar', type: 'tekst', hulp: 'Bijvoorbeeld: in het derde en het zesde jaar' },
      {
        id: 'uitstappen-verplicht',
        label: 'Verplicht of vrijblijvend',
        type: 'keuze',
        opties: [
          { id: 'verplicht', label: 'Verplicht' },
          { id: 'vrijblijvend', label: 'Vrijblijvend' },
        ],
      },
      { id: 'uitstappen-prijs', label: 'Prijs van de uitstappen', type: 'bedrag', hulp: 'Bijvoorbeeld van de grote reis. Telt niet mee in de kost per jaar.' },
    ],
  },
  {
    id: 'begeleiding',
    naam: 'Begeleiding',
    criteria: [
      { id: 'leerlingenbegeleiding', label: 'Leerlingenbegeleiding', type: 'tekst', lang: true },
      { id: 'zorg', label: 'Zorg', type: 'tekst', lang: true, hulp: 'Bijvoorbeeld bij dyslexie, ADHD of autisme' },
      { id: 'huiswerk', label: 'Huiswerkbeleid', type: 'tekst', lang: true },
      { id: 'toetsen', label: 'Toetsen en examens', type: 'tekst', lang: true },
      { id: 'inhaallessen', label: 'Inhaallessen', type: 'tekst', lang: true },
    ],
  },
  {
    id: 'sfeer',
    naam: 'Sfeer en praktisch',
    criteria: [
      { id: 'leerlingen', label: 'Aantal leerlingen', type: 'getal' },
      { id: 'klasgrootte', label: 'Klasgrootte', type: 'tekst', hulp: 'Bijvoorbeeld: 20 tot 24 leerlingen' },
      { id: 'middagactiviteiten', label: 'Middagactiviteiten', type: 'tags' },
      { id: 'eten', label: 'Eten op school', type: 'tekst' },
      { id: 'kledingvoorschriften', label: 'Kledingvoorschriften', type: 'tekst' },
    ],
  },
  {
    id: 'bereikbaarheid',
    naam: 'Bereikbaarheid',
    criteria: [
      { id: 'afstand', label: 'Afstand', type: 'getal', eenheid: 'km' },
      { id: 'reistijd-fiets', label: 'Reistijd met de fiets', type: 'getal', eenheid: 'min' },
      { id: 'reistijd-ov', label: 'Reistijd met openbaar vervoer', type: 'getal', eenheid: 'min' },
      { id: 'route', label: 'Veiligheid van de route', type: 'tekst', lang: true },
    ],
  },
  {
    id: 'inschrijving',
    naam: 'Inschrijving',
    criteria: [
      { id: 'opendeurdag', label: 'Datum opendeurdag', type: 'datum' },
      {
        id: 'aanmelding',
        label: 'Start aanmelding',
        type: 'datum',
        hulp: 'Aanmelden is nog niet hetzelfde als inschrijven. Vraag de school tot wanneer je kunt aanmelden en hoe je daarna inschrijft.',
      },
      {
        id: 'bezoek',
        label: 'Status van het bezoek',
        type: 'keuze',
        opties: [
          { id: 'nog-te-plannen', label: 'Nog te plannen' },
          { id: 'gepland', label: 'Gepland' },
          { id: 'geweest', label: 'Geweest' },
        ],
      },
    ],
  },
  {
    id: 'indruk',
    naam: 'Eigen indruk',
    criteria: [
      { id: 'score-kind', label: 'Score van het kind', type: 'score', hulp: '1 is niet goed, 5 is heel goed' },
      { id: 'score-ouders', label: 'Score van de ouders', type: 'score', hulp: '1 is niet goed, 5 is heel goed' },
      { id: 'pluspunten', label: 'Pluspunten', type: 'tags' },
      { id: 'minpunten', label: 'Minpunten', type: 'tags' },
      { id: 'vragen', label: 'Open vragen', type: 'tekst', lang: true, hulp: 'Wat wil je nog weten?' },
    ],
  },
];

/* In deze categorie komt de rij "Totale kost per jaar". */
export const TOTAAL_IN_CATEGORIE = 'kosten';

/* De kleuren waaruit je per school kiest. De kleurwaarden zelf staan bovenaan in css/stijl.css. */
export const KLEUREN = [
  { id: 'blauw', label: 'Blauw' },
  { id: 'oranje', label: 'Oranje' },
  { id: 'paars', label: 'Paars' },
  { id: 'turkoois', label: 'Turkoois' },
  { id: 'roze', label: 'Roze' },
  { id: 'oker', label: 'Oker' },
];
