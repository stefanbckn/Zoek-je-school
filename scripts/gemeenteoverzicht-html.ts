/**
 * De HTML van het overzicht op `/gemeente/`: alle gemeentepagina's, per provincie en op alfabet.
 *
 * Waarom ze bestaat: zonder dit overzicht linkt geen enkele pagina naar de gemeentepagina's en
 * vinden zoekmachines ze enkel via de sitemap. Zie docs/onderzoek/gemeentepaginas.md.
 */
import { PROVINCIE_OPTIONS } from '../src/lib/provincie.ts'
import type { Provincie } from '../src/types.ts'
import { esc, json, voet, woord } from './gemeentepagina-html.ts'
import { broodkruimel } from './paginakop.ts'

const SITE = 'https://zoekjeschool.be'
const URL = `${SITE}/gemeente/`
const TITEL = 'Middelbare scholen per gemeente'

export interface OverzichtGemeente {
  naam: string
  slug: string
  scholen: number
}

export function overzicht(perProvincie: Map<Provincie, OverzichtGemeente[]>): string {
  const aantal = [...perProvincie.values()].reduce((t, lijst) => t + lijst.length, 0)
  const omschrijving =
    `Alle ${aantal} gemeenten in Vlaanderen en Brussel met een middelbare school, per provincie. ` +
    'Kies je gemeente en zie welke scholen er zijn.'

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
    <title>${TITEL} | Zoek je school</title>
    <meta name="description" content="${esc(omschrijving)}" />
    <link rel="canonical" href="${URL}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${URL}" />
    <meta property="og:site_name" content="Zoek je school" />
    <meta property="og:locale" content="nl_BE" />
    <meta property="og:title" content="${TITEL}" />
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
    { '@type': 'ListItem', position: 2, name: TITEL, item: URL },
  ],
})}
    </script>
    <link rel="stylesheet" href="../src/index.css" />
  </head>
  <body>
    <!--kop-->
    <div class="mx-auto max-w-3xl px-4 py-8">
${broodkruimel(TITEL)}

      <article class="mt-4">
        <h1 class="text-2xl font-semibold">${TITEL}</h1>
        <p class="mt-3">
          Dit zijn de ${aantal} gemeenten in Vlaanderen en Brussel met minstens één school voor
          voltijds gewoon secundair onderwijs. Staat je gemeente er niet bij, of wil je over de
          grens kijken? Zoek dan vanaf je eigen adres.
        </p>
        <p class="mt-3">
          <a href="/" class="inline-flex min-h-11 items-center text-accent underline underline-offset-2">
            Zoek vanaf je eigen adres &rarr;
          </a>
        </p>
${PROVINCIE_OPTIONS.map((p) => provincie(p, perProvincie.get(p) ?? [])).join('\n')}
      </article>
    </div>

${voet()}
  </body>
</html>
`
}

function provincie(naam: Provincie, gemeenten: OverzichtGemeente[]): string {
  if (gemeenten.length === 0) return ''
  return `
        <h2 class="mt-8 text-lg font-semibold">${esc(naam)}</h2>
        <ul class="mt-2 grid gap-x-4 sm:grid-cols-2 md:grid-cols-3">
${[...gemeenten]
  .sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
  .map(
    (g) => `          <li>
            <a href="${esc(g.slug)}/" class="inline-flex min-h-11 items-center text-accent underline underline-offset-2"
              >${esc(g.naam)}</a
            >
            <span class="text-zacht">· ${g.scholen} ${woord(g.scholen, 'school', 'scholen')}</span>
          </li>`,
  )
  .join('\n')}
        </ul>`
}
