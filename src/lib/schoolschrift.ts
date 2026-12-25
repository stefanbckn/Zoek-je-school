/**
 * De link van de vergelijker naar Schoolschrift, waar een gezin zelf verder noteert en kiest.
 *
 * **De gegevens staan achter het `#`.** Dat deel van een adres stuurt een browser nooit naar een
 * server. Er is dus geen backend nodig, en niemand ziet welke scholen een gezin vergelijkt.
 *
 * **Er gaat enkel mee wat in de dataset staat.** Nooit de zoeklocatie, de afstand of iets anders
 * over de bezoeker. `CampusMetAfstand` heeft wel een `afstandKm`; daarom zet `naarSchool` elk veld
 * er één voor één in, en vraagt deze module enkel een `Campus`. Een test bewaakt de lijst.
 *
 * De andere helft staat in `schoolschrift/js/overname.js`, dat alles opnieuw controleert.
 * Verander je de vorm, verhoog dan `v` en pas de twee aan. Aan beide kanten bewaakt een test
 * dezelfde voorbeeldlink.
 */
import type { Campus } from '../types'
import { huisnummerLabel } from './adres'
import { campusAanbod, finaliteitenVan, groepeerPerGraad } from './aanbod'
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

function naarSchool(campus: Campus, gekozen: string | undefined, bron: SchriftBron): SchriftSchool {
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
  }
}

export function schriftScholen(
  campussen: Campus[],
  namen: Record<string, string>,
  bron: SchriftBron,
): SchriftSchool[] {
  return campussen.map((c) => naarSchool(c, namen[c.id], bron))
}

export function schriftLink(scholen: SchriftSchool[]): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, scholen }))
  const base64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
  return `/schoolschrift/#scholen=${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
}
