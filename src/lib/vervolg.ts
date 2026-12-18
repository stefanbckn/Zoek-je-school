/**
 * Waar zitten de andere graden van deze school? Zie ROADMAP.md, "Wat volgt er na deze richting?".
 *
 * We tonen enkel de uitzonderingen, en enkel wat een feit is in onze eigen dataset:
 *
 * - Een graad die op dit adres ontbreekt. Dan zeggen we op welke andere adressen dezelfde school
 *   (zelfde `schoolnummer`) die graad wél inricht. Dat werkt in beide richtingen: een middenschool
 *   ziet waar de tweede graad zit, een bovenbouw waar de eerste en tweede graad zitten. Heeft de
 *   school de ontbrekende graad nergens, dan zeggen we dat enkel voor de graad die meteen volgt op
 *   wat hier wel is: daar moet je kind echt van school veranderen. Een ontbrekende eerste graad
 *   zonder ander adres zegt niets, want daar kom je toch van een andere school.
 * - Een richting van de tweede graad waarvan dit adres in de derde graad niets heeft in hetzelfde
 *   studiedomein, en ook niet dezelfde studierichting. Dan zeggen we waar dezelfde school dat
 *   domein in de derde graad wél heeft, of dat ze het nergens heeft.
 *
 * Bewust NIET: "de logische vervolgrichting" of "zelfde domein en finaliteit". Dat is een
 * afleiding, geen feit, en bij aso zegt het niets: alle aso-richtingen hebben het domein
 * Domeinoverschrijdend.
 *
 * Werkt op schoolnummer, niet op scholengemeenschap of naam: een andere school uit dezelfde
 * scholengemeenschap is een andere school, met een eigen inschrijving. Dat mist de gevallen waar
 * de eerste graad als aparte school geregistreerd staat ("... 1e graad" met een eigen nummer);
 * koppelen op naam of bestuur zou een afleiding zijn.
 *
 * Een zevende leerjaar telt niet als derde graad: je begint eraan na een zesde jaar, het is
 * dus geen vervolg op de tweede graad. Herkend via de vlag uit de catalogus
 * (`zevendeLeerjaarCodes`), niet op de naam.
 *
 * Rekent altijd op het volledige adres uit de dataset, niet op de campus die de fiche toont. Die
 * draagt enkel de scholen die door de filters op net en schoolnaam komen; zit een graad bij een
 * weggefilterde school op hetzelfde adres, dan zou "niet op dit adres" anders onwaar zijn.
 */
import type { Campus, Richting } from '../types'
import { campusAanbod } from './aanbod'
import { haversineKm } from './haversine'

export type Graad = 'Eerste graad' | 'Tweede graad' | 'Derde graad'
export const GRADEN: Graad[] = ['Eerste graad', 'Tweede graad', 'Derde graad']

/** Een ander adres van dezelfde school, met een of meer van de graden die hier ontbreken. */
export interface VervolgAdres {
  campusId: string
  /** Het schoolnummer waarlangs dit adres gevonden is, om de juiste school te openen. */
  schoolnummer: string
  /** De naam van die school op dat adres, om te zeggen wélke school het is. */
  schoolNaam: string
  straat: string
  huisnummer: string
  gemeente: string
  /** Aantal richtingen in die graden op dat adres (alle scholen samen, zonder zevende jaren). */
  aantalRichtingen: number
}

/**
 * Een of meer opeenvolgende graden die op dit adres ontbreken. Aaneensluitende graden met
 * dezelfde andere adressen staan samen: een bovenbouw krijgt "jaar 1 tot 4", geen twee keer
 * hetzelfde adres.
 */
export interface OntbrekendeGraden {
  graden: Graad[]
  /** Adressen van dezelfde school met deze graden. Leeg: nergens. */
  elders: VervolgAdres[]
}

export interface RichtingZonderVervolg {
  /** Zoals `campusAanbod` ze aanlevert: korte naam, één regel per richting. */
  richting: Richting
  /** Adressen van dezelfde school met een derde graad in dit domein. Leeg: nergens. */
  elders: VervolgAdres[]
}

export interface VervolgOpCampus {
  /**
   * Of er meer dan één school op dit adres staat. Dan zegt de fiche bij elk ander adres welke
   * school het is: "dezelfde school" kan dan een andere school zijn dan die van de fiche.
   */
  meerdereScholen: boolean
  /** De graden die op dit adres ontbreken en die we melden, in de volgorde van de graden. */
  ontbrekend: OntbrekendeGraden[]
  /** Richtingen van de tweede graad zonder vervolg in hun domein op dit adres. */
  zonderVervolg: RichtingZonderVervolg[]
}

interface Vestiging {
  campus: Campus
  perGraad: Map<Graad, Richting[]>
}

export interface VervolgIndex {
  /** Per schoolnummer: elk adres van die school, met haar richtingen per graad. */
  perSchool: Map<string, Vestiging[]>
  /** Elk adres zoals het in de dataset staat, met al zijn scholen. */
  perId: Map<string, Campus>
  /** Studierichtingcodes van de zevende leerjaren: die tellen niet als derde graad. */
  zevendeCodes: Set<string>
}

/** Bouw dit op de volledige dataset, zonder filters. */
export function bouwVervolgIndex(campussen: Campus[], zevendeCodes: Set<string>): VervolgIndex {
  const perSchool = new Map<string, Vestiging[]>()
  for (const campus of campussen) {
    for (const school of campus.scholen) {
      const perGraad = new Map<Graad, Richting[]>()
      for (const r of school.richtingen) {
        const graad = graadVan(r, zevendeCodes)
        if (graad) perGraad.set(graad, [...(perGraad.get(graad) ?? []), r])
      }
      if (perGraad.size === 0) continue
      const lijst = perSchool.get(school.schoolnummer) ?? []
      lijst.push({ campus, perGraad })
      perSchool.set(school.schoolnummer, lijst)
    }
  }
  return { perSchool, perId: new Map(campussen.map((c) => [c.id, c])), zevendeCodes }
}

/** De graad van een richting, of null voor een zevende jaar en wat geen graad is (OKAN, HBO5). */
function graadVan(r: Richting, zevendeCodes: Set<string>): Graad | null {
  if (!GRADEN.includes(r.graad as Graad)) return null
  if (r.graad === 'Derde graad' && r.studierichtingCode !== null && zevendeCodes.has(r.studierichtingCode)) {
    return null
  }
  return r.graad as Graad
}

export function vervolgVoorCampus(getoond: Campus, index: VervolgIndex): VervolgOpCampus {
  const campus = index.perId.get(getoond.id) ?? getoond
  const aanbod = campusAanbod(campus)
  const aanwezig = new Set(aanbod.map((r) => graadVan(r, index.zevendeCodes)))
  const hoogste = Math.max(-1, ...GRADEN.map((g, i) => (aanwezig.has(g) ? i : -1)))
  const schoolnummers = campus.scholen.map((s) => s.schoolnummer)
  const meerdereScholen = new Set(schoolnummers).size > 1
  if (hoogste === -1) return { meerdereScholen, ontbrekend: [], zonderVervolg: [] }

  return {
    meerdereScholen,
    ontbrekend: ontbrekendeGraden(campus, aanwezig, hoogste, schoolnummers, index),
    zonderVervolg: richtingenZonderVervolg(campus, aanbod, index),
  }
}

function ontbrekendeGraden(
  campus: Campus,
  aanwezig: Set<Graad | null>,
  hoogste: number,
  schoolnummers: string[],
  index: VervolgIndex,
): OntbrekendeGraden[] {
  // Eerst per graad, dan aaneensluitende graden met dezelfde adressen samen. Ook dezelfde school
  // per adres: anders klopt de getoonde schoolnaam maar voor één van de twee graden.
  const perGraad = GRADEN.flatMap((graad, i) => {
    if (aanwezig.has(graad)) return []
    const adressen = elders(campus, schoolnummers, index, [graad], () => true)
    // Zonder ander adres enkel de graad die meteen volgt op wat hier is.
    if (adressen.length === 0 && i !== hoogste + 1) return []
    const ids = adressen.map((a) => `${a.campusId}:${a.schoolnummer}`).sort().join('|')
    return [{ graad, i, adressen, ids }]
  })
  const groepen: { graden: Graad[]; laatste: number; ids: string; elders: VervolgAdres[] }[] = []
  for (const g of perGraad) {
    const vorige = groepen.at(-1)
    if (vorige && vorige.laatste === g.i - 1 && vorige.ids === g.ids) {
      vorige.graden.push(g.graad)
      vorige.laatste = g.i
      // Zelfde adressen: enkel het aantal richtingen telt de nieuwe graad erbij.
      vorige.elders = vorige.elders.map((a) => ({
        ...a,
        aantalRichtingen:
          a.aantalRichtingen + (g.adressen.find((b) => b.campusId === a.campusId)?.aantalRichtingen ?? 0),
      }))
    } else {
      groepen.push({ graden: [g.graad], laatste: g.i, ids: g.ids, elders: g.adressen })
    }
  }
  return groepen.map(({ graden, elders }) => ({ graden, elders }))
}

function richtingenZonderVervolg(
  campus: Campus,
  aanbod: Richting[],
  index: VervolgIndex,
): RichtingZonderVervolg[] {
  const tweede = aanbod.filter((r) => graadVan(r, index.zevendeCodes) === 'Tweede graad')
  const derde = aanbod.filter((r) => graadVan(r, index.zevendeCodes) === 'Derde graad')
  // Zonder derde graad op dit adres zegt het blok van de ontbrekende graden het al.
  if (tweede.length === 0 || derde.length === 0) return []

  const zonderVervolg: RichtingZonderVervolg[] = []
  for (const r of tweede) {
    // Zonder domein (zou in de tweede graad niet mogen voorkomen) zeggen we niets.
    if (r.domeinCode === null) continue
    const looptDoor = derde.some(
      (d) =>
        d.domeinCode === r.domeinCode ||
        (r.studierichtingCode !== null && d.studierichtingCode === r.studierichtingCode),
    )
    if (looptDoor) continue
    // Enkel de scholen op dit adres die deze richting zelf aanbieden: hun vervolg telt.
    const schoolnummers = campus.scholen
      .filter((s) => s.richtingen.some((x) => x.graad === 'Tweede graad' && zelfdeRichting(x, r)))
      .map((s) => s.schoolnummer)
    zonderVervolg.push({
      richting: r,
      elders: elders(campus, schoolnummers, index, ['Derde graad'], (d) => d.domeinCode === r.domeinCode),
    })
  }
  return zonderVervolg
}

/**
 * `campusAanbod` ontdubbelt op korte naam, graad en finaliteit en geeft de korte naam terug.
 * De studierichtingcode is per richting stabiel over de leerjaren heen, dus daarop vergelijken
 * we; zonder code vallen we terug op de finaliteit plus het domein.
 */
function zelfdeRichting(x: Richting, r: Richting): boolean {
  if (r.studierichtingCode !== null) return x.studierichtingCode === r.studierichtingCode
  return x.domeinCode === r.domeinCode && x.finaliteit === r.finaliteit
}

/** Andere adressen van deze scholen met een passende richting in deze graden, dichtstbij eerst. */
function elders(
  campus: Campus,
  schoolnummers: string[],
  index: VervolgIndex,
  graden: Graad[],
  past: (r: Richting) => boolean,
): VervolgAdres[] {
  const perAdres = new Map<string, VervolgAdres & { afstand: number }>()
  for (const nummer of new Set(schoolnummers)) {
    for (const v of index.perSchool.get(nummer) ?? []) {
      if (v.campus.id === campus.id || perAdres.has(v.campus.id)) continue
      if (!graden.some((g) => (v.perGraad.get(g) ?? []).some(past))) continue
      perAdres.set(v.campus.id, {
        campusId: v.campus.id,
        schoolnummer: nummer,
        schoolNaam: v.campus.scholen.find((s) => s.schoolnummer === nummer)?.naam ?? '',
        straat: v.campus.straat,
        huisnummer: v.campus.huisnummer,
        gemeente: v.campus.gemeente,
        aantalRichtingen: campusAanbod(v.campus).filter((r) => {
          const g = graadVan(r, index.zevendeCodes)
          return g !== null && graden.includes(g)
        }).length,
        afstand:
          campus.lat !== null && campus.lon !== null && v.campus.lat !== null && v.campus.lon !== null
            ? haversineKm(campus.lat, campus.lon, v.campus.lat, v.campus.lon)
            : Infinity,
      })
    }
  }
  return [...perAdres.values()]
    .sort((a, b) => a.afstand - b.afstand || a.straat.localeCompare(b.straat, 'nl'))
    .map(({ afstand: _afstand, ...adres }) => adres)
}
