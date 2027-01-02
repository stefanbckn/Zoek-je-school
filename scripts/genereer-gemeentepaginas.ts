/**
 * Genereert één statische pagina per stad uit `public/data/vestigingen.json`.
 *
 * Waarom dit bestaat: de zoeker heeft één URL en alle gemeentekeuze zit in de querystring,
 * dus er valt niets te ranken op "middelbare scholen <stad>". Deze pagina's geven elke stad
 * een eigen adres, zonder backend: alles komt build-time uit de gecommitte dataset.
 *
 * Draait als `prebuild` en `predev`, dus de uitvoer staat niet in git (zie .gitignore).
 * De projectregel "geen hardgecodeerde schoolnaam of richting in de code" blijft daarmee
 * overeind: dit script kent geen enkele school, het leest ze.
 *
 * De tellingen volgen bewust dezelfde regels als de zoeker zelf (`heeftAanbod` en
 * `scholenMetAanbod` uit src/lib/aanbod.ts). Anders belooft de pagina 21 scholen en toont de
 * dieplink er 19.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  FINALITEIT_OPTIONS,
  heeftAanbod,
  scholenMetAanbod,
  type FinaliteitKeuze,
} from '../src/lib/aanbod.ts'
import { DOMEIN_RIJEN, domeinLabel } from '../src/lib/domein.ts'
import { haversineKm } from '../src/lib/haversine.ts'
import {
  JAARKEUZES,
  heeftJaar,
  jaarUitNaam,
  leerjarenAanbod,
  type LeerjarenAanbod,
} from '../src/lib/leerjaren.ts'
import { NET_OPTIONS } from '../src/lib/net.ts'
import type { Campus, DatasetMeta, Net, Provincie, Richting, SchoolOpCampus } from '../src/types.ts'
import { alleSteden } from './gemeenten-afgeleid.ts'
import { overzicht, type OverzichtGemeente } from './gemeenteoverzicht-html.ts'
import { pagina } from './gemeentepagina-html.ts'
import { UITVOERMAP, anker, controleerSlugs, hoortBij, stadPad, type Stad } from './steden.ts'

const WORTEL = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://zoekjeschool.be'
/** Hoe ver "in de buurt" reikt bij de lijst met buurgemeenten. */
const BUURT_KM = 10

/** Eén school op één adres, zoals ze op de pagina staat. */
export interface Schoolregel {
  naam: string
  net: Net
  leerjaren: LeerjarenAanbod
}

export interface Profiel {
  adressen: Campus[]
  /** Per adres de regels zoals ze op de pagina komen: naam + net, zonder dubbels. */
  regelsPerAdres: Map<string, Schoolregel[]>
  /** Unieke scholen, op schoolnummer. Eén school kan meerdere adressen in dezelfde stad hebben. */
  aantalScholen: number
  /** Schoolrijen: één school op twee adressen telt hier twee keer, net als in de lijst. */
  aantalSchoolrijen: number
  aantalRichtingen: number
  domeinen: { code: string; label: string; adressen: number; finaliteiten: FinaliteitKeuze[] }[]
  ontbrekend: {
    code: string
    label: string
    finaliteiten: FinaliteitKeuze[]
    dichtstbij: { gemeente: string; km: number } | null
  }[]
  /** De netten die hier voorkomen, in de vaste volgorde van NET_OPTIONS. */
  netten: Net[]
  okanAdressen: number
  buurgemeenten: Buurgemeente[]
  midden: { lat: number; lon: number }
  /** De plaatsnamen die samen deze stad vormen, voor de dieplinks naar de zoeker. */
  gemeenteNamen: string[]
  /** Leeg zonder `stad.groepen`. Op alfabet van de naam, de adressen erin op straatnaam. */
  groepen: Groep[]
  /** Delen uit `stad.groepen.alle` waar geen enkel adres met aanbod staat. */
  delenZonderSchool: string[]
}

/** Een andere gemeente met een eigen pagina, binnen BUURT_KM. */
export interface Buurgemeente {
  naam: string
  slug: string
  /**
   * Per keuze uit JAARKEUZES, in die volgorde: het aantal adressen in de hele gemeente, en de
   * afstand tot het dichtstbijzijnde. Ligt dat verder dan BUURT_KM of bestaat het jaar er niet,
   * dan is `km` null en valt de gemeente bij die keuze weg.
   */
  perKeuze: { adressen: number; km: number | null }[]
}

export interface Groep {
  naam: string
  /** Voor de ankerlink in de inhoudsopgave. */
  anker: string
  adressen: Campus[]
  gemeenteNamen: string[]
}

function main(): void {
  const campussen: Campus[] = JSON.parse(
    readFileSync(resolve(WORTEL, 'public/data/vestigingen.json'), 'utf8'),
  )
  const meta: DatasetMeta = JSON.parse(
    readFileSync(resolve(WORTEL, 'public/data/meta.json'), 'utf8'),
  )

  // Alleen adressen die de zoeker standaard ook toont, en per adres alleen de scholen die
  // er echt lesgeven. Zie de docstring bovenaan.
  const zichtbaar = campussen.filter(heeftAanbod).map(scholenMetAanbod)
  const stedenAlles = alleSteden(zichtbaar)
  controleerSlugs(stedenAlles)

  rmSync(resolve(WORTEL, UITVOERMAP), { recursive: true, force: true })

  const perProvincie = new Map<Provincie, OverzichtGemeente[]>()

  for (const stad of stedenAlles) {
    const profiel = maakProfiel(stad, zichtbaar, stedenAlles)
    const alle = stad.groepen?.alle
    if (alle) {
      const metSchool = new Set(profiel.groepen.map((g) => g.naam))
      const onbekend = [...metSchool].filter((n) => !alle.includes(n))
      if (onbekend.length > 0) {
        // Anders zegt de pagina dat er in een gemeente geen school staat terwijl die er onder
        // een andere schrijfwijze wel is.
        throw new Error(
          `${stad.naam}: ${onbekend.join(', ')} staat niet in groepen.alle in scripts/steden.ts.`,
        )
      }
      profiel.delenZonderSchool = alle.filter((n) => !metSchool.has(n))
    }
    if (profiel.adressen.length === 0) {
      throw new Error(
        `Geen adressen gevonden voor ${stad.naam} (niscode ${stad.niscode}). ` +
          'Controleer de code tegen het veld "niscode" in vestigingen.json.',
      )
    }
    const provincie = provincieVan(profiel.adressen)
    perProvincie.set(provincie, [
      ...(perProvincie.get(provincie) ?? []),
      { naam: stad.naam, slug: stad.slug, scholen: profiel.aantalScholen },
    ])
    const map = resolve(WORTEL, UITVOERMAP, stad.slug)
    mkdirSync(map, { recursive: true })
    writeFileSync(resolve(map, 'index.html'), pagina(stad, profiel, meta), 'utf8')
    console.log(
      `${stad.naam}: ${profiel.adressen.length} adressen, ${profiel.aantalScholen} scholen ` +
        `(${profiel.aantalSchoolrijen} rijen), ` +
        `${profiel.aantalRichtingen} richtingen, ${profiel.ontbrekend.length} ontbrekende domeinen`,
    )
  }

  writeFileSync(resolve(WORTEL, UITVOERMAP, 'index.html'), overzicht(perProvincie), 'utf8')
  schrijfSitemap(stedenAlles)
}

function maakProfiel(stad: Stad, alle: Campus[], stedenAlles: Stad[]): Profiel {
  const hoortErbij = (c: Campus) => hoortBij(stad, c.niscode)
  const adressen = alle
    .filter(hoortErbij)
    .slice()
    .sort((a, b) => a.straat.localeCompare(b.straat, 'nl') || a.huisnummer.localeCompare(b.huisnummer, 'nl'))

  const schoolnummers = new Set(adressen.flatMap((c) => c.scholen.map((s) => s.schoolnummer)))
  const regelsPerAdres = new Map(adressen.map((c) => [c.id, schoolregels(c.scholen)]))
  const aantalSchoolrijen = adressen.reduce((t, c) => t + c.scholen.length, 0)
  const richtingen = new Set<string>()
  const adressenPerDomein = new Map<string, number>()
  const netten = new Set<Net>()
  let okanAdressen = 0

  for (const c of adressen) {
    const domeinenHier = new Set<string>()
    let okanHier = false
    for (const s of c.scholen) {
      netten.add(s.net)
      for (const r of s.richtingen) {
        // `studierichtingCode` mag null zijn in het model; zonder code valt er niets te
        // ontdubbelen, dus telt zo'n rij niet mee in het aantal verschillende richtingen.
        if (r.studierichtingCode !== null) richtingen.add(r.studierichtingCode)
        if (r.onderwijsvorm === 'OKAN') okanHier = true
        // DOMEIN_RIJEN en niet DOMEIN_VOLGORDE: domeinoverschrijdend ('9') is de rij met de
        // meeste doorstroomrichtingen en hoort er dus bij, net als in de matrix. Code '10'
        // (Eerste graad) valt er bewust buiten, ook daar.
        const domein = keuzedomein(r)
        if (domein !== null) domeinenHier.add(domein)
      }
    }
    if (okanHier) okanAdressen++
    for (const d of domeinenHier) adressenPerDomein.set(d, (adressenPerDomein.get(d) ?? 0) + 1)
  }

  const midden = middelpunt(adressen)
  const aanwezig = DOMEIN_RIJEN.filter((d) => adressenPerDomein.has(d))
  const ontbrekend = DOMEIN_RIJEN.filter((d) => !adressenPerDomein.has(d)).map((code) => ({
    code,
    label: domeinLabel(code),
    finaliteiten: finaliteitenVanDomein(code, alle),
    dichtstbij: dichtstbijMetDomein(code, midden, alle.filter((c) => !hoortErbij(c))),
  }))

  return {
    adressen,
    regelsPerAdres,
    aantalScholen: schoolnummers.size,
    aantalSchoolrijen,
    aantalRichtingen: richtingen.size,
    domeinen: aanwezig.map((code) => ({
      code,
      label: domeinLabel(code),
      adressen: adressenPerDomein.get(code) ?? 0,
      finaliteiten: finaliteitenVanDomein(code, alle),
    })),
    ontbrekend,
    netten: NET_OPTIONS.filter((n) => netten.has(n)),
    okanAdressen,
    buurgemeenten: buurgemeenten(stad, midden, alle, stedenAlles),
    midden,
    gemeenteNamen: plaatsnamen(adressen),
    groepen: groepen(stad, adressen),
    delenZonderSchool: [],
  }
}

/**
 * Het studiedomein van een richting die je vanaf het 3de jaar kan kiezen, of null.
 *
 * Zevende jaren tellen niet mee: de lijst heet "Wat kan je kiezen vanaf het 3de jaar?", en van
 * de 536 adressen met het domein domeinoverschrijdend hebben er 55 daar enkel een 7de jaar in.
 * Die hebben dus geen aso.
 */
function keuzedomein(r: Richting): string | null {
  if (r.domeinCode === null || !DOMEIN_RIJEN.includes(r.domeinCode)) return null
  return jaarUitNaam(r.naam) === null ? null : r.domeinCode
}

const finaliteitenCache = new Map<string, FinaliteitKeuze[]>()

/**
 * De finaliteiten die in een domein bestaan, voor de link naar de zoeker. Een zevende jaar heeft
 * er geen, dus met deze filter erbij toont de zoeker even veel adressen als de pagina belooft.
 */
function finaliteitenVanDomein(code: string, alle: Campus[]): FinaliteitKeuze[] {
  const bekend = finaliteitenCache.get(code)
  if (bekend) return bekend
  const gevonden = new Set(
    alle
      .flatMap((c) => c.scholen)
      .flatMap((s) => s.richtingen)
      .filter((r) => keuzedomein(r) === code)
      .map((r) => r.finaliteit),
  )
  const lijst = FINALITEIT_OPTIONS.filter((f) => gevonden.has(f))
  finaliteitenCache.set(code, lijst)
  return lijst
}

/**
 * De scholen op één adres, als regels voor de lijst.
 *
 * Twee scholen met een eigen schoolnummer kunnen dezelfde naam én hetzelfde net hebben op
 * hetzelfde adres (GO! Stamina op Daverlostraat 132 in Brugge). In de lijst zou dat twee keer
 * dezelfde regel geven, met dezelfde link. Eén regel dus, met de jaren van allebei samen; het
 * aantal scholen bovenaan de pagina blijft op het schoolnummer gebaseerd.
 */
function schoolregels(scholen: SchoolOpCampus[]): Schoolregel[] {
  const per = new Map<string, SchoolOpCampus[]>()
  for (const s of scholen) {
    const sleutel = `${s.naam}|${s.net}`
    per.set(sleutel, [...(per.get(sleutel) ?? []), s])
  }
  return [...per.values()].map((zelfde) => ({
    naam: zelfde[0].naam,
    net: zelfde[0].net,
    leerjaren: leerjarenAanbod(zelfde.flatMap((s) => s.richtingen)),
  }))
}

/** De provincie met de meeste adressen: na een fusie kan de bron er voor één gemeente twee geven. */
function provincieVan(adressen: Campus[]): Provincie {
  const tellingen = new Map<Provincie, number>()
  for (const c of adressen) {
    if (c.provincie) tellingen.set(c.provincie, (tellingen.get(c.provincie) ?? 0) + 1)
  }
  const meeste = [...tellingen.entries()].sort((a, b) => b[1] - a[1])[0]
  if (!meeste) throw new Error(`Geen provincie bekend voor ${adressen[0]?.gemeente}.`)
  return meeste[0]
}

function plaatsnamen(adressen: Campus[]): string[] {
  return [...new Set(adressen.map((c) => c.gemeente))].sort((a, b) => a.localeCompare(b, 'nl'))
}

function groepen(stad: Stad, adressen: Campus[]): Groep[] {
  const g = stad.groepen
  if (!g) return []
  const per = new Map<string, Campus[]>()
  for (const c of adressen) {
    const sleutel = g.per === 'district' ? c.gemeente : c.niscode
    per.set(sleutel, [...(per.get(sleutel) ?? []), c])
  }
  return [...per.entries()]
    .map(([sleutel, lijst]) => {
      const namen = plaatsnamen(lijst)
      let naam = g.per === 'district' ? sleutel : g.namen?.[sleutel]
      if (naam === undefined) {
        // Een Brusselse gemeente met één plaatsnaam draagt gewoon die naam. Met meer dan één
        // (Brussel en Laken) valt er niet te raden welke de gemeente is: dan een fout.
        if (namen.length !== 1) {
          throw new Error(
            `${stad.naam}: niscode ${sleutel} heeft meerdere plaatsnamen (${namen.join(', ')}). ` +
              'Geef de groep een naam in groepen.namen in scripts/steden.ts.',
          )
        }
        naam = namen[0]
      }
      return { naam, anker: anker(naam), adressen: lijst, gemeenteNamen: namen }
    })
    .sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
}

/** Het gemiddelde van de coördinaten: goed genoeg om afstanden tot een stad mee te schatten. */
function middelpunt(adressen: Campus[]): { lat: number; lon: number } {
  const met = adressen.filter((c) => c.lat !== null && c.lon !== null)
  const lat = met.reduce((t, c) => t + (c.lat as number), 0) / met.length
  const lon = met.reduce((t, c) => t + (c.lon as number), 0) / met.length
  return { lat, lon }
}

function dichtstbijMetDomein(
  code: string,
  midden: { lat: number; lon: number },
  elders: Campus[],
): { gemeente: string; km: number } | null {
  let beste: { gemeente: string; km: number } | null = null
  for (const c of elders) {
    if (c.lat === null || c.lon === null) continue
    const heeft = c.scholen.some((s) => s.richtingen.some((r) => keuzedomein(r) === code))
    if (!heeft) continue
    const km = haversineKm(midden.lat, midden.lon, c.lat, c.lon)
    if (beste === null || km < beste.km) beste = { gemeente: c.gemeente, km }
  }
  return beste
}

/**
 * De andere gemeenten met een school binnen BUURT_KM, per keuze van het jaar.
 *
 * De aantallen gelden voor de hele buurgemeente, ook voor adressen verder dan BUURT_KM: anders
 * had Mechelen op de ene pagina 16 adressen en op de andere 15. De afstand is die tot het
 * dichtstbijzijnde adres dat het gekozen jaar ook heeft.
 *
 * Per pagina en niet per plaatsnaam: Assebroek en Brugge wijzen naar dezelfde pagina en horen
 * dus één regel te zijn. Uitsluiten gebeurt om dezelfde reden op niscode: anders staat
 * Sint-Andries als buurgemeente van Brugge terwijl het Brugge zelf is.
 */
function buurgemeenten(
  stad: Stad,
  midden: { lat: number; lon: number },
  alle: Campus[],
  stedenAlles: Stad[],
): Buurgemeente[] {
  const perStad = new Map<Stad, { jaren: number[]; km: number | null }[]>()
  for (const c of alle) {
    if (hoortBij(stad, c.niscode)) continue
    const buur = stedenAlles.find((s) => hoortBij(s, c.niscode))
    if (!buur) continue
    const km =
      c.lat === null || c.lon === null ? null : haversineKm(midden.lat, midden.lon, c.lat, c.lon)
    const lijst = perStad.get(buur) ?? []
    lijst.push({ jaren: jarenOpAdres(c), km })
    perStad.set(buur, lijst)
  }
  return [...perStad.entries()]
    .map(([buur, adressen]) => ({
      naam: buur.naam,
      slug: buur.slug,
      perKeuze: JAARKEUZES.map((keuze) => {
        const met = adressen.filter((a) => heeftJaar(a.jaren, keuze))
        const km = Math.min(...met.map((a) => a.km ?? Infinity))
        return { adressen: met.length, km: km <= BUURT_KM ? km : null }
      }),
    }))
    .filter((b) => b.perKeuze[0].km !== null)
    .sort((a, b) => (a.perKeuze[0].km as number) - (b.perKeuze[0].km as number))
}

const jarenCache = new Map<string, number[]>()

/** Onthouden per adres: elke pagina loopt de hele dataset af om haar buren te vinden. */
function jarenOpAdres(c: Campus): number[] {
  const bekend = jarenCache.get(c.id)
  if (bekend) return bekend
  const { jaren } = leerjarenAanbod(c.scholen.flatMap((s) => s.richtingen))
  jarenCache.set(c.id, jaren)
  return jaren
}

/**
 * Schrijft `public/sitemap.xml` uit dezelfde `stedenAlles`-lijst als de pagina's zelf, zodat een
 * pagina nooit zonder sitemap-vermelding kan bestaan en omgekeerd. Sinds v2.12.0 gegenereerd in
 * plaats van met de hand bijgehouden: met 172 pagina's is met de hand geen haalbare vangrail
 * meer. Bewust zonder `<lastmod>`: dat zou een datum zijn die na de eerste deploy meteen liegt,
 * en een foute lastmod is voor crawlers slechter dan geen.
 */
function schrijfSitemap(stedenAlles: Stad[]): void {
  const paden = ['/', '/uitleg/', '/uitleg/inschrijven/', '/uitleg/scholen/', '/schoolschrift/', '/privacy/', '/voorwaarden/', `/${UITVOERMAP}/`, ...stedenAlles.map(stadPad)]
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!-- Build-time gegenereerd door scripts/genereer-gemeentepaginas.ts, samen met de\n' +
    '     pagina\'s zelf. Niet met de hand bewerken: npm run build/dev overschrijft dit\n' +
    '     bestand. Bewust zonder <lastmod>, zie de docstring bij schrijfSitemap(). -->\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paden.map((pad) => `  <url>\n    <loc>${SITE}${pad}</loc>\n  </url>`).join('\n') +
    '\n</urlset>\n'
  writeFileSync(resolve(WORTEL, 'public/sitemap.xml'), xml, 'utf8')
}

main()
