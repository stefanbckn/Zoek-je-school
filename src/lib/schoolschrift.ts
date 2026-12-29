/**
 * De link van de vergelijker naar Schoolschrift, waar een gezin zelf verder noteert en kiest.
 *
 * **De gegevens staan achter het `#`.** Dat deel van een adres stuurt een browser nooit naar een
 * server. Er is dus geen backend nodig, en niemand ziet welke scholen een gezin vergelijkt.
 *
 * **Er gaat enkel mee wat in de dataset staat, plus drie getallen als er een vertrekpunt is:** de
 * afstand in vogelvlucht, en de fietstijd en de reistijd met openbaar vervoer die de fiche al
 * berekende. Nooit het adres, het zoeklabel of de coördinaten van de bezoeker. Daarom staat elk veld
 * er één voor één in. Een test bewaakt de lijst. Deze module berekent zelf geen route: Transitous
 * vraagt om zuinig te zijn.
 *
 * De andere helft staat in `schoolschrift/js/overname.js`, dat alles opnieuw controleert.
 * Verander je de vorm, verhoog dan `v` en pas de twee aan. Aan beide kanten bewaakt een test
 * dezelfde voorbeeldlinks. Zonder vertrekpunt blijft het versie 1, met een vertrekpunt is het versie 2.
 */
import type { Campus, CampusMetAfstand } from '../types'
import { huisnummerLabel } from './adres'
import { campusAanbod, finaliteitenVan, groepeerPerGraad } from './aanbod'
import { bekendeFietsroute } from './fietsroute'
import { bekendeOvReis } from './ov'
import { schoolLabel, vraagtSchoolkeuze } from './vergelijking'

/** Eén school zoals Schoolschrift ze leest. De finaliteiten zijn de id's van Schoolschrift. */
export interface SchriftSchool {
  naam: string
  adres: string
  gemeente: string
  website: string
  /** Schooljaar van het studieaanbod, bv. '2026-2027'. Leeg als het niet gekend is. */
  aanbod: string
  r1: string[]
  r2: string[]
  r3: string[]
  fin: string[]
  leerlingen: number | null
  /** Schooljaar van de leerlingentelling. */
  telling: string
  /** Kilometer in vogelvlucht. Deze drie ontbreken als er geen vertrekpunt is. */
  afstand?: number | null
  /** Minuten met de fiets, of null als dat niet berekend is. */
  fiets?: number | null
  /** Minuten met openbaar vervoer, of null als dat niet berekend is of er geen reis is. */
  ov?: number | null
}

export interface Vertrekpunt {
  lat: number
  lon: number
}

export interface SchriftBron {
  schooljaarAanbod: number | null
  schooljaarTelling: string | null
  zevendeCodes: Set<string>
}

/** De adressen waar de ouder nog moet zeggen welke school hij bedoelt. */
export function nogTeKiezen<T extends Campus>(campussen: T[], namen: Record<string, string>): T[] {
  return campussen.filter(
    (c) => vraagtSchoolkeuze(c) && !c.scholen.some((s) => s.naam === namen[c.id]),
  )
}

function reisgegevens(campus: CampusMetAfstand, van: Vertrekpunt) {
  const naar = campus.lat === null || campus.lon === null ? null : { lat: campus.lat, lon: campus.lon }
  const fiets = naar && bekendeFietsroute(van, naar)
  const ov = naar && bekendeOvReis(van, naar)
  return {
    // Eén cijfer na de komma en hele minuten, zoals de site ze zelf toont.
    afstand: campus.afstandKm === null ? null : Number(campus.afstandKm.toFixed(1)),
    fiets: fiets?.status === 'ok' ? Math.round(fiets.route.duurMin) : null,
    ov: ov?.status === 'ok' ? ov.reis.duurMin : null,
  }
}

function naarSchool(
  campus: CampusMetAfstand,
  gekozen: string | undefined,
  bron: SchriftBron,
  vertrek: Vertrekpunt | null,
): SchriftSchool {
  const naam = schoolLabel(campus, gekozen)
  // Per adres, net als in de vergelijker: wat je daar zag, staat ook in Schoolschrift.
  const aanbod = campusAanbod(campus)
  const groepen = groepeerPerGraad(aanbod, bron.zevendeCodes)
  // OKAN en HBO5 gaan niet mee: Schoolschrift heeft er geen vraag voor.
  const vanGraad = (graad: string) =>
    (groepen.find((g) => g.graad === graad)?.richtingen ?? []).map((r) =>
      r.duaal ? `${r.naam} (duaal)` : r.naam,
    )
  const enige = campus.scholen.length === 1 ? campus.scholen[0] : null
  const aantal = enige?.leerlingenkenmerken?.aantalLeerlingen
  return {
    naam,
    adres: `${campus.straat} ${huisnummerLabel(campus.huisnummer)}`.trim(),
    gemeente: campus.gemeente,
    website: campus.scholen.find((s) => s.naam === naam && s.website)?.website ?? '',
    aanbod:
      bron.schooljaarAanbod === null ? '' : `${bron.schooljaarAanbod}-${bron.schooljaarAanbod + 1}`,
    r1: vanGraad('Eerste graad'),
    r2: vanGraad('Tweede graad'),
    r3: vanGraad('Derde graad'),
    fin: finaliteitenVan(aanbod).map((f) => f.toLowerCase()),
    // Enkel als er één school op het adres staat: de telling is per school, niet per adres.
    // Halven bestaan in de bron (co-ouderschap), maar zeggen hier niets.
    leerlingen: aantal === undefined ? null : Math.round(aantal),
    telling: bron.schooljaarTelling ?? '',
    ...(vertrek && reisgegevens(campus, vertrek)),
  }
}

export function schriftScholen(
  campussen: CampusMetAfstand[],
  namen: Record<string, string>,
  bron: SchriftBron,
  vertrek: Vertrekpunt | null,
): SchriftSchool[] {
  return campussen.map((c) => naarSchool(c, namen[c.id], bron, vertrek))
}

export function schriftLink(scholen: SchriftSchool[]): string {
  const v = scholen.some((s) => s.afstand !== undefined) ? 2 : 1
  const bytes = new TextEncoder().encode(JSON.stringify({ v, scholen }))
  const base64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
  return `/schoolschrift/#scholen=${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
}
