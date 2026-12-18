/**
 * Wat volgt er na de tweede graad op dit adres? Zie ROADMAP.md, "Wat volgt er na deze richting?".
 *
 * We tonen enkel de uitzonderingen, en enkel wat een feit is in onze eigen dataset:
 *
 * - Een adres met een tweede graad maar zonder derde graad. Dan zeggen we op welke andere
 *   adressen dezelfde school (zelfde `schoolnummer`) de derde graad wél inricht.
 * - Een richting van de tweede graad waarvan dit adres in de derde graad niets heeft in hetzelfde
 *   studiedomein, en ook niet dezelfde studierichting. Dan zeggen we waar dezelfde school dat
 *   domein in de derde graad wél heeft, of dat ze het nergens heeft.
 *
 * Bewust NIET: "de logische vervolgrichting" of "zelfde domein en finaliteit". Dat is een
 * afleiding, geen feit, en bij aso zegt het niets: alle aso-richtingen hebben het domein
 * Domeinoverschrijdend.
 *
 * Geteld op de dataset van 24/11/2026, zonder zevende jaren: 44 adressen hebben een tweede
 * graad zonder derde graad, en bij 40 daarvan richt dezelfde school de derde graad op een ander
 * adres in. Op 34 andere adressen staan 64 richtingen zonder vervolg in hun domein, waarvan 34
 * met een ander adres.
 * "Doodlopen op dit adres" betekent dus meestal van gebouw veranderen, niet van school. Daarom
 * staat het andere adres er altijd bij.
 *
 * Werkt op schoolnummer, niet op scholengemeenschap: een andere school uit dezelfde
 * scholengemeenschap is een andere school, met een eigen inschrijving.
 *
 * Een zevende leerjaar telt niet als derde graad: je begint eraan na een zesde jaar, het is
 * dus geen vervolg op de tweede graad. Herkend via de vlag uit de catalogus
 * (`zevendeLeerjaarCodes`), niet op de naam.
 *
 * Rekent altijd op het volledige adres uit de dataset, niet op de campus die de fiche toont. Die
 * draagt enkel de scholen die door de filters op net en schoolnaam komen; zit de derde graad bij
 * een weggefilterde school op hetzelfde adres, dan zou "hier stopt het" anders onwaar zijn.
 */
import type { Campus, Richting } from '../types'
import { campusAanbod } from './aanbod'
import { haversineKm } from './haversine'

const TWEEDE = 'Tweede graad'
const DERDE = 'Derde graad'

/** Een ander adres van dezelfde school, met een derde graad. */
export interface VervolgAdres {
  campusId: string
  /** Het schoolnummer waarlangs dit adres gevonden is, om de juiste school te openen. */
  schoolnummer: string
  straat: string
  huisnummer: string
  gemeente: string
  /** Aantal richtingen in de derde graad op dat adres (alle scholen samen, zonder zevende jaren). */
  aantalDerdeGraad: number
}

export interface RichtingZonderVervolg {
  /** Zoals `campusAanbod` ze aanlevert: korte naam, één regel per richting. */
  richting: Richting
  /** Adressen van dezelfde school met een derde graad in dit domein. Leeg: nergens. */
  elders: VervolgAdres[]
}

export interface VervolgOpCampus {
  /** Gezet als het adres een tweede graad heeft maar geen derde. */
  geenDerdeGraad: { elders: VervolgAdres[] } | null
  /** Richtingen van de tweede graad zonder vervolg in hun domein op dit adres. */
  zonderVervolg: RichtingZonderVervolg[]
}

interface Vestiging {
  campus: Campus
  derdeGraad: Richting[]
}

export interface VervolgIndex {
  /** Per schoolnummer: elk adres waar die school een derde graad heeft, met die richtingen. */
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
      const derdeGraad = school.richtingen.filter((r) => isDerdeGraad(r, zevendeCodes))
      if (derdeGraad.length === 0) continue
      const lijst = perSchool.get(school.schoolnummer) ?? []
      lijst.push({ campus, derdeGraad })
      perSchool.set(school.schoolnummer, lijst)
    }
  }
  return { perSchool, perId: new Map(campussen.map((c) => [c.id, c])), zevendeCodes }
}

/** Derde graad, zonder de zevende leerjaren. */
function isDerdeGraad(r: Richting, zevendeCodes: Set<string>): boolean {
  return (
    r.graad === DERDE && !(r.studierichtingCode !== null && zevendeCodes.has(r.studierichtingCode))
  )
}

export function vervolgVoorCampus(getoond: Campus, index: VervolgIndex): VervolgOpCampus {
  const campus = index.perId.get(getoond.id) ?? getoond
  const aanbod = campusAanbod(campus)
  const tweede = aanbod.filter((r) => r.graad === TWEEDE)
  const derde = aanbod.filter((r) => isDerdeGraad(r, index.zevendeCodes))
  if (tweede.length === 0) return { geenDerdeGraad: null, zonderVervolg: [] }

  if (derde.length === 0) {
    const schoolnummers = campus.scholen
      .filter((s) => s.richtingen.some((r) => r.graad === TWEEDE))
      .map((s) => s.schoolnummer)
    return {
      geenDerdeGraad: { elders: elders(campus, schoolnummers, index, () => true) },
      zonderVervolg: [],
    }
  }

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
      .filter((s) => s.richtingen.some((x) => x.graad === TWEEDE && zelfdeRichting(x, r)))
      .map((s) => s.schoolnummer)
    zonderVervolg.push({
      richting: r,
      elders: elders(campus, schoolnummers, index, (d) => d.domeinCode === r.domeinCode),
    })
  }
  return { geenDerdeGraad: null, zonderVervolg }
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

/** Andere adressen van deze scholen met een passende derde graad, dichtstbijzijnde eerst. */
function elders(
  campus: Campus,
  schoolnummers: string[],
  index: VervolgIndex,
  past: (r: Richting) => boolean,
): VervolgAdres[] {
  const perAdres = new Map<string, VervolgAdres & { afstand: number }>()
  for (const nummer of new Set(schoolnummers)) {
    for (const v of index.perSchool.get(nummer) ?? []) {
      if (v.campus.id === campus.id || perAdres.has(v.campus.id)) continue
      if (!v.derdeGraad.some(past)) continue
      perAdres.set(v.campus.id, {
        campusId: v.campus.id,
        schoolnummer: nummer,
        straat: v.campus.straat,
        huisnummer: v.campus.huisnummer,
        gemeente: v.campus.gemeente,
        aantalDerdeGraad: campusAanbod(v.campus).filter((r) =>
          isDerdeGraad(r, index.zevendeCodes),
        ).length,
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
