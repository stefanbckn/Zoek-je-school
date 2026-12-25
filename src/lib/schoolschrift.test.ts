import { describe, expect, it } from 'vitest'
import type { Campus, CampusMetAfstand, Studierichting } from '../types'
import vestigingenJson from '../../public/data/vestigingen.json'
import richtingenJson from '../../public/data/richtingen.json'
import { heeftAanbod, zevendeLeerjaarCodes } from './aanbod'
import { nogTeKiezen, schriftLink, schriftScholen } from './schoolschrift'
import type { SchriftSchool } from './schoolschrift'
import { schoolNamen, vraagtSchoolkeuze } from './vergelijking'

const campussen = (vestigingenJson as unknown as Campus[]).filter(heeftAanbod)
const bron = {
  schooljaarAanbod: 2026,
  schooljaarTelling: '2024-2025',
  zevendeCodes: zevendeLeerjaarCodes(richtingenJson as unknown as Studierichting[]),
}
/** Zoals een ouder die op elk adres de eerste school kiest. */
const namen = Object.fromEntries(campussen.map((c) => [c.id, schoolNamen(c)[0]]))
const alle = campussen.map((c) => schriftScholen([c], namen, bron)[0])

function ontcijfer(link: string) {
  const base64 = link.split('#scholen=')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))))
}

describe('de link naar Schoolschrift', () => {
  /* Dezelfde tekst staat in tests/overname.test.js van Schoolschrift. */
  it('heeft precies de vorm die Schoolschrift verwacht', () => {
    const school: SchriftSchool = {
      naam: 'School één', adres: 'Dorpstraat 1', gemeente: 'Testdorp',
      website: 'https://www.voorbeeld.be', aanbod: '2026-2027',
      r1: ['1ste leerjaar A'], r2: ['Latijn ASO'], r3: [], fin: ['doorstroom'],
      leerlingen: 640, telling: '2024-2025',
    }
    expect(schriftLink([school])).toBe(
      'https://schoolschrift.zoekjeschool.be/#scholen=eyJ2IjoxLCJzY2hvbGVuIjpbeyJuYWFtIjoiU2Nob29sIMOpw6luIiwiYWRyZXMiOiJEb3Jwc3RyYWF0IDEiLCJnZW1lZW50ZSI6IlRlc3Rkb3JwIiwid2Vic2l0ZSI6Imh0dHBzOi8vd3d3LnZvb3JiZWVsZC5iZSIsImFhbmJvZCI6IjIwMjYtMjAyNyIsInIxIjpbIjFzdGUgbGVlcmphYXIgQSJdLCJyMiI6WyJMYXRpam4gQVNPIl0sInIzIjpbXSwiZmluIjpbImRvb3JzdHJvb20iXSwibGVlcmxpbmdlbiI6NjQwLCJ0ZWxsaW5nIjoiMjAyNC0yMDI1In1dfQ',
    )
  })

  it('bevat enkel gegevens over de school, nooit iets over de bezoeker', () => {
    const metAfstand: CampusMetAfstand[] = campussen
      .slice(0, 4)
      .map((c) => ({ ...c, afstandKm: 987.654 }))
    const data = ontcijfer(schriftLink(schriftScholen(metAfstand, namen, bron)))
    expect(Object.keys(data).sort()).toEqual(['scholen', 'v'])
    for (const s of data.scholen) {
      expect(Object.keys(s).sort()).toEqual([
        'aanbod', 'adres', 'fin', 'gemeente', 'leerlingen', 'naam', 'r1', 'r2', 'r3', 'telling', 'website',
      ])
    }
    expect(JSON.stringify(data)).not.toContain('987')
  })

  // De grenzen van Schoolschrift (js/model.js): gaat er één over, dan weigert het de hele link.
  it('elk adres uit de dataset past binnen de grenzen van Schoolschrift', () => {
    expect(alle.length).toBeGreaterThan(800)
    for (const s of alle) {
      expect(s.naam.trim()).not.toBe('')
      expect(s.naam.length).toBeLessThanOrEqual(150)
      expect(s.adres.length).toBeLessThanOrEqual(200)
      expect(s.website.length).toBeLessThanOrEqual(500)
      for (const lijst of [s.r1, s.r2, s.r3]) {
        expect(lijst.length).toBeLessThanOrEqual(100)
        for (const naam of lijst) expect(naam.length).toBeLessThanOrEqual(200)
      }
      for (const f of s.fin) expect(['doorstroom', 'dubbel', 'arbeidsmarkt']).toContain(f)
    }
  })

  // Schoolschrift weigert boven 100.000 tekens. Gemeten op 25/12/2026: 21.747 voor deze vier.
  it('blijft ook met de vier zwaarste adressen ruim onder de grens', () => {
    const zwaarste = [...alle]
      .sort((a, b) => JSON.stringify(b).length - JSON.stringify(a).length)
      .slice(0, 4)
    expect(schriftLink(zwaarste).length).toBeLessThan(50_000)
  })

  it('geeft het aantal leerlingen enkel bij één school op het adres', () => {
    campussen.forEach((c, i) => {
      if (c.scholen.length > 1) expect(alle[i].leerlingen).toBeNull()
    })
    expect(alle.some((s) => s.leerlingen !== null)).toBe(true)
  })

  it('vraagt welke school bedoeld is als het adres dat niet zelf zegt', () => {
    const lastig = campussen.filter(vraagtSchoolkeuze)
    expect(lastig.length).toBeGreaterThan(100)
    expect(nogTeKiezen(campussen, {})).toHaveLength(lastig.length)
    expect(nogTeKiezen(lastig, { [lastig[0].id]: 'bestaat niet' })).toHaveLength(lastig.length)
    expect(nogTeKiezen(campussen, namen)).toEqual([])
  })

  it('geeft twee adressen van dezelfde school elk hun eigen adres mee', () => {
    const eerste = campussen.find((c) => campussen.some((x) => x !== c && namen[x.id] === namen[c.id]))!
    const paar = campussen.filter((c) => namen[c.id] === namen[eerste.id]).slice(0, 2)
    const [a, b] = schriftScholen(paar, namen, bron)
    // Schoolschrift toont het adres onder de naam, en herkent een school aan naam plus adres.
    expect(a.naam).toBe(b.naam)
    expect(`${a.adres} ${a.gemeente}`).not.toBe(`${b.adres} ${b.gemeente}`)
  })
})
