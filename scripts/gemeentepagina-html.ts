/**
 * De HTML van één stadspagina. Staat los van de generator zodat de berekening en de tekst
 * niet door elkaar lopen.
 *
 * Vorm en footer zijn overgenomen van uitleg/index.html: dezelfde stylesheet, dezelfde
 * broodkruimels en dezelfde verplichte regels onderaan (broncodelink voor AGPL artikel 13,
 * contactadres als voorwaarde van Transitous). Wijzigt die footer daar, pas hem hier mee aan.
 *
 * Het thema-script en Simple Analytics worden door de plugin `gedeeldeScripts` in
 * vite.config.ts geïnjecteerd, net als bij de andere pagina's. Niet hier bijzetten.
 */
import { huisnummerLabel } from '../src/lib/adres.ts'
import { broodkruimel, gemeenteRef } from './paginakop.ts'
import type { Campus, DatasetMeta } from '../src/types.ts'
import type { Groep, Profiel } from './genereer-gemeentepaginas.ts'
import type { Stad } from './steden.ts'

const SITE = 'https://zoekjeschool.be'

export function pagina(stad: Stad, p: Profiel, meta: DatasetMeta): string {
  const url = `${SITE}/gemeente/${stad.slug}/`
  // Onder de 5 scholen is de eigen lijst te dun om als hoofdlijst te dienen: de buurtlijst wordt
  // dan de hoofdlijst, met de titel die dat ook zegt. Zie buurtHoofdlijst() hieronder en
  // ROADMAP.md, "Van centrumsteden naar alle gemeenten".
  const onder5 = p.aantalScholen < 5
  const titel =
    stad.titel ?? (onder5 ? `Middelbare scholen in de buurt van ${stad.naam}` : `Middelbare scholen in ${stad.naam}`)
  // Het aantal staat enkel in de titel voor zoekmachines, niet in de kop op de pagina. Onder de 5
  // blijft het weg: "(1)" achter "in de buurt van" klopt niet, want daar telt de buurt mee.
  const zoektitel = onder5 ? titel : `${titel} (${p.aantalScholen})`
  const omschrijving = beschrijving(stad, p)

  return `<!doctype html>
<html lang="nl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta name="theme-color" content="#0B5C6E" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(zoektitel)} | Zoek je school</title>
    <meta name="description" content="${esc(omschrijving)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="Zoek je school" />
    <meta property="og:locale" content="nl_BE" />
    <meta property="og:title" content="${esc(titel)}" />
    <meta property="og:description" content="${esc(omschrijving)}" />
    <meta property="og:image" content="${SITE}/og-image-1200x630.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="zoekjeschool.be: welke scholen liggen bij jou in de buurt?" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
${json({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Zoek je school', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: titel, item: url },
  ],
})}
    </script>
    <link rel="stylesheet" href="../../src/index.css" />
  </head>
  <body>
    <!--kop-->
    <div class="mx-auto max-w-3xl px-4 py-8">
${broodkruimel(esc(titel), ref(stad))}

      <article class="mt-4">
        <h1 class="text-2xl font-semibold">${esc(titel)}</h1>
        <p class="mt-3">
          In ${esc(stad.gewest ?? stad.naam)} ${p.aantalScholen === 1 ? 'is er' : 'zijn er'}
          <strong>${p.aantalScholen} ${stad.gewest ? 'Nederlandstalige ' : ''}${woord(p.aantalScholen, 'school', 'scholen')}</strong>
          voor voltijds gewoon secundair onderwijs, verdeeld over
          <strong>${p.adressen.length} ${woord(p.adressen.length, 'adres', 'adressen')}</strong>.
          ${p.aantalScholen === 1 ? 'Ze richt' : 'Samen richten ze'} ${p.aantalRichtingen} verschillende studierichtingen in.
        </p>
        ${taal(stad)}
        ${deelgemeenten(stad, p)}
        ${inhoud(stad, p)}
        <p class="mt-3">
          Deze pagina stopt aan de ${stad.gewest ? 'gewestgrens' : 'gemeentegrens'}, een schoolkeuze niet. In de zoeker vertrek je
          vanaf je eigen adres en bepaal je zelf hoe ver je wil kijken, ook over de grens van
          ${esc(stad.naam)} heen. Je ziet er per school hoe lang de rit duurt met de fiets en
          met het openbaar vervoer.
        </p>
        <!-- Bewust zónder text-sm, in tegenstelling tot de terugweg bovenaan en de doorverwijzing
             onderaan: dit zijn de twee belangrijkste acties van de pagina, en in text-sm stonden
             ze kleiner dan de domeinlinks eronder. Klein is hier voor navigatie, niet voor een
             call to action. -->
        <p class="mt-3">
          <a href="../../?ref=${ref(stad)}" class="inline-flex min-h-11 items-center text-accent underline underline-offset-2">
            Zoek vanaf je eigen adres &rarr;
          </a>
        </p>
        <p>
          <a href="${zoeker(stad, p.gemeenteNamen)}" class="inline-flex min-h-11 items-center text-accent underline underline-offset-2">
            Of open ${esc(stad.naam)} in de zoeker en filter verder &rarr;
          </a>
        </p>

        ${domeinen(stad, p)}
        ${ontbrekend(stad, p)}
        ${kaart(stad, p)}
        ${onder5 ? buurtHoofdlijst(stad, p, titel) : adressen(stad, p)}
        ${netten(p)}
        ${bijzonderheden(stad, p)}
        ${onder5 ? '' : buurt(stad, p)}

        <h2 class="mt-8 text-lg font-semibold">Waar deze cijfers vandaan komen</h2>
        <p class="mt-2 text-sm text-zacht">
          Alle gegevens op deze pagina komen uit de open data van Onderwijs en Vorming, opgehaald
          op ${esc(datum(meta.opgehaaldOp))}${schooljaar(meta.schooljaarAanbod)}.
        </p>
      </article>

      <!-- Zonder text-sm, net als de twee links bovenaan: dit is een volgende stap voor de
           lezer, geen navigatie. Alleen de terugweg helemaal bovenaan blijft klein. -->
      <p class="mt-6">
        <a href="../../uitleg/" class="inline-flex min-h-11 items-center text-accent underline underline-offset-2">
          Wat betekenen 1A, 1B, doorstroom en arbeidsmarkt? &rarr;
        </a>
      </p>

    </div>

${voet()}
  </body>
</html>
`
}

/** De footer, gedeeld met het overzicht op /gemeente/ (gemeenteoverzicht-html.ts). */
export function voet(): string {
  return `    <!-- Beknopte footer, zelfde inhoud en zelfde klassen als uitleg/index.html en
         src/components/Footer.tsx. Buiten de gecentreerde kolom, zodat de streep over de volle
         breedte loopt net als de kopbalk. De broncodelink is de "way to get the source" die
         artikel 13 van de AGPL vraagt en het contactadres is de voorwaarde van Transitous;
         die twee horen op elke pagina. Zie CLAUDE.md. -->
    <footer class="border-t border-rand px-4 py-3 text-xs text-zacht">
      <p>
        Geen officiële bron: de fiche van Onderwijs en Vorming gaat altijd voor. Gegevens over
        scholen en studieaanbod komen van
        <a href="https://www.vlaanderen.be/onderwijs-en-vorming" target="_blank" rel="noreferrer" class="underline"
          >Onderwijs en Vorming</a
        >.
      </p>
      <p class="mt-1">
        <a href="/gemeente/" class="underline underline-offset-2">Scholen per gemeente</a>
      </p>
      <p class="mt-1">
        Vragen of een fout gezien?
        <a href="mailto:info@zoekjeschool.be" class="underline">info@zoekjeschool.be</a> ·
        <a href="https://github.com/stefanbckn/Zoek-je-school" target="_blank" rel="noreferrer" class="underline"
          >Broncode</a
        >
        onder AGPL-3.0 · © 2026 Stefan Bocken
      </p>
    </footer>`
}

/**
 * De tekst onder de titel in Google. Bewust geen uitgelichte schoolnamen: kiezen welke je noemt,
 * is een rangorde, en die maakt deze site niet.
 */
function beschrijving(stad: Stad, p: Profiel): string {
  const een = p.aantalScholen === 1
  const soort =
    (stad.gewest ? 'Nederlandstalige ' : '') + (een ? 'middelbare school' : 'middelbare scholen')
  const richtingen = `${p.aantalRichtingen} ${woord(p.aantalRichtingen, 'studierichting', 'studierichtingen')}`
  return (
    `${p.aantalScholen} ${soort} in ${stad.naam}, ${een ? 'met' : 'samen goed voor'} ${richtingen}. ` +
    (een
      ? 'Vergelijk met scholen in de buurt en zie de afstand vanaf je adres.'
      : 'Vergelijk hun aanbod en net, en zie de afstand vanaf je adres.')
  )
}

/**
 * De dataset noemt elke postcode apart, dus "Brugge" bevat ook Sint-Andries en Zeebrugge. Wie
 * die namen in de adreslijst ziet staan zonder uitleg, denkt dat de pagina te ver kijkt.
 */
function deelgemeenten(stad: Stad, p: Profiel): string {
  // Met groepen noemt de inhoudsopgave ze al, met een link erbij.
  if (p.groepen.length > 0) return ''
  const andere = p.gemeenteNamen.filter((n) => n !== stad.naam)
  if (andere.length === 0) return ''
  return `
        <p class="mt-3">
          De hele gemeente telt mee, dus ook ${lijst(andere)}.
        </p>`
}

/**
 * De dataset is het onderwijs van de Vlaamse Gemeenschap. In Vlaanderen is dat zo goed als
 * alles, in Brussel maar een deel: daar moet de pagina het zeggen, anders lijkt de lijst
 * volledig.
 */
function taal(stad: Stad): string {
  if (!stad.gewest) return ''
  return `
        <p class="mt-3">
          Deze site toont het onderwijs van de Vlaamse Gemeenschap, dus enkel de
          Nederlandstalige scholen. De Franstalige scholen in ${esc(stad.naam)} staan er niet op.
        </p>`
}

/** De inhoudsopgave boven de pagina: per district of gemeente een ankerlink naar de adressen. */
function inhoud(stad: Stad, p: Profiel): string {
  const g = stad.groepen
  if (!g || p.groepen.length === 0) return ''
  const zonder =
    p.delenZonderSchool.length === 0
      ? ''
      : `
        <p class="mt-3">
          In ${lijst(p.delenZonderSchool)} staat geen${stad.gewest ? ' Nederlandstalige' : ''}
          middelbare school.
        </p>`
  return `
        <p class="mt-3">
          De scholen liggen in ${p.groepen.length} ${woord(p.groepen.length, g.woord, g.meervoud)}.
          Kies er een om meteen naar de adressen daar te gaan:
        </p>
        <ul class="mt-2 flex flex-wrap gap-x-4">
${p.groepen
  .map(
    (gr) => `          <li>
            <a href="#${gr.anker}" class="inline-flex min-h-11 items-center text-accent underline underline-offset-2"
              >${esc(gr.naam)}</a
            >
            <span class="text-zacht">· ${gr.adressen.length}</span>
          </li>`,
  )
  .join('\n')}
        </ul>${zonder}`
}

function domeinen(stad: Stad, p: Profiel): string {
  return `
        <h2 class="mt-8 text-lg font-semibold">Welke studiedomeinen vind je in ${esc(stad.naam)}?</h2>
        <p class="mt-2 text-sm text-zacht">
          Hier zie je de studiedomeinen en op hoeveel adressen je ze kan volgen. Klik een domein
          aan om die adressen in de zoeker te openen.
        </p>
        <ul class="mt-3 space-y-1">
${p.domeinen
  .map(
    (d) => `          <li>
            <a href="${zoeker(stad, p.gemeenteNamen, { domein: d.code })}" class="text-accent underline underline-offset-2"
              >${esc(d.label)}</a
            >
            <span class="text-zacht">· ${d.adressen} ${woord(d.adressen, 'adres', 'adressen')}</span>
          </li>`,
  )
  .join('\n')}
        </ul>`
}

function ontbrekend(stad: Stad, p: Profiel): string {
  if (p.ontbrekend.length === 0) {
    return `
        <h2 class="mt-8 text-lg font-semibold">Wat vind je hier niet?</h2>
        <p class="mt-2">
          Niets: elk studiedomein is in ${esc(stad.naam)} te vinden. Dat is niet in elke stad zo,
          dus wie hier zoekt hoeft voor een domein niet verder te kijken.
        </p>`
  }
  return `
        <h2 class="mt-8 text-lg font-semibold">Wat vind je hier niet?</h2>
        <p class="mt-2">
          ${esc(stad.naam)} heeft geen aanbod in
          ${lijst(p.ontbrekend.map((o) => o.label))}. Waar dat wel kan, dichtst bij het midden van
          ${stad.gewest ? 'het gewest' : 'de stad'} gerekend in vogelvlucht:
        </p>
        <ul class="mt-3 space-y-1">
${p.ontbrekend
  .map((o) => {
    if (o.dichtstbij === null) {
      return `          <li>${esc(o.label)}: <span class="text-zacht">nergens anders in de dataset gevonden</span></li>`
    }
    return `          <li>
            ${esc(o.label)}:
            <a href="${zoeker(stad, [o.dichtstbij.gemeente], { domein: o.code })}" class="text-accent underline underline-offset-2"
              >${esc(o.dichtstbij.gemeente)}</a
            >
            <span class="text-zacht">· ${km(o.dichtstbij.km)} in vogelvlucht</span>
          </li>`
  })
  .join('\n')}
        </ul>`
}

function adressen(stad: Stad, p: Profiel): string {
  const binnen = stad.gewest ? 'in het gewest' : 'in de stad'
  const g = stad.groepen
  const uitleg = `
        <p class="mt-2 text-sm text-zacht">
          ${g ? `Per ${esc(g.woord)}, en daarbinnen op` : 'Op'} alfabetische volgorde van de
          straatnaam. Meerdere scholen op één adres komt vaak voor: ze delen dan een campus. Een
          school met meer dan één adres ${binnen} staat er ook meer dan één keer.
        </p>`
  if (!g || p.groepen.length === 0) {
    return `
        <h2 class="mt-8 text-lg font-semibold">De scholen in ${esc(stad.naam)}, per adres</h2>${uitleg}
${adreslijst(stad, p, p.adressen)}`
  }
  return `
        <h2 class="mt-8 text-lg font-semibold">De scholen in ${esc(stad.naam)}, per ${esc(g.woord)}</h2>${uitleg}
${p.groepen.map((gr) => groep(stad, p, gr)).join('\n')}`
}

/**
 * Eén district of gemeente. De link naar de zoeker filtert enkel op de plaatsnamen van die
 * groep, niet op de hele stad: wie in Deurne woont, wil Deurne zien.
 *
 * De kop is een balk die bovenaan blijft plakken zolang je in die groep scrolt. Een gewone
 * tussenkop viel weg tussen de straatnamen: wie snel scrolde, zag niet waar de ene gemeente
 * ophield en de volgende begon. Omdat elke groep een eigen <section> is, duwt de volgende
 * balk de vorige weg in plaats van eroverheen te schuiven.
 */
function groep(stad: Stad, p: Profiel, gr: Groep): string {
  return `
        <section id="${gr.anker}" class="mt-8 scroll-mt-2" aria-labelledby="${gr.anker}-kop">
          <!-- De naam als pil in het groen van de kopbalk: tussen de straatnamen moet hij ook
               bij snel scrollen opvallen. Keuze van de gebruiker, 22/09/2026.
               Bewust bg-accent en niet bg-kop: in het lichte thema zijn die gelijk, maar in het
               donkere is de kopbalk bijna zwart en viel de pil weg tegen de achtergrond. -->
          <div class="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-rand bg-grond px-4 py-2">
            <h3 id="${gr.anker}-kop" class="flex flex-wrap items-center gap-x-2">
              <span class="rounded-full bg-accent px-3 py-1 text-base font-semibold text-accent-inkt">${esc(gr.naam)}</span>
              <span class="text-sm font-normal text-zacht">${gr.adressen.length} ${woord(gr.adressen.length, 'adres', 'adressen')}</span>
            </h3>
            <a href="${zoeker(stad, gr.gemeenteNamen)}" class="text-sm text-accent underline underline-offset-2"
              >open ${esc(gr.naam)} in de zoeker</a
            >
          </div>
${adreslijst(stad, p, gr.adressen)}
        </section>`
}

function adreslijst(stad: Stad, p: Profiel, lijst: Campus[]): string {
  return `        <ul class="mt-3 space-y-4">
${lijst
  .map(
    (c) => `          <li>
            <p class="font-medium">${esc(adresRegel(c))}</p>
            <p class="text-sm text-zacht">${esc(c.postcode)} ${esc(c.gemeente)}</p>
            <!-- Bewust text-sm, ook al staan de domein- en buurgemeentelinks op de gewone
                 maat. Dit zijn er tientallen onder elkaar; op volle grootte roepen ze te hard
                 en verdwijnt de straatnaam als kop. Keuze van de gebruiker, 21/09/2026. -->
            <ul class="mt-1 space-y-1 text-sm">
${(p.regelsPerAdres.get(c.id) ?? [])
  .map(
    (s) => `              <li>
                <a href="${zoeker(stad, p.gemeenteNamen, { q: s.naam })}" class="text-accent underline underline-offset-2"
                  >${esc(s.naam)}</a
                >
                <span class="text-zacht">· ${esc(s.net)}</span>
              </li>`,
  )
  .join('\n')}
            </ul>
          </li>`,
  )
  .join('\n')}
        </ul>`
}

/**
 * De kaart zelf staat in src/gemeentekaart.ts; hier komt enkel de container, de data en het
 * scripttag. Het JSON-blok wordt niet uitgevoerd, dus de CSP blijft ongemoeid. `</` moet er
 * wel uit: anders sluit een schoolnaam met die tekens het script vroegtijdig af.
 */
function kaart(stad: Stad, p: Profiel): string {
  const punten = p.adressen
    .filter((c) => c.lat !== null && c.lon !== null)
    .map((c) => ({
      lat: c.lat as number,
      lon: c.lon as number,
      adres: adresRegel(c),
      plaats: `${c.postcode} ${c.gemeente}`,
      scholen: (p.regelsPerAdres.get(c.id) ?? []).map((s) => ({
        naam: s.naam,
        net: s.net,
        href: zoeker(stad, p.gemeenteNamen, { q: s.naam }),
      })),
    }))
  if (punten.length === 0) return ''

  const zonderLocatie = p.adressen.length - punten.length
  return `
        <h2 class="mt-8 text-lg font-semibold">${esc(stad.naam)} op de kaart</h2>
        <p class="mt-2 text-sm text-zacht">
          Elke speld is één adres; klik erop voor de scholen die er staan. Liggen er meerdere
          dicht bij elkaar, dan zie je eerst een bol met hun aantal. Klik die aan om in te
          zoomen.${
            zonderLocatie > 0
              ? ` ${zonderLocatie} ${woord(zonderLocatie, 'adres staat', 'adressen staan')} er niet op: de bron geeft er geen coördinaten voor.`
              : ''
          }
          De volledige lijst staat eronder.
        </p>
        <div id="kaart" class="mt-3 h-96 w-full rounded-lg border border-rand" role="application" aria-label="Kaart met de adressen in ${esc(stad.naam)}"></div>
        <script type="application/json" id="kaartdata">${JSON.stringify(punten).replace(/</g, '\\u003c')}</script>
        <script type="module" src="../../src/gemeentekaart.ts"></script>`
}

/** Straat plus huisnummer zoals het hoort: de bron schrijft `46_A`, een mens leest `46A`. */
function adresRegel(c: Campus): string {
  return `${c.straat} ${huisnummerLabel(c.huisnummer)}`
}

function netten(p: Profiel): string {
  return `
        <h2 class="mt-8 text-lg font-semibold">Welke netten zijn er?</h2>
        <ul class="mt-3 space-y-1">
${p.netten
  .map(
    (n) =>
      `          <li>${esc(n.net)} <span class="text-zacht">· ${n.scholen} ${woord(n.scholen, 'school', 'scholen')}</span></li>`,
  )
  .join('\n')}
        </ul>`
}

function bijzonderheden(stad: Stad, p: Profiel): string {
  const regels: string[] = []
  if (p.okanAdressen > 0) {
    regels.push(
      `Er is een onthaaljaar voor anderstalige nieuwkomers (OKAN) op ${p.okanAdressen} ${woord(p.okanAdressen, 'adres', 'adressen')}.`,
    )
  } else {
    regels.push('Er is geen onthaaljaar voor anderstalige nieuwkomers (OKAN).')
  }
  if (p.duaalRichtingen > 0) {
    regels.push(
      `${p.duaalRichtingen} ${woord(p.duaalRichtingen, 'studierichting', 'studierichtingen')} ${woord(p.duaalRichtingen, 'wordt', 'worden')} duaal aangeboden: leren op school en op de werkvloer.`,
    )
  } else {
    regels.push('Er is geen duaal aanbod: leren op de werkvloer kan hier niet.')
  }
  return `
        <h2 class="mt-8 text-lg font-semibold">Verder in ${esc(stad.naam)}</h2>
        <ul class="mt-3 list-disc space-y-1 pl-5">
${regels.map((r) => `          <li>${r}</li>`).join('\n')}
        </ul>`
}

function buurt(stad: Stad, p: Profiel): string {
  if (p.buurgemeenten.length === 0) {
    return `
        <h2 class="mt-8 text-lg font-semibold">In de buurt</h2>
        <p class="mt-2">
          Binnen tien kilometer van ${esc(stad.naam)} ligt geen andere gemeente met een middelbare
          school in de dataset.
        </p>`
  }
  return `
        <h2 class="mt-8 text-lg font-semibold">In de buurt van ${esc(stad.naam)}</h2>
        <p class="mt-2 text-sm text-zacht">
          Gemeenten met middelbare scholen binnen tien kilometer, in vogelvlucht gerekend vanaf
          het midden van ${stad.gewest ? 'het gewest' : 'de stad'}. Een gemeentegrens zegt weinig over hoe ver fietsen het is.
        </p>${buurgemeentenLijst(p)}`
}

/**
 * Onder de 5 scholen (ROADMAP.md, "Van centrumsteden naar alle gemeenten"): de buurtlijst wordt
 * de hoofdlijst, met de eigen school(en) er gewoon tussen. Verschijnt op de plek waar
 * `adressen()` anders zou staan; de losse "In de buurt"-sectie onderaan (`buurt()`) vervalt dan
 * in `pagina()`, want die stond hier al.
 *
 * Geen regel-per-regel sortering op afstand: de eigen adressen staan in hun eigen blokje, direct
 * gevolgd door dezelfde buurtlijst-opmaak als `buurt()`. Dat volstaat om "ertussen" te lezen
 * zonder dat `buurgemeenten()` per buurgemeente echte adresrijen zou moeten teruggeven in plaats
 * van enkel aantallen — gekozen met de gebruiker op 23/09/2026.
 */
function buurtHoofdlijst(stad: Stad, p: Profiel, titel: string): string {
  const eigen = `
        <h3 class="mt-4 font-semibold">In ${esc(stad.naam)} zelf</h3>
${adreslijst(stad, p, p.adressen)}`
  if (p.buurgemeenten.length === 0) {
    return `
        <h2 class="mt-8 text-lg font-semibold">${esc(titel)}</h2>
        <p class="mt-2 text-sm text-zacht">
          Binnen tien kilometer van ${esc(stad.naam)} ligt geen andere gemeente met een middelbare
          school in de dataset. Op alfabetische volgorde van de straatnaam.
        </p>${eigen}`
  }
  return `
        <h2 class="mt-8 text-lg font-semibold">${esc(titel)}</h2>
        <p class="mt-2 text-sm text-zacht">
          Eerst de scholen in ${esc(stad.naam)} zelf, op alfabetische volgorde van de straatnaam.
          Daaronder gemeenten met middelbare scholen binnen tien kilometer, in vogelvlucht
          gerekend vanaf het midden van ${esc(stad.naam)}.
        </p>${eigen}
        <h3 class="mt-4 font-semibold">In de buurt</h3>${buurgemeentenLijst(p)}`
}

function buurgemeentenLijst(p: Profiel): string {
  return `
        <ul class="mt-3 space-y-1">
${p.buurgemeenten
  .map(
    (b) => `          <li>
            <a href="../${b.slug}/" class="text-accent underline underline-offset-2"
              >${esc(b.naam)}</a
            >
            <span class="text-zacht">· ${b.adressen} ${woord(b.adressen, 'adres', 'adressen')} · ${km(b.km)}</span>
          </li>`,
  )
  .join('\n')}
        </ul>`
}

/** Dieplink naar de zoeker. `straal=alles` want zonder vertrekpunt heeft een straal geen zin. */
function zoeker(stad: Stad, namen: string[], extra: { domein?: string; q?: string } = {}): string {
  const params = new URLSearchParams()
  // De zoeker filtert op de plaatsnaam uit `gemeente`, niet op niscode. Voor een stad met
  // deelgemeenten zijn dat er dus meerdere.
  params.set('gemeenten', namen.join(','))
  params.set('straal', 'alles')
  if (extra.domein) params.set('domein', extra.domein)
  if (extra.q) params.set('q', extra.q)
  params.set('ref', ref(stad))
  return `../../?${params.toString()}`
}

/**
 * De bron voor Simple Analytics: staat `ref` in de URL, dan toont het dashboard die in plaats
 * van de vorige pagina. Zo zie je per gemeentepagina hoeveel bezoekers ze naar de zoeker
 * stuurt. Herkent geen bezoeker, enkel de pagina. De zoeker laat de parameter vallen bij de
 * eerste filterwijziging (useSearchState.ts kent hem niet), dus een gedeelde link draagt hem
 * zelden verder.
 */
function ref(stad: Stad): string {
  return gemeenteRef(stad.slug)
}

/** Leeg als de bron geen schooljaar meegaf: liever niets dan een verzonnen jaartal. */
function schooljaar(jaar: number | null): string {
  return jaar === null ? '' : ` voor het schooljaar ${jaar}-${jaar + 1}`
}

export function woord(n: number, enkelvoud: string, meervoud: string): string {
  return n === 1 ? enkelvoud : meervoud
}

function lijst(items: string[]): string {
  const veilig = items.map(esc)
  if (veilig.length === 1) return veilig[0]
  return `${veilig.slice(0, -1).join(', ')} en ${veilig[veilig.length - 1]}`
}

function km(n: number): string {
  return `${n.toFixed(1).replace('.', ',')} km`
}

function datum(iso: string): string {
  return new Date(iso).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function json(waarde: unknown): string {
  return JSON.stringify(waarde, null, 2)
    .split('\n')
    .map((r) => `      ${r}`)
    .join('\n')
}

export function esc(waarde: string): string {
  return waarde
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
