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

  it.each(['Hoe werkt deze site?', 'Over deze site'])('zet geen pijl achter "%s"', (label) => {
    const gevonden = links(paginakop(), label)
    expect(gevonden).toHaveLength(2)
    for (const a of gevonden) expect(a).not.toContain('→')
  })
})
