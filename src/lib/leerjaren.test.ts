import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Campus } from '../types'
import { jaarUitNaam, leerjarenAanbod, leerjarenTekst, standTekst } from './leerjaren'

const rij = (naam: string, onderwijsvorm: string | null = null) => ({ naam, onderwijsvorm })
const tekst = (...rijen: ReturnType<typeof rij>[]) => leerjarenTekst(leerjarenAanbod(rijen))

const JAAR = {
  a1: rij('1ste leerjaar A'),
  b1: rij('1ste leerjaar B'),
  a2: rij('2e leerjaar A Sport'),
  j3: rij('1e leerjaar in de 2e graad Latijn ASO', 'ASO'),
  j4: rij('2e leerjaar in de 2e graad Latijn ASO', 'ASO'),
  j5: rij('1e leerjaar in de 3e graad Latijn ASO', 'ASO'),
  j6: rij('2e leerjaar in de 3e graad Latijn ASO', 'ASO'),
}
const ZEVENDE = rij('7e leerjaar Kok', '7DE')
const OKAN = rij('Onthaaljaar voor anderstalige nieuwkomers', 'OKAN')
const HBO = rij('Basisverpleegkunde', 'HBO')

describe('jaarUitNaam', () => {
  it('telt de graden door tot zes jaren', () => {
    expect(Object.values(JAAR).map((r) => jaarUitNaam(r.naam))).toEqual([1, 1, 2, 3, 4, 5, 6])
  })

  it('geeft geen jaar buiten de zes', () => {
    expect([ZEVENDE, OKAN, HBO].map((r) => jaarUitNaam(r.naam))).toEqual([null, null, null])
  })

  it('kent het jaar van elke graadrij in de echte dataset', () => {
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

describe('leerjarenTekst', () => {
  it('schrijft een aaneengesloten reeks als "tot"', () => {
    expect(tekst(...Object.values(JAAR))).toEqual({ hoofd: '1ste tot 6de jaar', extra: [] })
    expect(tekst(JAAR.j5, JAAR.j6).hoofd).toBe('5de en 6de jaar')
  })

  it('verzwijgt geen gat in de reeks', () => {
    expect(tekst(JAAR.a1, JAAR.b1, JAAR.a2, JAAR.j5, JAAR.j6).hoofd).toBe('1ste, 2de, 5de en 6de jaar')
    expect(tekst(JAAR.j4).hoofd).toBe('Enkel het 4de jaar')
  })

  it('zegt wanneer het 1ste jaar enkel 1A of enkel 1B is', () => {
    expect(tekst(JAAR.a1, JAAR.a2).extra).toEqual(['Enkel 1A, geen 1B'])
    expect(tekst(JAAR.b1, JAAR.a2).extra).toEqual(['Enkel 1B, geen 1A'])
    expect(tekst(JAAR.a2).extra).toEqual([])
  })

  it('zet wat buiten de zes jaren valt erbij, of als enige', () => {
    expect(tekst(JAAR.j5, JAAR.j6, ZEVENDE, OKAN).extra).toEqual([
      'Ook een 7de jaar en een onthaaljaar voor anderstalige nieuwkomers',
    ])
    expect(tekst(HBO).hoofd).toBe('Enkel verpleegkunde na het middelbaar')
  })
})

describe('standTekst', () => {
  it('verwijst enkel naar de buurt als daar iets staat', () => {
    expect(standTekst(1, 'Boom', 1, true)).toBe('Een 1ste jaar vind je in Boom op 1 adres.')
    expect(standTekst(3, 'Boom', 0, false)).toBe('In Boom kan je geen 3de jaar volgen.')
    expect(standTekst(3, 'Boom', 0, true)).toContain('Hieronder')
  })
})
