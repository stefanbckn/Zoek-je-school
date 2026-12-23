import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  berekenUitslag,
  GEWICHTEN,
  gewichtVan,
  heeftInvoer,
  isIngevuld,
  klikAdres,
  LEEG_BLAD,
  ONDERWERPEN,
  plaatsVan,
  PUNTEN,
  STANDAARD_GEWICHT,
  wisKeuze,
  zetGelijk,
  zetGewicht,
  zetNotitie,
  zetSchoolnaam,
  zonderCampus,
} from './beslisblad'
import type { Beslisblad } from './beslisblad'
import type { Campus } from '../types'
import vestigingenJson from '../../public/data/vestigingen.json'

/*
 * Het beslisblad mag punten optellen omdat het aan vier voorwaarden voldoet (CLAUDE.md, "Geen
 * ranglijsten", beslissing van 18/09/2026). De vier blokken hieronder leggen elk één voorwaarde
 * vast. Valt er één om, verander dan niet de test, maar vraag eerst of de regel nog geldt.
 */

const campussen = vestigingenJson as unknown as Campus[]

/** Alle bronbestanden van de site als tekst, om na te gaan wie het beslisblad gebruikt. */
const bronnen = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

/**
 * Commentaar weghalen, zodat een uitleg als "geen `localStorage`" niet als code telt. Eenvoudig
 * gehouden: `//` of `/*` binnen een string wordt ook als commentaar gezien. In de bestanden die
 * hier gelezen worden, komt dat niet voor.
 */
function zonderCommentaar(bron: string): string {
  return bron.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

function bron(pad: string): string {
  const tekst = bronnen[pad]
  if (tekst === undefined) throw new Error(`Bronbestand ${pad} niet gevonden`)
  return tekst
}

const A = 'campus-a'
const B = 'campus-b'
const C = 'campus-c'
const DRIE = [A, B, C]

/** Een blad waarop bij elk onderwerp eerst `eerste` en dan `tweede` aangeklikt is. */
function overalGekozen(eerste: string, tweede: string, ids: string[]): Beslisblad {
  let blad = LEEG_BLAD
  for (const o of ONDERWERPEN) {
    blad = klikAdres(blad, o.id, eerste, ids)
    blad = klikAdres(blad, o.id, tweede, ids)
  }
  return blad
}

describe('voorwaarde 1: de onderwerpen zijn voor elke school dezelfde vragen', () => {
  it('een onderwerp bestaat enkel uit tekst over de vraag, zonder een veld per school', () => {
    const toegelaten = new Set(['id', 'titel', 'vraag', 'tip', 'ruim'])
    for (const o of ONDERWERPEN) {
      expect(Object.keys(o).filter((k) => !toegelaten.has(k))).toEqual([])
      expect(typeof o.titel).toBe('string')
      expect(typeof o.vraag).toBe('string')
    }
  })

  it('geen enkele schoolnaam uit de dataset staat in een onderwerp', () => {
    const tekst = ONDERWERPEN.map((o) => [o.titel, o.vraag, o.tip ?? ''].join(' '))
      .join(' ')
      .toLowerCase()
    const namen = new Set(campussen.flatMap((c) => c.scholen.map((s) => s.naam.toLowerCase())))
    expect(namen.size).toBeGreaterThan(100)
    expect([...namen].filter((naam) => tekst.includes(naam))).toEqual([])
  })

  // Bewust strenger dan de regel: ook een neutraal getal ("na 16 uur") laat dit falen. Vraag
  // eerst of het mag, in plaats van de test af te zwakken.
  it('een onderwerp bevat geen getal, dus ook geen cijfer over een school', () => {
    for (const o of ONDERWERPEN) {
      expect([o.titel, o.vraag, o.tip ?? ''].join(' ')).not.toMatch(/\d/)
    }
  })

  it('de module haalt niets uit de dataset of de rest van de site binnen', () => {
    const imports = zonderCommentaar(bron('./beslisblad.ts')).match(/^\s*import .*$/gm) ?? []
    expect(imports).toEqual([])
  })

  it('zonder keuze van de ouder krijgt elke school dezelfde plaats', () => {
    const uitslag = berekenUitslag(LEEG_BLAD, DRIE)
    expect(uitslag.stand.map((s) => [s.punten, s.plaats])).toEqual([
      [0, 1],
      [0, 1],
      [0, 1],
    ])
    expect(uitslag.ingevuld).toBe(0)
  })

  it('de uitkomst hangt niet af van welke adressen het zijn of in welke volgorde ze staan', () => {
    // Dezelfde klikken op andere id's en in een andere volgorde (bv. op afstand gesorteerd)
    // geven dezelfde punten: er weegt niets mee van de school zelf.
    const blad = overalGekozen(B, C, DRIE)
    const andersom = [C, A, B]
    const punten = (ids: string[]) =>
      Object.fromEntries(berekenUitslag(blad, ids).stand.map((s) => [s.campusId, s.punten]))
    expect(punten(andersom)).toEqual(punten(DRIE))

    const hernoemd = overalGekozen('x', 'y', ['z', 'x', 'y'])
    const uitslag = berekenUitslag(hernoemd, ['z', 'x', 'y'])
    expect(uitslag.stand.map((s) => s.punten)).toEqual(
      berekenUitslag(blad, DRIE).stand.map((s) => s.punten),
    )
  })
})

describe('voorwaarde 2: gewicht en keuze komen van de ouder', () => {
  it('een leeg blad bevat geen enkel gewicht, keuze, notitie of schoolnaam', () => {
    expect(LEEG_BLAD).toEqual({ gewicht: {}, keuze: {}, notities: {}, schoolnaam: {} })
  })

  it('elk onderwerp start met hetzelfde gewicht', () => {
    expect(new Set(ONDERWERPEN.map((o) => gewichtVan(LEEG_BLAD, o.id)))).toEqual(
      new Set([STANDAARD_GEWICHT]),
    )
  })

  it('het standaardgewicht is een van de gewichten die de ouder kan kiezen', () => {
    expect(GEWICHTEN.map((g) => g.waarde)).toContain(STANDAARD_GEWICHT)
  })

  it('de punten zijn exact het gewicht van de ouder maal de plaats die de ouder gaf', () => {
    const onderwerp = ONDERWERPEN[0].id
    let blad = LEEG_BLAD
    for (const o of ONDERWERPEN.slice(1)) blad = zetGewicht(blad, o.id, 0)
    blad = zetGewicht(blad, onderwerp, 5)
    blad = klikAdres(blad, onderwerp, C, DRIE)
    blad = klikAdres(blad, onderwerp, A, DRIE)

    const stand = berekenUitslag(blad, DRIE).stand
    expect(stand.find((s) => s.campusId === C)!.punten).toBe(5 * PUNTEN.beste)
    expect(stand.find((s) => s.campusId === A)!.punten).toBe(5 * PUNTEN.tweede)
    expect(stand.find((s) => s.campusId === B)!.punten).toBe(5 * PUNTEN.rest)
  })

  it('een ander gewicht van de ouder kan de volgorde omdraaien', () => {
    const [eerste, tweede] = ONDERWERPEN
    let blad = LEEG_BLAD
    for (const o of ONDERWERPEN.slice(2)) blad = zetGewicht(blad, o.id, 0)
    blad = klikAdres(klikAdres(blad, eerste.id, A, DRIE), eerste.id, B, DRIE)
    blad = klikAdres(klikAdres(blad, tweede.id, B, DRIE), tweede.id, A, DRIE)

    const winnaar = (b: Beslisblad) =>
      berekenUitslag(b, DRIE).stand.find((s) => s.plaats === 1)!.campusId
    expect(winnaar(zetGewicht(blad, eerste.id, 5))).toBe(A)
    expect(winnaar(zetGewicht(blad, tweede.id, 5))).toBe(B)
  })

  it('gewicht 0 haalt een onderwerp uit de telling zonder de notities te wissen', () => {
    const id = ONDERWERPEN[0].id
    let blad = zetNotitie(LEEG_BLAD, id, A, 'mooie speelplaats')
    blad = klikAdres(klikAdres(blad, id, A, DRIE), id, B, DRIE)
    blad = zetGewicht(blad, id, 0)

    const uitslag = berekenUitslag(blad, DRIE)
    expect(uitslag.meewegend).toBe(ONDERWERPEN.length - 1)
    expect(uitslag.ingevuld).toBe(0)
    expect(blad.notities[`${id}|${A}`]).toBe('mooie speelplaats')
  })

  it('wat de site met het blad doet, verandert nooit het blad dat ze kreeg', () => {
    const kopie = structuredClone(LEEG_BLAD)
    const id = ONDERWERPEN[0].id
    klikAdres(LEEG_BLAD, id, A, DRIE)
    zetGelijk(LEEG_BLAD, id)
    wisKeuze(LEEG_BLAD, id)
    zetGewicht(LEEG_BLAD, id, 5)
    zetNotitie(LEEG_BLAD, id, A, 'tekst')
    zetSchoolnaam(LEEG_BLAD, A, 'naam')
    zonderCampus(LEEG_BLAD, A)
    berekenUitslag(LEEG_BLAD, DRIE)
    expect(LEEG_BLAD).toEqual(kopie)
  })
})

describe('voorwaarde 3: er wordt niets bewaard', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('geen enkele functie raakt localStorage, sessionStorage of cookies aan', () => {
    const opslag = () => ({
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
      key: vi.fn(),
      length: 0,
    })
    const local = opslag()
    const session = opslag()
    const cookie = { get: vi.fn(() => ''), set: vi.fn() }
    const document = {}
    Object.defineProperty(document, 'cookie', { get: cookie.get, set: cookie.set })
    vi.stubGlobal('localStorage', local)
    vi.stubGlobal('sessionStorage', session)
    vi.stubGlobal('document', document)

    const id = ONDERWERPEN[0].id
    let blad = overalGekozen(A, B, DRIE)
    blad = zetGewicht(blad, id, 5)
    blad = zetNotitie(blad, id, A, 'tekst')
    blad = zetSchoolnaam(blad, A, 'naam')
    blad = zetGelijk(blad, id)
    blad = wisKeuze(blad, id)
    heeftInvoer(blad)
    heeftInvoer(blad, A)
    isIngevuld(blad, id, DRIE)
    plaatsVan(blad, id, A, DRIE)
    berekenUitslag(blad, DRIE)
    zonderCampus(blad, A)

    for (const fn of [...Object.values(local), ...Object.values(session), cookie.get, cookie.set]) {
      if (typeof fn === 'function') expect(fn).not.toHaveBeenCalled()
    }
  })

  // App en het vergelijkingsvenster houden het blad als state vast; daar zou het het
  // makkelijkst "even" opgeslagen worden. De themakeuze staat in lib/thema.ts, niet hier.
  it.each([
    './beslisblad.ts',
    '../components/Beslisblad.tsx',
    '../App.tsx',
    '../components/VergelijkPanel.tsx',
  ])(
    '%s bevat geen code die iets opslaat of verstuurt',
    (pad) => {
      const code = zonderCommentaar(bron(pad))
      expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|caches\b/)
      expect(code).not.toMatch(/\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket/)
    },
  )

  it('het blad leeft als gewone React-state in App', () => {
    const app = zonderCommentaar(bron('../App.tsx'))
    expect(app).toMatch(/useState<Beslisblad>\(LEEG_BLAD\)/)
  })
})

describe('voorwaarde 4: de uitkomst vloeit nooit terug naar de lijst, de kaart of een link', () => {
  /** Bestanden (buiten de tests) die iets uit lib/beslisblad importeren, met wat ze importeren. */
  const gebruikers = Object.entries(bronnen)
    .filter(([pad]) => pad !== './beslisblad.ts')
    .map(([pad, tekst]) => {
      const code = zonderCommentaar(tekst)
      // Elke verwijzing naar de module, in welke vorm ook: import, re-export, import().
      const verwijzingen = [...code.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"][^'"]*\/beslisblad['"]/g)]
      // Enkel deze vorm kunnen we lezen; al de rest telt als onleesbaar en laat de test falen.
      const imports = [
        ...code.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s+from\s+['"][^'"]*\/beslisblad['"]/g),
      ]
      return {
        pad,
        onleesbaar: verwijzingen.length - imports.length,
        waarden: imports
          .filter((m) => !m[1])
          .flatMap((m) => m[2].split(',').map((s) => s.trim()))
          .filter(Boolean)
          .sort(),
        enkelTypes: imports.length > 0 && imports.every((m) => m[1]),
        gebruikt: verwijzingen.length > 0,
      }
    })
    .filter((g) => g.gebruikt)

  it('elk bestand haalt de module binnen met een gewone import met namen', () => {
    // Een `import * as`, een re-export of een `import()` zou de controles hieronder omzeilen.
    expect(gebruikers.filter((g) => g.onleesbaar !== 0).map((g) => g.pad)).toEqual([])
  })

  it('enkel App, het vergelijkingsvenster en het beslisblad zelf gebruiken de module', () => {
    expect(gebruikers.map((g) => g.pad).sort()).toEqual([
      '../App.tsx',
      '../components/Beslisblad.tsx',
      '../components/VergelijkPanel.tsx',
    ])
  })

  it('de uitslag wordt enkel in het beslisblad zelf berekend', () => {
    const metUitslag = gebruikers.filter((g) =>
      g.waarden.some((w) => ['berekenUitslag', 'RUIS', 'SMAL', 'plaatsVan'].includes(w)),
    )
    expect(metUitslag.map((g) => g.pad)).toEqual(['../components/Beslisblad.tsx'])
  })

  it('App gebruikt het blad enkel om te waarschuwen en om een adres eruit te halen', () => {
    const app = gebruikers.find((g) => g.pad === '../App.tsx')!
    expect(app.waarden).toEqual(['LEEG_BLAD', 'heeftInvoer', 'zonderCampus'])
  })

  it('het vergelijkingsvenster geeft het blad enkel door', () => {
    const paneel = gebruikers.find((g) => g.pad === '../components/VergelijkPanel.tsx')!
    expect(paneel.enkelTypes).toBe(true)
  })

  // App en het vergelijkingsvenster hebben het ingevulde blad in handen, en zetten zelf ook links.
  // Een verbod op links werkt daar dus niet; wel dat ze met het blad niets anders doen dan dit.
  // Bewust streng: elk nieuw gebruik laat dit falen. Kijk dan eerst na dat er niets van het blad
  // in de lijst, de kaart of een link komt, en zet het gebruik er dan pas bij.
  it.each([
    [
      '../App.tsx',
      [
        'const [blad, setBlad] = useState<Beslisblad>(LEEG_BLAD)',
        'const bladIngevuld = heeftInvoer(blad)',
        'heeftInvoer(blad, id)',
        'setBlad((b) => zonderCampus(b, id))',
        'setBlad(LEEG_BLAD)',
        'blad={blad}',
        'onBladChange={setBlad}',
      ],
    ],
    [
      '../components/VergelijkPanel.tsx',
      [
        'blad: BeslisbladStand',
        'onBladChange: Dispatch<SetStateAction<BeslisbladStand>>',
        'blad, onBladChange,',
        'schoolLabel(campus, blad.schoolnaam[campus.id])',
        '<Beslisblad campussen={campussen} blad={blad} onChange={onBladChange} />',
      ],
    ],
  ])('%s doet met het blad enkel wat hier staat', (pad, toegelaten) => {
    let code = zonderCommentaar(bron(pad)).replace(/\s+/g, ' ')
    for (const gebruik of toegelaten) {
      // Elk gebruik één keer weghalen: een tweede, identiek gebruik valt dan ook op.
      expect(code).toContain(gebruik)
      code = code.replace(gebruik, '')
    }
    expect(code.match(/.{0,40}\b(?:blad|setBlad|onBladChange)\b.{0,40}/g) ?? []).toEqual([])
  })

  // Bewust strenger dan de regel: ook een link zonder uitslag laat dit falen. Wie er een
  // toevoegt, kijkt eerst na dat er niets van de uitslag in komt, en past dan pas de test aan.
  it('het beslisblad zet niets in de URL, de geschiedenis of een link', () => {
    const code = zonderCommentaar(bron('../components/Beslisblad.tsx'))
    expect(code).not.toMatch(/\bhref\b|history\.|location\.|URLSearchParams|navigator\.share/)
  })

  it('het blad zelf bewaart geen uitslag, enkel wat de ouder invulde', () => {
    let blad = overalGekozen(A, B, DRIE)
    blad = zetNotitie(zetGewicht(blad, ONDERWERPEN[0].id, 5), ONDERWERPEN[0].id, A, 'x')
    blad = zetSchoolnaam(blad, A, 'naam')
    berekenUitslag(blad, DRIE)
    expect(Object.keys(blad).sort()).toEqual(['gewicht', 'keuze', 'notities', 'schoolnaam'])
  })
})

describe('de rekenregels', () => {
  const id = ONDERWERPEN[0].id

  it('bij twee adressen volstaat één klik: het andere is vanzelf de tweede', () => {
    const blad = klikAdres(LEEG_BLAD, id, B, [A, B])
    expect(isIngevuld(blad, id, [A, B])).toBe(true)
    expect(plaatsVan(blad, id, B, [A, B])).toBe('beste')
    expect(plaatsVan(blad, id, A, [A, B])).toBe('tweede')
  })

  it('bij drie adressen is een onderwerp af na twee kliks, de rest is "minder"', () => {
    const een = klikAdres(LEEG_BLAD, id, A, DRIE)
    expect(isIngevuld(een, id, DRIE)).toBe(false)
    expect(plaatsVan(een, id, A, DRIE)).toBe('beste')
    expect(plaatsVan(een, id, C, DRIE)).toBeNull()

    const twee = klikAdres(een, id, B, DRIE)
    expect(isIngevuld(twee, id, DRIE)).toBe(true)
    expect(plaatsVan(twee, id, C, DRIE)).toBe('rest')
  })

  it('nog eens klikken haalt een adres weg; een volle keuze laat een derde klik liggen', () => {
    const twee = klikAdres(klikAdres(LEEG_BLAD, id, A, DRIE), id, B, DRIE)
    expect(klikAdres(twee, id, C, DRIE)).toBe(twee)
    const weg = klikAdres(twee, id, A, DRIE)
    expect(plaatsVan(weg, id, B, DRIE)).toBe('beste')
    expect(isIngevuld(weg, id, DRIE)).toBe(false)
  })

  it('"gelijk" geeft elk adres dezelfde punten en is een schakelaar', () => {
    const gelijk = zetGelijk(klikAdres(LEEG_BLAD, id, A, DRIE), id)
    expect(DRIE.map((c) => plaatsVan(gelijk, id, c, DRIE))).toEqual(['gelijk', 'gelijk', 'gelijk'])
    expect(isIngevuld(zetGelijk(gelijk, id), id, DRIE)).toBe(false)
  })

  it('wisKeuze maakt een onderwerp weer leeg', () => {
    const twee = klikAdres(klikAdres(LEEG_BLAD, id, A, DRIE), id, B, DRIE)
    expect(isIngevuld(wisKeuze(twee, id), id, DRIE)).toBe(false)
  })

  it('een adres dat uit de vergelijking gaat, telt niet meer mee', () => {
    const blad = klikAdres(klikAdres(LEEG_BLAD, id, A, DRIE), id, B, DRIE)
    expect(plaatsVan(blad, id, B, [B, C])).toBe('beste')
  })

  it('zonderCampus haalt notities, keuzes en schoolnaam van één adres weg', () => {
    let blad = klikAdres(klikAdres(LEEG_BLAD, id, A, DRIE), id, B, DRIE)
    blad = zetNotitie(zetNotitie(blad, id, A, 'weg'), id, B, 'blijft')
    blad = zetSchoolnaam(blad, A, 'naam')
    const zonder = zonderCampus(blad, A)
    expect(zonder.notities).toEqual({ [`${id}|${B}`]: 'blijft' })
    expect(zonder.keuze[id].volgorde).toEqual([B])
    expect(zonder.schoolnaam).toEqual({})
  })

  it('heeftInvoer telt notities en kliks, maar geen gewicht of lege notitie', () => {
    expect(heeftInvoer(zetGewicht(LEEG_BLAD, id, 5))).toBe(false)
    expect(heeftInvoer(zetNotitie(LEEG_BLAD, id, A, '   '))).toBe(false)
    expect(heeftInvoer(zetNotitie(LEEG_BLAD, id, A, 'iets'))).toBe(true)
    expect(heeftInvoer(zetNotitie(LEEG_BLAD, id, A, 'iets'), B)).toBe(false)
    expect(heeftInvoer(klikAdres(LEEG_BLAD, id, B, DRIE), B)).toBe(true)
    expect(heeftInvoer(zetGelijk(LEEG_BLAD, id))).toBe(true)
  })

  it('op100 rekent enkel de ingevulde onderwerpen mee', () => {
    let blad = LEEG_BLAD
    blad = klikAdres(klikAdres(blad, id, A, DRIE), id, B, DRIE)
    const stand = berekenUitslag(blad, DRIE).stand
    expect(stand.map((s) => s.op100)).toEqual([100, 60, 20])
    expect(stand.map((s) => s.keerBeste)).toEqual([1, 0, 0])
  })

  it('gelijke punten geven dezelfde plaats', () => {
    const blad = zetGelijk(LEEG_BLAD, id)
    expect(berekenUitslag(blad, DRIE).stand.map((s) => s.plaats)).toEqual([1, 1, 1])
  })
})
