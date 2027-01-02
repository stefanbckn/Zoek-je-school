import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { voet } from './gemeentepagina-html.ts'

const lees = (pad: string) => readFileSync(new URL(`../${pad}`, import.meta.url), 'utf8')
const privacy = lees('privacy/index.html')

describe.each(['privacy', 'voorwaarden'])('/%s/', (map) => {
  const html = lees(`${map}/index.html`)

  it('heeft precies één h1 en zijn eigen canonical', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toContain(`<link rel="canonical" href="https://zoekjeschool.be/${map}/" />`)
  })

  it('draagt de markeringen voor de kopbalk en de footer', () => {
    expect(html.match(/<!--kop-->/g)).toHaveLength(1)
    expect(html.match(/<!--voet-->/g)).toHaveLength(1)
  })

  it('zit in de build en in de sitemap', () => {
    expect(lees('vite.config.ts')).toContain(`'${map}/index.html'`)
    expect(lees('scripts/genereer-gemeentepaginas.ts')).toContain(`'/${map}/'`)
  })
})

/**
 * De CSP somt elk domein op waar de browser iets naartoe mag sturen. Komt er een bij, dan hoort het in
 * de privacyverklaring, en valt deze test om tot het hier en daar staat.
 */
describe('privacyverklaring', () => {
  const DIENSTEN: Record<string, string> = {
    'scripts.simpleanalyticscdn.com': 'Simple Analytics',
    'queue.simpleanalyticscdn.com': 'Simple Analytics',
    '*.tile.openstreetmap.org': 'OpenStreetMap',
    'geo.api.vlaanderen.be': 'geolocatiedienst van de Vlaamse overheid',
    'api.transitous.org': 'Transitous',
  }
  const csp = /Content-Security-Policy = "([^"]+)"/.exec(lees('netlify.toml'))?.[1] ?? ''
  const domeinen = [...new Set([...csp.matchAll(/https:\/\/([^\s/;]+)/g)].map((m) => m[1]))]
  const tekst = privacy.replace(/\s+/g, ' ')

  it('leest de domeinen uit netlify.toml', () => {
    expect(domeinen.length).toBeGreaterThan(0)
  })

  it.each(domeinen)('noemt de dienst achter %s', (domein) => {
    expect(DIENSTEN[domein], `${domein} staat nog niet in de privacyverklaring`).toBeDefined()
    expect(tekst).toContain(DIENSTEN[domein])
  })

  // Deze twee staan niet in de CSP: de host zelf, en de dienst achter onze eigen function.
  it.each(['Netlify', 'openrouteservice'])('noemt %s', (dienst) => {
    expect(tekst).toContain(dienst)
  })
})

// De gedeelde footer staat op de gemeentepagina's, Schoolschrift, 404 en deze twee pagina's.
describe.each([
  ['de gedeelde footer', voet()],
  ...['src/components/Footer.tsx', 'uitleg/index.html', 'uitleg/inschrijven/index.html', 'uitleg/scholen/index.html'].map(
    (pad) => [pad, lees(pad).slice(lees(pad).indexOf('<footer'))],
  ),
])('%s', (_naam, footer) => {
  it.each(['/privacy/', '/voorwaarden/'])('linkt naar %s', (pad) => {
    expect(footer).toContain(`href="${pad}"`)
  })
})
