import { describe, expect, it } from 'vitest'

import { statischeHomepage } from './statische-homepage.ts'
import { CENTRUMSTEDEN, stadPad } from './steden.ts'

describe('statischeHomepage', () => {
  const html = statischeHomepage()

  it('heeft precies één h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('linkt naar het gemeenteoverzicht en de uitleg', () => {
    expect(html).toContain('href="/gemeente/"')
    expect(html).toContain('href="/uitleg/"')
  })

  it('linkt naar elke grote stad', () => {
    for (const stad of CENTRUMSTEDEN) expect(html).toContain(`href="${stadPad(stad)}"`)
  })
})
