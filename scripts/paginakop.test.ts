import { describe, expect, it } from 'vitest'
import { paginakop } from './paginakop.ts'

const PIJL = '<span aria-hidden="true"> →</span>'

/** De links van één ingang: één in de rij en één in het uitklapmenu. */
function links(html: string, label: string): string[] {
  return html.match(/<a\s[^>]*>.*?<\/a>/g)?.filter((a) => a.includes(`>${label}<`)) ?? []
}

describe('paginakop', () => {
  // De pijl zegt vóór de klik dat je de pagina verlaat.
  it.each(['Alle richtingen', 'Uitleg voor ouders', 'Schoolschrift'])(
    'zet een pijl achter "%s", in de rij en in het menu',
    (label) => {
      const gevonden = links(paginakop(), label)
      expect(gevonden).toHaveLength(2)
      for (const a of gevonden) expect(a).toContain(`${label}${PIJL}</a>`)
    },
  )

  it.each([
    ['uitleg', 'Uitleg voor ouders', 'Schoolschrift'],
    ['schoolschrift', 'Schoolschrift', 'Uitleg voor ouders'],
  ] as const)('zet op %s geen pijl achter de eigen ingang', (huidige, eigen, andere) => {
    const html = paginakop(huidige)
    expect(links(html, eigen)).toHaveLength(2)
    for (const a of links(html, eigen)) {
      expect(a).toContain('aria-current="page"')
      expect(a).not.toContain('→')
    }
    for (const a of links(html, andere)) expect(a).toContain(PIJL)
  })

  // /uitleg/scholen/ en /uitleg/inschrijven/: de ingang is gemarkeerd, maar gaat naar /uitleg/.
  it('houdt de pijl op een pagina onder de uitleg', () => {
    const gevonden = links(paginakop('uitleg-onderdeel'), 'Uitleg voor ouders')
    expect(gevonden).toHaveLength(2)
    for (const a of gevonden) {
      expect(a).toContain('aria-current="page"')
      expect(a).toContain(PIJL)
    }
  })

  it.each(['Hoe werkt deze site?', 'Over deze site'])('zet geen pijl achter "%s"', (label) => {
    const gevonden = links(paginakop(), label)
    expect(gevonden).toHaveLength(2)
    for (const a of gevonden) expect(a).not.toContain('→')
  })

  // src/paginapanelen.ts zoekt op data-paneel. De href is de terugval zonder JavaScript.
  it.each([
    ['Hoe werkt deze site?', 'help'],
    ['Over deze site', 'over'],
  ])('geeft "%s" een paneel én een link naar de zoeker', (label, paneel) => {
    for (const a of links(paginakop(), label)) {
      expect(a).toContain(`href="/?${paneel}=1"`)
      expect(a).toContain(`data-paneel="${paneel}"`)
    }
    for (const a of links(paginakop(null, 'gemeente-x'), label)) {
      expect(a).toContain(`href="/?${paneel}=1&ref=gemeente-x"`)
    }
  })

  it('laat "Alle richtingen" een gewone link naar de zoeker', () => {
    for (const a of links(paginakop(), 'Alle richtingen')) {
      expect(a).toContain('href="/?matrix=1"')
      expect(a).not.toContain('data-paneel')
    }
  })
})
