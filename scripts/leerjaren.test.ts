import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { jaarUitNaam } from '../src/lib/leerjaren.ts'
import type { Campus } from '../src/types.ts'

// Hier en niet naast src/lib/leerjaren.ts: het leest de dataset van schijf, en src/ kent geen node.
describe('jaarUitNaam op de echte dataset', () => {
  it('kent het jaar van elke rij die in een graad zit', () => {
    const campussen: Campus[] = JSON.parse(readFileSync('public/data/vestigingen.json', 'utf8'))
    const onbekend = campussen
      .flatMap((c) => c.scholen)
      .flatMap((s) => s.richtingen)
      .filter((r) => !['7DE', 'OKAN', 'HBO'].includes(r.onderwijsvorm ?? ''))
      .filter((r) => jaarUitNaam(r.naam) === null)
      .map((r) => r.naam)
    expect([...new Set(onbekend)]).toEqual([])
  })
})
