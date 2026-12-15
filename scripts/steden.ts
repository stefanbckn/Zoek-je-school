/**
 * De centrumsteden en andere uitzonderingen die een eigen, handgeschreven pagina-entry krijgen.
 *
 * Sinds v2.12.0 is dit niet meer de volledige lijst van gemeentepagina's: `STEDEN` is er nog
 * enkel voor gevallen die iets bijzonders nodig hebben (eigen tekst of gewicht, `groepen`, een
 * afwijkende `titel`). Alle overige niscodes met minstens één school komen uit
 * `scripts/gemeenten-afgeleid.ts`, dat ze rechtstreeks uit `vestigingen.json` afleidt. Dat kon
 * pas zodra elke pagina zelf al genoeg zei (de domein/net/OKAN-cijfers, en sinds v2.12.0 ook de
 * `<5 scholen`-opbouw) om geen doorway page te zijn — zie ROADMAP.md, "Van centrumsteden naar
 * alle gemeenten".
 *
 * Een stad wordt aangeduid met haar **niscode**, niet met de naam uit het veld `gemeente`.
 * Dat veld draagt de plaatsnaam van de postcode, niet de gemeente: Brugge staat er als
 * Assebroek, Brugge, Sint-Andries, Sint-Kruis, Sint-Michiels en Zeebrugge, en Antwerpen als
 * negen districten. Op naam filteren gaf dus een pagina die Sint-Andries als *buurgemeente*
 * van Brugge opvoerde. De niscode groepeert ze wel correct, en volgt ook de fusies van
 * 1 januari 2025 (Borsbeek zit in 11002 bij Antwerpen).
 */
export interface Stad {
  /** Laatste stuk van de URL: /gemeente/<slug>/ */
  slug: string
  /** Zoals de stad in lopende tekst heet. */
  naam: string
  /**
   * De NIS-code van de gemeente, of het begin ervan. Een volledige code (vijf cijfers) is één
   * gemeente met al haar deelgemeenten en districten. '21' is het hele Brussels Hoofdstedelijk
   * Gewest: alle negentien gemeenten daar hebben een code die met 21 begint. Zo komt een
   * nieuwe school in een Brusselse gemeente vanzelf op de pagina, zonder dat deze lijst moet
   * volgen.
   */
  niscode: string
  /** De h1 en de paginatitel, als die afwijkt van "Middelbare scholen in <naam>". */
  titel?: string
  /**
   * Voor een gebied met meer dan één gemeente: hoe het in een volle zin heet ("het Brussels
   * Hoofdstedelijk Gewest"). Dan spreekt de pagina van een gewest in plaats van een gemeente.
   */
  gewest?: string
  /**
   * Zet de adreslijst in groepen, met een inhoudsopgave bovenaan. Nodig vanaf een honderdtal
   * adressen: één alfabetische lijst op straatnaam is dan niet meer te overzien.
   *
   * - `district`: per plaatsnaam uit het veld `gemeente`. In Antwerpen valt dat samen met de
   *   districten (Berchem, Deurne, ...).
   * - `gemeente`: per niscode. Nodig voor Brussel, waar Laken een plaatsnaam is maar bij de
   *   stad Brussel hoort.
   */
  groepen?: {
    per: 'district' | 'gemeente'
    /** Het woord in de tekst: "district" of "gemeente". */
    woord: string
    meervoud: string
    /** Naam van een groep met meer dan één plaatsnaam, op niscode. Zonder naam: een fout. */
    namen?: Record<string, string>
    /**
     * Alle delen van het gebied, zodat de pagina ook kan zeggen waar géén school staat. Enkel
     * namen: een deel zonder school heeft geen niscode in de dataset om tegen te controleren.
     */
    alle?: string[]
  }
}

/**
 * De grote steden met een eigen entry: Antwerpen, Gent, Brussel en elf centrumsteden. Vilvoorde,
 * ook een centrumstad, staat hier niet bij: dat heeft niets bijzonders nodig en krijgt zijn
 * pagina uit scripts/gemeenten-afgeleid.ts. Apart geëxporteerd omdat de statische inhoud van de
 * startpagina naar deze steden linkt (zie scripts/statische-homepage.ts).
 */
export const CENTRUMSTEDEN: Stad[] = [
  { slug: 'aalst', naam: 'Aalst', niscode: '41002' },
  { slug: 'brugge', naam: 'Brugge', niscode: '31005' },
  { slug: 'genk', naam: 'Genk', niscode: '71016' },
  { slug: 'gent', naam: 'Gent', niscode: '44021' },
  { slug: 'hasselt', naam: 'Hasselt', niscode: '71072' },
  { slug: 'kortrijk', naam: 'Kortrijk', niscode: '34022' },
  { slug: 'leuven', naam: 'Leuven', niscode: '24062' },
  { slug: 'mechelen', naam: 'Mechelen', niscode: '12025' },
  { slug: 'oostende', naam: 'Oostende', niscode: '35013' },
  { slug: 'roeselare', naam: 'Roeselare', niscode: '36015' },
  { slug: 'sint-niklaas', naam: 'Sint-Niklaas', niscode: '46021' },
  { slug: 'turnhout', naam: 'Turnhout', niscode: '13040' },
  {
    slug: 'antwerpen',
    naam: 'Antwerpen',
    niscode: '11002',
    groepen: { per: 'district', woord: 'district', meervoud: 'districten' },
  },
  {
    slug: 'brussel',
    naam: 'Brussel',
    niscode: '21',
    // De dataset bevat enkel het onderwijs van de Vlaamse Gemeenschap. "Nederlandstalig" in
    // de titel is dus geen versiering: zonder dat woord belooft de pagina alle scholen van
    // Brussel en toont ze er maar een deel van. Het is ook hoe ouders het zelf intikken.
    titel: 'Nederlandstalige middelbare scholen in Brussel',
    gewest: 'het Brussels Hoofdstedelijk Gewest',
    groepen: {
      per: 'gemeente',
      woord: 'gemeente',
      meervoud: 'gemeenten',
      // 21004 draagt de plaatsnamen Brussel en Laken.
      namen: { '21004': 'Brussel-stad' },
      // Nederlandse namen, nagekeken op 22/09/2026: vijftien staan zo in de dataset, de vier
      // zonder school (Sint-Gillis, Sint-Joost-ten-Node, Watermaal-Bosvoorde en
      // Sint-Lambrechts-Woluwe) op de Franstalige Wikipedia-lijst van de gemeenten.
      alle: [
        'Anderlecht',
        'Brussel-stad',
        'Elsene',
        'Etterbeek',
        'Evere',
        'Ganshoren',
        'Jette',
        'Koekelberg',
        'Oudergem',
        'Schaarbeek',
        'Sint-Agatha-Berchem',
        'Sint-Gillis',
        'Sint-Jans-Molenbeek',
        'Sint-Joost-ten-Node',
        'Sint-Lambrechts-Woluwe',
        'Sint-Pieters-Woluwe',
        'Ukkel',
        'Vorst',
        'Watermaal-Bosvoorde',
      ],
    },
  },
]

const FUSIEGEMEENTEN: Stad[] = [
  // Zes fusiegemeenten van 1 januari 2025 waar de meerderheidsregel in
  // scripts/gemeenten-afgeleid.ts de verkeerde naam zou kiezen: `Campus.gemeente` is per
  // definitie de deelgemeente die de school opgeeft (bv. "Bilzen" en "Hoeselt" apart), niet de
  // nieuwe officiële samengestelde naam. Geen fout in de bron, dus deze overrides zijn blijvend;
  // zie "Gemeentenaam" in docs/onderzoek/databronnen.md. Nagekeken tegen Statbel en de Wikipedia-lijst van fusiegemeenten op
  // 23/09/2026; de niscodes zijn ongewijzigd door de fusie. Twee andere fusies met een nieuwe
  // niscode (Pajottegem 23106, Wingene 37021) hebben op die datum geen school met aanbod en
  // krijgen dus sowieso geen pagina — geen override nodig. Hasselt (fusie met Kortessem) en
  // Antwerpen (fusie met Borsbeek) hielden hun naam en stonden al hierboven.
  { slug: 'bilzen-hoeselt', naam: 'Bilzen-Hoeselt', niscode: '73110' },
  { slug: 'tongeren-borgloon', naam: 'Tongeren-Borgloon', niscode: '73111' },
  { slug: 'merelbeke-melle', naam: 'Merelbeke-Melle', niscode: '44088' },
  { slug: 'nazareth-de-pinte', naam: 'Nazareth-De Pinte', niscode: '44086' },
  { slug: 'tessenderlo-ham', naam: 'Tessenderlo-Ham', niscode: '71071' },
  {
    slug: 'beveren-kruibeke-zwijndrecht',
    naam: 'Beveren-Kruibeke-Zwijndrecht',
    niscode: '46030',
  },
]

export const STEDEN: Stad[] = [...CENTRUMSTEDEN, ...FUSIEGEMEENTEN]

/** Hoort een adres met deze niscode bij de stad? Zie `Stad.niscode` voor het prefix. */
export function hoortBij(stad: Stad, niscode: string): boolean {
  return niscode.startsWith(stad.niscode)
}

/** Waar de gegenereerde pagina's terechtkomen, relatief aan de projectwortel. */
export const UITVOERMAP = 'gemeente'

/** Het pad waarop een stad live staat, met sluitende schuine streep. */
export function stadPad(stad: Stad): string {
  return `/${UITVOERMAP}/${stad.slug}/`
}

/**
 * "Sint-Jans-Molenbeek" wordt "sint-jans-molenbeek": leesbaar in de adresbalk. Gebruikt voor
 * zowel de ankerlinks binnen een gegroepeerde pagina (`scripts/genereer-gemeentepaginas.ts`) als
 * de slug van een afgeleide gemeentepagina (`scripts/gemeenten-afgeleid.ts`) — één functie, zodat
 * die twee nooit uit elkaar kunnen lopen.
 */
export function anker(naam: string): string {
  return naam
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Twee gemeenten die tot dezelfde slug herleiden (bv. de commune Brussel-stad tegenover het
 * Brussels gewest, dat nu al de slug "brussel" draagt) zouden zonder deze controle stilzwijgend
 * elkaars `gemeente/<slug>/index.html` overschrijven — de laatste in de lijst wint, zonder
 * foutmelding. Harde fout in plaats daarvan, dezelfde reden als bij `heeftAanbod` en de
 * onbekende groepsnaam hierboven.
 */
export function controleerSlugs(stedenAlles: Stad[]): void {
  const perSlug = new Map<string, Stad[]>()
  for (const stad of stedenAlles) {
    perSlug.set(stad.slug, [...(perSlug.get(stad.slug) ?? []), stad])
  }
  const botsingen = [...perSlug.values()].filter((lijst) => lijst.length > 1)
  if (botsingen.length > 0) {
    throw new Error(
      'Twee gemeenten delen dezelfde slug:\n' +
        botsingen
          .map(
            (lijst) =>
              `  ${lijst[0].slug}: ${lijst.map((s) => `${s.naam} (${s.niscode})`).join(', ')}`,
          )
          .join('\n') +
        '\nGeef één van beide een eigen entry met titel in scripts/steden.ts.',
    )
  }
}
