import { describe, expect, it } from 'vitest'
import type { Campus, Richting, SchoolOpCampus } from '../types'
import { bouwVervolgIndex, vervolgVoorCampus } from './vervolg'

function richting(
  naam: string,
  graad: 'Eerste graad' | 'Tweede graad' | 'Derde graad',
  domeinCode: string,
  studierichtingCode: string,
): Richting {
  return {
    code: 0,
    naam,
    graad,
    finaliteit: 'Dubbel',
    onderwijsvorm: 'TSO',
    domeinCode,
    studierichtingCode,
    duaal: false,
    inschrijvingenOpen: true,
  }
}

function school(schoolnummer: string, richtingen: Richting[]): SchoolOpCampus {
  return { schoolnummer, naam: `School ${schoolnummer}`, richtingen } as SchoolOpCampus
}

function campus(id: string, scholen: SchoolOpCampus[], lat = 51, lon = 4): Campus {
  return { id, straat: `Straat ${id}`, huisnummer: '1', gemeente: 'Gemeente', lat, lon, scholen } as Campus
}

function index(campussen: Campus[], zevendeCodes = new Set<string>()) {
  return bouwVervolgIndex(campussen, zevendeCodes)
}

const sport2 = richting('Beweging en sport BSO', 'Tweede graad', '7', 's2')
const sport3 = richting('Sport BSO', 'Derde graad', '7', 's3')
const zorg2 = richting('Zorg en welzijn BSO', 'Tweede graad', '6', 'z2')
const zorg3 = richting('Basiszorg en ondersteuning BSO', 'Derde graad', '6', 'z3')
const latijn2 = richting('Latijn ASO', 'Tweede graad', '9', 'l')
const latijn3 = richting('Latijn ASO', 'Derde graad', '9', 'l')
const eerste = richting('1ste leerjaar A', 'Eerste graad', '10', 'a')

/** Per groep: de graden en de andere adressen met hun aantal richtingen. */
function samenvatting(v: ReturnType<typeof vervolgVoorCampus>) {
  return v.ontbrekend.map((o) => [o.graden, o.elders.map((e) => [e.campusId, e.aantalRichtingen])])
}

describe('vervolgVoorCampus', () => {
  it('meldt niets als elke richting in haar domein doorloopt', () => {
    const a = campus('a', [school('1', [zorg2, zorg3])])
    const v = vervolgVoorCampus(a, index([a]))
    expect(v).toEqual({ meerdereScholen: false, ontbrekend: [], zonderVervolg: [] })
  })

  it('meldt een ontbrekende eerste of tweede graad zonder ander adres niet', () => {
    const a = campus('a', [school('1', [zorg3])])
    expect(vervolgVoorCampus(a, index([a]))).toEqual({ meerdereScholen: false, ontbrekend: [], zonderVervolg: [] })
  })

  it('geeft bij een bovenbouw het adres met de eerste en tweede graad, samen', () => {
    const a = campus('a', [school('1', [zorg3])])
    const b = campus('b', [school('1', [eerste, zorg2])])
    expect(samenvatting(vervolgVoorCampus(a, index([a, b])))).toEqual([
      [['Eerste graad', 'Tweede graad'], [['b', 2]]],
    ])
  })

  it('houdt graden apart die op verschillende adressen zitten', () => {
    const a = campus('a', [school('1', [zorg3])], 51, 4)
    const b = campus('b', [school('1', [eerste])], 51.01, 4)
    const c = campus('c', [school('1', [zorg2])], 51.02, 4)
    expect(samenvatting(vervolgVoorCampus(a, index([a, b, c])))).toEqual([
      [['Eerste graad'], [['b', 1]]],
      [['Tweede graad'], [['c', 1]]],
    ])
  })

  it('geeft bij een middenschool de adressen van de hogere graden', () => {
    const a = campus('a', [school('1', [eerste])])
    const b = campus('b', [school('1', [zorg2, zorg3])])
    expect(samenvatting(vervolgVoorCampus(a, index([a, b])))).toEqual([
      [['Tweede graad', 'Derde graad'], [['b', 2]]],
    ])
  })

  it('meldt bij een middenschool zonder ander adres enkel de tweede graad', () => {
    const a = campus('a', [school('1', [eerste])])
    expect(samenvatting(vervolgVoorCampus(a, index([a])))).toEqual([[['Tweede graad'], []]])
  })

  it('telt dezelfde studierichting als vervolg, ook buiten het domein', () => {
    const anderDomein = { ...latijn3, domeinCode: '1' }
    const a = campus('a', [school('1', [latijn2, anderDomein])])
    expect(vervolgVoorCampus(a, index([a])).zonderVervolg).toEqual([])
  })

  it('wijst het adres aan waar dezelfde school het domein in de derde graad heeft', () => {
    const a = campus('a', [school('1', [sport2, zorg2, zorg3])])
    const b = campus('b', [school('1', [sport3])])
    const v = vervolgVoorCampus(a, index([a, b]))
    expect(v.zonderVervolg).toHaveLength(1)
    expect(v.zonderVervolg[0].richting.naam).toBe('Beweging en sport BSO')
    expect(v.zonderVervolg[0].elders.map((e) => e.campusId)).toEqual(['b'])
  })

  it('kijkt niet naar een andere school, ook niet op een ander adres', () => {
    const a = campus('a', [school('1', [sport2, zorg2, zorg3])])
    const b = campus('b', [school('2', [sport3])])
    const v = vervolgVoorCampus(a, index([a, b]))
    expect(v.zonderVervolg[0].elders).toEqual([])
  })

  it('negeert een ander adres van de school zonder dat domein', () => {
    const a = campus('a', [school('1', [sport2, zorg2, zorg3])])
    const b = campus('b', [school('1', [zorg3])])
    expect(vervolgVoorCampus(a, index([a, b])).zonderVervolg[0].elders).toEqual([])
  })

  it('geeft bij een adres zonder derde graad de adressen van de school, dichtstbij eerst', () => {
    const a = campus('a', [school('1', [zorg2, sport2])], 51, 4)
    const ver = campus('ver', [school('1', [zorg3])], 51.5, 4)
    const dicht = campus('dicht', [school('1', [sport3, zorg3])], 51.01, 4)
    const v = vervolgVoorCampus(a, index([a, ver, dicht]))
    expect(v.zonderVervolg).toEqual([])
    expect(samenvatting(v)).toEqual([
      [
        ['Derde graad'],
        [
          ['dicht', 2],
          ['ver', 1],
        ],
      ],
    ])
  })

  it('zegt ook wanneer de school nergens een derde graad heeft', () => {
    const a = campus('a', [school('1', [zorg2])])
    expect(samenvatting(vervolgVoorCampus(a, index([a])))).toEqual([[['Derde graad'], []]])
  })

  it('rekent op het volledige adres, ook als een filter er een school van verbergt', () => {
    const vol = campus('a', [school('1', [zorg2]), school('2', [zorg3])])
    const gefilterd = { ...vol, scholen: [vol.scholen[0]] }
    expect(vervolgVoorCampus(gefilterd, index([vol]))).toEqual({
      meerdereScholen: true,
      ontbrekend: [],
      zonderVervolg: [],
    })
  })

  it('telt een zevende leerjaar niet als derde graad', () => {
    const zevende = richting('7e leerjaar Kinderbegeleider', 'Derde graad', '6', 'k7')
    const a = campus('a', [school('1', [zorg2, zevende])])
    const b = campus('b', [school('1', [zorg3, zevende])])
    const v = vervolgVoorCampus(a, index([a, b], new Set(['k7'])))
    expect(samenvatting(v)).toEqual([[['Derde graad'], [['b', 1]]]])
  })

  it('telt bij samengevoegde graden de richtingen van beide graden', () => {
    const a = campus('a', [school('1', [zorg3])])
    const b = campus('b', [school('1', [eerste, zorg2, sport2])])
    expect(samenvatting(vervolgVoorCampus(a, index([a, b])))).toEqual([
      [['Eerste graad', 'Tweede graad'], [['b', 3]]],
    ])
  })

  it('zegt welke school het andere adres heeft, als er meerdere op dit adres staan', () => {
    const midden = { ...school('1', [eerste]), naam: 'Middenschool' }
    const boven = { ...school('2', [zorg2]), naam: 'Bovenbouw' }
    const a = campus('a', [midden, boven])
    const b = campus('b', [{ ...school('2', [zorg3]), naam: 'Bovenbouw' }])
    const v = vervolgVoorCampus(a, index([a, b]))
    expect(v.meerdereScholen).toBe(true)
    expect(v.ontbrekend[0].elders.map((e) => [e.campusId, e.schoolNaam])).toEqual([
      ['b', 'Bovenbouw'],
    ])
  })

  it('volgt enkel de scholen op het adres die de richting zelf aanbieden', () => {
    const a = campus('a', [school('1', [sport2]), school('2', [zorg2, zorg3])])
    const b = campus('b', [school('2', [sport3])])
    const v = vervolgVoorCampus(a, index([a, b]))
    expect(v.zonderVervolg[0].elders).toEqual([])
  })
})
