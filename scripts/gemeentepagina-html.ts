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
import { DOMEIN_OVERSCHRIJDEND } from '../src/lib/domein.ts'
import {
  JAARKEUZES,
  adressenTekst,
  kmTekst,
  leerjarenTekst,
  rang,
  volledigeTekst,
  watTekst,
} from '../src/lib/leerjaren.ts'
import { NET_CHIP, NET_STYLES, NET_UITLEG } from '../src/lib/net.ts'
import { broodkruimel, gemeenteRef } from './paginakop.ts'
import type { Campus, DatasetMeta, Net } from '../src/types.ts'
import type { Groep, Profiel, Schoolregel } from './genereer-gemeentepaginas.ts'
import type { Stad } from './steden.ts'

const SITE = 'https://zoekjeschool.be'
const LINK = 'text-accent underline underline-offset-2'
const H2 = 'text-[1.375rem] font-bold leading-tight tracking-tight'

export function pagina(stad: Stad, p: Profiel, meta: DatasetMeta): string {
  const url = `${SITE}/gemeente/${stad.slug}/`
  const titel = stad.titel ?? `Middelbare scholen in ${stad.naam}`
  // Het aantal staat enkel in de titel voor zoekmachines, niet in de kop op de pagina. Onder de 5
  // blijft het weg: "(1)" nodigt niet uit, en de pagina toont dan vooral ook de buurt.
  const zoektitel = p.aantalScholen < 5 ? titel : `${titel} (${p.aantalScholen})`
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
    <div class="mx-auto max-w-[1080px] px-4 pt-6 pb-16">
${broodkruimel(esc(titel), ref(stad))}

      <article>
        <header class="mt-4 grid gap-6 md:grid-cols-[1fr_auto] md:items-end md:gap-12">
          <div class="max-w-[34rem]">
            <h1 class="text-2xl font-extrabold tracking-tight">${esc(titel)}</h1>
            <p class="mt-2.5">${intro(stad, p)}</p>${taal(stad)}${deelgemeenten(stad, p)}
          </div>
          <div>
            <a href="../../?ref=${ref(stad)}" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-accent px-5 font-bold text-accent-inkt">Zoek vanaf je eigen adres</a>
            <p class="mt-1.5 max-w-80 text-sm text-zacht">
              Je ziet dan ook scholen buiten ${esc(stad.naam)}, met de afstand en de reistijd.
            </p>
          </div>
        </header>
${scholen(stad, p)}
${buurt(stad, p)}
${domeinen(stad, p)}
${weten(stad, p, meta)}
      </article>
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

/** De ene zin onder de titel. Het aantal adressen valt weg waar het niets toevoegt. */
function intro(stad: Stad, p: Profiel): string {
  const soort = `${stad.gewest ? 'Nederlandstalige ' : ''}${woord(p.aantalScholen, 'school', 'scholen')}`
  const kern = `${esc(stad.naam)} telt ${p.aantalScholen} ${soort}`
  if (p.aantalScholen < 5) {
    const jaren = `${p.aantalScholen === 1 ? 'Je ziet' : 'Bij elke school zie je'} welke jaren je er kan volgen`
    return p.buurgemeenten.length > 0
      ? `${kern}. ${jaren}, en daaronder waar je in de buurt nog terechtkan.`
      : `${kern}. ${jaren}.`
  }
  return `${kern} op ${adressenTekst(p.adressen.length)}. Bij elke school zie je welke jaren je er kan volgen.`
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
            <p class="mt-2.5">De hele gemeente telt mee, dus ook ${lijst(andere)}.</p>`
}

/**
 * De dataset is het onderwijs van de Vlaamse Gemeenschap. In Vlaanderen is dat zo goed als
 * alles, in Brussel maar een deel: daar moet de pagina het zeggen, anders lijkt de lijst
 * volledig.
 */
function taal(stad: Stad): string {
  if (!stad.gewest) return ''
  return `
            <p class="mt-2.5">
              Deze site toont het onderwijs van de Vlaamse Gemeenschap. De Franstalige scholen in
              ${esc(stad.naam)} staan er dus niet op.
            </p>`
}

/**
 * De jaarkeuze, de scholen per adres en de kaart.
 *
 * Zonder JavaScript staat de volledige lijst er gewoon, en verdwijnt de keuze: `noscript:` van
 * Tailwind is de mediaquery `scripting: none`. src/gemeentejaar.ts verbergt wat niet past, aan
 * de hand van de data-attributen hieronder.
 */
function scholen(stad: Stad, p: Profiel): string {
  const g = stad.groepen
  const volgorde = g ? `per ${g.woord} en dan op alfabet van de straat` : 'op alfabet van de straat'
  const n = p.adressen.length
  const stand = n === 1 ? '1 adres.' : `Alle ${adressenTekst(n)}, ${volgorde}.`
  const kaartje = kaart(stad, p)
  return `
        <section class="mt-12">
          <div class="flex flex-wrap items-center gap-x-5 gap-y-3 noscript:hidden">
            <h2 id="jaarkeuze-kop" class="${H2}">Voor welk jaar zoek je?</h2>
            <div data-jaarkeuze role="group" aria-labelledby="jaarkeuze-kop" class="flex w-full overflow-hidden rounded-lg border border-accent sm:w-auto">
${JAARKEUZES.map(
  (k) =>
    `              <button type="button" data-kies="${k}" aria-pressed="${k === 0}" class="min-h-11 flex-1 cursor-pointer border-l border-accent bg-kaart px-1 text-sm font-semibold whitespace-nowrap text-accent first:border-l-0 focus-visible:-outline-offset-4 aria-pressed:bg-accent aria-pressed:text-accent-inkt sm:px-3.5">${k === 0 ? 'Alle jaren' : `${rang(k)} jaar`}</button>`,
).join('\n')}
            </div>
          </div>
          <h2 class="hidden noscript:block ${H2}">De scholen in ${esc(stad.naam)}, per adres</h2>
          <p data-stand data-naam="${esc(stad.naam)}" aria-live="polite" class="mt-3 text-zacht">${stand}</p>
${inhoud(stad, p)}
          <div class="mt-4 grid gap-6${kaartje ? ' lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10' : ''}">
            <div class="min-w-0">
${p.groepen.length > 0 ? p.groepen.map((gr) => groep(stad, p, gr)).join('\n') : adreslijst(stad, p, p.adressen)}
            </div>${kaartje}
          </div>
          <script type="module" src="../../src/gemeentejaar.ts"></script>
        </section>`
}

/** De inhoudsopgave: per district of gemeente een ankerlink naar de adressen. */
function inhoud(stad: Stad, p: Profiel): string {
  if (p.groepen.length === 0) return ''
  const zonder =
    p.delenZonderSchool.length === 0
      ? ''
      : `
          <p class="mt-2 text-sm text-zacht">
            In ${lijst(p.delenZonderSchool)} staat geen${stad.gewest ? ' Nederlandstalige' : ''}
            middelbare school.
          </p>`
  return `          <ul class="mt-2 flex flex-wrap gap-x-4">
${p.groepen
  .map(
    (gr) => `            <li data-groeplink="${gr.anker}">
              <a href="#${gr.anker}" class="inline-flex min-h-11 items-center ${LINK}">${esc(gr.naam)}</a>
              <span class="text-zacht">· <span data-aantal>${gr.adressen.length}</span></span>
            </li>`,
  )
  .join('\n')}
          </ul>${zonder}`
}

/**
 * Eén district of gemeente.
 *
 * De kop is een balk die bovenaan blijft plakken zolang je in die groep scrolt. Een gewone
 * tussenkop viel weg tussen de straatnamen: wie snel scrolde, zag niet waar de ene gemeente
 * ophield en de volgende begon. Omdat elke groep een eigen <section> is, duwt de volgende
 * balk de vorige weg in plaats van eroverheen te schuiven.
 */
function groep(stad: Stad, p: Profiel, gr: Groep): string {
  return `
              <section id="${gr.anker}" data-groep class="mb-8 scroll-mt-2" aria-labelledby="${gr.anker}-kop">
                <!-- De naam als pil in het groen van de kopbalk: tussen de straatnamen moet hij
                     ook bij snel scrollen opvallen. Keuze van de gebruiker, 22/09/2026.
                     Bewust bg-accent en niet bg-kop: in het donkere thema is de kopbalk bijna
                     zwart en viel de pil weg tegen de achtergrond. -->
                <h3 id="${gr.anker}-kop" class="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-x-2 border-b border-rand bg-grond px-4 py-2">
                  <span class="rounded-full bg-accent px-3 py-1 text-base font-semibold text-accent-inkt">${esc(gr.naam)}</span>
                  <span data-adressen class="text-sm font-normal text-zacht">${adressenTekst(gr.adressen.length)}</span>
                </h3>
${adreslijst(stad, p, gr.adressen)}
              </section>`
}

function adreslijst(stad: Stad, p: Profiel, adressen: Campus[]): string {
  // Onder een groepskop (h3) is de straat een niveau dieper.
  const kop = p.groepen.length > 0 ? 'h4' : 'h3'
  return `              <ul>
${adressen
  .map((c) => {
    const regels = p.regelsPerAdres.get(c.id) ?? []
    const jaren = [...new Set(regels.flatMap((s) => s.leerjaren.jaren))].sort()
    return `                <li data-adres data-jaren="${jaren.join(' ')}" class="border-t border-rand py-4${p.groepen.length > 0 ? ' first:border-t-0' : ''}">
                  <${kop} class="text-sm font-medium text-zacht">${esc(adresRegel(c))}<span class="ml-2 font-normal">${esc(c.postcode)} ${esc(c.gemeente)}</span></${kop}>
                  <ul>
${regels.map((s) => schoolregel(stad, p, s)).join('\n')}
                  </ul>
                </li>`
  })
  .join('\n')}
              </ul>`
}

/** Het balkje is versiering voor wie kijkt; de tekst ernaast zegt hetzelfde aan iedereen. */
function schoolregel(stad: Stad, p: Profiel, s: Schoolregel): string {
  const { hoofd, extra } = leerjarenTekst(s.leerjaren)
  const vakjes = [1, 2, 3, 4, 5, 6]
    .map((j) => (s.leerjaren.jaren.includes(j) ? `<b>${j}</b>` : `<i>${j}</i>`))
    .join('')
  return `                    <li data-jaren="${s.leerjaren.jaren.join(' ')}" class="grid gap-2 py-2 md:grid-cols-[minmax(0,1fr)_20.5rem] md:items-center">
                      <div><a href="${zoeker(stad, p.gemeenteNamen, { q: s.naam })}" class="mr-1.5 font-bold ${LINK}">${esc(s.naam)}</a> ${netChip(s.net)}</div>
                      <div class="flex items-center gap-3"><span class="jaarbalk" aria-hidden="true">${vakjes}</span><span class="text-sm leading-snug">${hoofd}${extra
                        .map((e) => `<small class="block text-xs text-zacht">${e}</small>`)
                        .join('')}</span></div>
                    </li>`
}

function netChip(net: Net): string {
  return `<span class="${NET_CHIP} ${NET_STYLES[net]}">${esc(net)}</span>`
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
        jaren: s.leerjaren.jaren,
        tekst: volledigeTekst(s.leerjaren),
        href: zoeker(stad, p.gemeenteNamen, { q: s.naam }),
      })),
    }))
  if (punten.length === 0) return ''

  const zonder = p.adressen.length - punten.length
  return `
            <aside class="lg:sticky lg:top-4 lg:self-start noscript:hidden">
              <!-- z-0: de lagen van Leaflet gaan tot z-index 1000 en schoven anders over de
                   plakkende groepskoppen. -->
              <div id="kaart" class="relative z-0 h-72 w-full rounded-xl border border-rand lg:h-96" role="application" aria-label="Kaart met de adressen in ${esc(stad.naam)}"></div>
              <p class="mt-2 text-xs text-zacht">
                <span data-speldtekst>Klik op een speld voor de scholen op dat adres.</span>${
                  zonder > 0
                    ? ` ${adressenTekst(zonder)} ${woord(zonder, 'staat', 'staan')} er niet op: de bron geeft geen coördinaten.`
                    : ''
                }
              </p>
              <script type="application/json" id="kaartdata">${JSON.stringify(punten).replace(/</g, '\\u003c')}</script>
              <script type="module" src="../../src/gemeentekaart.ts"></script>
            </aside>`
}

/** Straat plus huisnummer zoals het hoort: de bron schrijft `46_A`, een mens leest `46A`. */
function adresRegel(c: Campus): string {
  return `${c.straat} ${huisnummerLabel(c.huisnummer)}`.trim()
}

/** Wie hier niets vindt, moet verder kunnen dan de grens van 10 km. */
function verder(stad: Stad): string {
  return `<a href="../../?ref=${ref(stad)}" class="${LINK}">Zoek vanaf je eigen adres</a> om verder te kijken.`
}

/** Meteen na de scholen, omdat dit blok de jaarkeuze volgt. Keuze van de gebruiker, 23/12/2026. */
function buurt(stad: Stad, p: Profiel): string {
  const midden = `het midden van ${stad.gewest ? 'het gewest' : esc(stad.naam)}`
  if (p.buurgemeenten.length === 0) {
    return `
        <section class="mt-12">
          <h2 class="${H2}">In de buurt van ${esc(stad.naam)}</h2>
          <p class="mt-1.5 max-w-2xl text-zacht">
            Binnen 10 km van ${midden} ligt geen andere gemeente met een middelbare school. ${verder(stad)}
          </p>
        </section>`
  }
  // data-km draagt de afstand onafgerond: het browserscript rondt zelf af, en twee keer afronden
  // maakte van 7,6 km bij het terugklikken 7,7 km.
  return `
        <section class="mt-12">
          <h2 class="${H2}">In de buurt van ${esc(stad.naam)}</h2>
          <p class="mt-1.5 max-w-2xl text-zacht">
            Gemeenten waar je op minder dan 10 km <span data-wat>${watTekst(0)}</span>, in vogelvlucht
            vanaf ${midden}. Het aantal adressen geldt voor de hele gemeente.
          </p>
          <p data-geen-buren hidden class="mt-4">Er is geen andere gemeente waar je op minder dan 10 km dat jaar kan volgen. ${verder(stad)}</p>
          <ul data-buren class="mt-4 gap-x-10 md:columns-2">
${p.buurgemeenten
  .map(
    (b) => `            <li data-aantallen="${b.perKeuze.map((k) => k.adressen).join(',')}" data-km="${b.perKeuze
      .map((k) => (k.km === null ? '' : String(k.km)))
      .join(',')}" class="grid min-h-11 break-inside-avoid grid-cols-[1fr_auto_6.5rem] items-center gap-3 border-b border-rand">
              <a href="../${b.slug}/" class="py-2.5 font-semibold ${LINK}">${esc(b.naam)}</a>
              <span data-afstand class="text-right text-sm text-zacht tabular-nums">${kmTekst(b.perKeuze[0].km as number)}</span>
              <span data-adressen class="text-right text-sm text-zacht tabular-nums">${adressenTekst(b.perKeuze[0].adressen)}</span>
            </li>`,
  )
  .join('\n')}
          </ul>
        </section>`
}

/**
 * Domeinoverschrijdend zegt een ouder niets. In de dataset van 24/11/2026 zijn alle rijen met dat
 * domein aso, op de zevende jaren na; die tellen hier niet mee.
 */
function domeinNaam(d: { code: string; label: string }): string {
  return d.code === DOMEIN_OVERSCHRIJDEND ? 'Algemeen (aso)' : d.label
}

function domeinen(stad: Stad, p: Profiel): string {
  const rij = 'flex min-h-11 break-inside-avoid items-center justify-between gap-4 border-b border-rand'
  const hier = p.domeinen.map(
    (d) => `            <li class="${rij}">
              <a href="${zoeker(stad, p.gemeenteNamen, { domein: d.code, finaliteiten: d.finaliteiten })}" class="py-2.5 font-semibold ${LINK}">${esc(domeinNaam(d))}</a>
              <span class="text-right text-sm text-zacht">${adressenTekst(d.adressen)}</span>
            </li>`,
  )
  const elders = p.ontbrekend.map(
    (o) => `            <li class="${rij} py-1.5">
              <span>${esc(domeinNaam(o))}</span>
              <span class="text-right text-sm text-zacht">niet hier${
                o.dichtstbij === null
                  ? ''
                  : `, het dichtst in <a href="${zoeker(stad, [o.dichtstbij.gemeente], { domein: o.code, finaliteiten: o.finaliteiten })}" class="${LINK}">${esc(o.dichtstbij.gemeente)}</a>, op ${kmTekst(o.dichtstbij.km)}`
              }</span>
            </li>`,
  )
  return `
        <section class="mt-12">
          <h2 class="${H2}">Wat kan je kiezen vanaf het 3de jaar?</h2>
          <p class="mt-1.5 max-w-2xl text-zacht">
            In het 3de jaar kiest je kind een studierichting. Die zijn verdeeld over studiedomeinen.
            Het aantal zegt op hoeveel adressen in ${esc(stad.naam)} je een domein vindt. ${p.ontbrekend.some((o) => o.dichtstbij !== null) ? 'Afstanden zijn in vogelvlucht.' : ''}
          </p>
          <ul class="my-4 gap-x-10 md:columns-2">
${[...hier, ...elders].join('\n')}
          </ul>
          <p>
            <a href="../../uitleg/" class="inline-flex min-h-11 items-center ${LINK}">Wat betekenen doorstroom, dubbele finaliteit en arbeidsmarkt?</a>
          </p>
        </section>`
}

function weten(stad: Stad, p: Profiel, meta: DatasetMeta): string {
  const rij = (dt: string, dd: string) => `            <div class="grid gap-x-4 gap-y-0.5 border-b border-rand py-2.5 md:grid-cols-[12rem_1fr]">
              <dt class="font-semibold">${dt}</dt>
              <dd>${dd}</dd>
            </div>`
  const netten = p.netten.flatMap((net) => {
    const uitleg = NET_UITLEG[net]
    return uitleg ? [rij(netChip(net), `${esc(uitleg[0].toUpperCase() + uitleg.slice(1))}.`)] : []
  })
  const okan =
    p.okanAdressen > 0
      ? `Een onthaaljaar voor anderstalige nieuwkomers (OKAN) kan op ${adressenTekst(p.okanAdressen)} in ${esc(stad.naam)}.`
      : `In ${esc(stad.naam)} is er geen onthaaljaar voor anderstalige nieuwkomers (OKAN).`
  return `
        <section class="mt-12">
          <h2 class="${H2}">Goed om te weten</h2>
          <dl class="mt-4 mb-6">
${[
  rij(
    'Het 1ste jaar',
    `Met het getuigschrift basisonderwijs start je kind normaal in 1A. Zonder getuigschrift start het in 1B, waar meer tijd naar de basis gaat. <a href="../../uitleg/" class="${LINK}">Lees meer over 1A en 1B</a> en <a href="../../uitleg/inschrijven/" class="${LINK}">hoe je inschrijft</a>.`,
  ),
  ...netten,
  rij('Nieuw in België?', okan),
].join('\n')}
          </dl>
          <p class="max-w-2xl text-xs text-zacht">
            De gegevens komen van Onderwijs en Vorming${schooljaar(meta.schooljaarAanbod)}, opgehaald op
            ${esc(datum(meta.opgehaaldOp))}. De officiële fiche van een school gaat altijd voor.
          </p>
        </section>`
}

/** Dieplink naar de zoeker. `straal=alles` want zonder vertrekpunt heeft een straal geen zin. */
function zoeker(
  stad: Stad,
  namen: string[],
  extra: { domein?: string; finaliteiten?: string[]; q?: string } = {},
): string {
  const params = new URLSearchParams()
  // De zoeker filtert op de plaatsnaam uit `gemeente`, niet op niscode. Voor een stad met
  // deelgemeenten zijn dat er dus meerdere.
  params.set('gemeenten', namen.join(','))
  params.set('straal', 'alles')
  if (extra.domein) params.set('domein', extra.domein)
  if (extra.finaliteiten) params.set('finaliteit', extra.finaliteiten.join(','))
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
  return jaar === null ? '' : `, voor het schooljaar ${jaar}-${jaar + 1}`
}

export function woord(n: number, enkelvoud: string, meervoud: string): string {
  return n === 1 ? enkelvoud : meervoud
}

function lijst(items: string[]): string {
  const veilig = items.map(esc)
  if (veilig.length === 1) return veilig[0]
  return `${veilig.slice(0, -1).join(', ')} en ${veilig[veilig.length - 1]}`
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
