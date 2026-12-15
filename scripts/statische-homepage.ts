/**
 * Statische inhoud voor de startpagina, die in de gebouwde `index.html` binnen `#root` komt.
 *
 * Waarom: de zoeker is een React-app, dus zonder JavaScript was de `<body>` van de startpagina
 * leeg. Crawlers die geen JavaScript uitvoeren (en de eerste ronde van Google, die enkel de HTML
 * leest) vonden er geen tekst en geen enkele link naar de rest van de site.
 *
 * Binnen `#root`, zodat React dit blok vervangt zodra de app laadt: geen tweede h1 naast die in
 * de kopbalk van de app, en de zoeker blijft de hoofdzaak. Wie JavaScript aan heeft, ziet het
 * ook niet kort opflitsen: `src/index.css` verbergt `.statisch` met `@media (scripting: enabled)`.
 *
 * De steden komen uit `CENTRUMSTEDEN`, niet met de hand: zo staat er geen plaatsnaam in de
 * HTML die niet ook een gemeentepagina heeft.
 */
import { esc } from './gemeentepagina-html.ts'
import { CENTRUMSTEDEN, stadPad } from './steden.ts'

const LINK = 'inline-flex min-h-11 items-center text-accent underline underline-offset-2'

export function statischeHomepage(): string {
  const steden = [...CENTRUMSTEDEN].sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
  return `<main class="statisch mx-auto max-w-3xl px-4 py-8">
        <h1 class="text-2xl font-semibold">Middelbare scholen in de buurt, in Vlaanderen en Brussel</h1>
        <p class="mt-3">
          Geef je adres in en zie welke middelbare scholen er in de buurt liggen, hoe lang je
          erover doet met de fiets of het openbaar vervoer, en vergelijk tot vier scholen naast
          elkaar.
        </p>
        <noscript>
          <p class="mt-3">De zoeker werkt enkel met JavaScript. Zonder kan je de scholen per gemeente bekijken.</p>
        </noscript>
        <ul class="mt-3">
          <li><a href="/gemeente/" class="${LINK}">Scholen per gemeente</a></li>
          <li><a href="/uitleg/" class="${LINK}">Het secundair onderwijs uitgelegd</a></li>
        </ul>
        <h2 class="mt-8 text-lg font-semibold">Scholen in de grote steden</h2>
        <ul class="mt-2 grid gap-x-4 sm:grid-cols-2 md:grid-cols-3">
${steden.map((s) => `          <li><a href="${stadPad(s)}" class="${LINK}">${esc(s.naam)}</a></li>`).join('\n')}
        </ul>
      </main>`
}
