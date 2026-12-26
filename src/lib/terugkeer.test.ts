import { describe, expect, it } from 'vitest'
import { leesTerugkeer } from './terugkeer'

describe('terugkeren uit Schoolschrift', () => {
  it('leest de vergelijking die bij de link hoorde', () => {
    const terugkeer = { ids: ['a', 'b'], namen: { a: 'School één' } }
    expect(leesTerugkeer({ vergelijking: terugkeer })).toEqual(terugkeer)
  })

  it('begint gewoon leeg bij elke andere stand', () => {
    for (const stand of [null, undefined, {}, 'x', { vergelijking: null }, { vergelijking: { ids: [] } },
      { vergelijking: { ids: [1] } }, { vergelijking: { ids: ['a', 'b', 'c', 'd', 'e'] } }]) {
      expect(leesTerugkeer(stand)).toBeNull()
    }
  })
})
