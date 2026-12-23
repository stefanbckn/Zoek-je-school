/**
 * Welke leerjaren kan je volgen op een school, op één adres? Gebruikt door de gemeentepagina's:
 * de generator (scripts/) voor de tekst en het balkje, het browserscript (src/gemeentejaar.ts)
 * voor de zinnen die de gekozen jaren volgen.
 *
 * **Losse jaren en geen graden.** Een school richt niet altijd een volledige graad in. Geteld op
 * 24/11/2026: van de 1471 vermeldingen (school per adres, met aanbod) hebben er 73 maar één van
 * de twee jaren van de eerste graad, 27 van de tweede en 16 van de derde.
 *
 * Het jaar staat enkel in de officiële naam van elke rij. Een naam die niet past, geeft geen
 * jaar. Een test op de echte dataset bewaakt dat dat bij geen enkele graadrij voorkomt: anders
 * zou een andere schrijfwijze bij een dataverversing stil "geen 3de jaar" op de pagina zetten.
 */
import type { Richting } from '../types.ts'
import { leerjaarUitNaam } from './matrix.ts'

/** De keuzes op de pagina: het begin van elke graad. 0 is "alle jaren". */
export const JAARKEUZES = [0, 1, 3, 5] as const
export type Jaarkeuze = (typeof JAARKEUZES)[number]

export interface LeerjarenAanbod {
  /** De gewone jaren, 1 tot 6, oplopend en zonder dubbels. */
  jaren: number[]
  eersteA: boolean
  eersteB: boolean
  zevende: boolean
  okan: boolean
  /** Hoger beroepsonderwijs (HBO5). */
  hbo: boolean
}

const LATERE_GRAAD = /^([12])(?:e|ste|de) leerjaar in de ([23])(?:e|ste|de) graad\s/

/** Het jaar van 1 tot 6, of null voor een zevende jaar, OKAN, HBO5 en een onbekende naam. */
export function jaarUitNaam(naam: string): number | null {
  const eerste = leerjaarUitNaam(naam)
  if (eerste) return Number(eerste[0])
  const m = LATERE_GRAAD.exec(naam)
  if (!m) return null
  return (m[2] === '2' ? 2 : 4) + Number(m[1])
}

export function leerjarenAanbod(
  richtingen: Pick<Richting, 'naam' | 'onderwijsvorm'>[],
): LeerjarenAanbod {
  const jaren = new Set<number>()
  for (const r of richtingen) {
    const jaar = jaarUitNaam(r.naam)
    if (jaar !== null) jaren.add(jaar)
  }
  const heeftEerste = (letter: 'A' | 'B') =>
    richtingen.some((r) => leerjaarUitNaam(r.naam) === `1${letter}`)
  const heeftVorm = (vorm: string) => richtingen.some((r) => r.onderwijsvorm === vorm)
  return {
    jaren: [...jaren].sort((a, b) => a - b),
    eersteA: heeftEerste('A'),
    eersteB: heeftEerste('B'),
    zevende: heeftVorm('7DE'),
    okan: heeftVorm('OKAN'),
    hbo: heeftVorm('HBO'),
  }
}

export function heeftJaar(jaren: number[], keuze: Jaarkeuze): boolean {
  return keuze === 0 || jaren.includes(keuze)
}

/** "1ste", "2de", ... zoals het in een zin staat. */
export function rang(jaar: number): string {
  return jaar === 1 ? '1ste' : `${jaar}de`
}

/**
 * De jaren in woorden, met daaronder wat er nog bij hoort. `extra` zijn losse zinnetjes: eerst
 * of het 1ste jaar enkel 1A of enkel 1B is, dan wat buiten de zes jaren valt.
 */
export function leerjarenTekst(a: LeerjarenAanbod): { hoofd: string; extra: string[] } {
  const buiten = [
    a.zevende ? 'een 7de jaar' : null,
    a.hbo ? 'hoger beroepsonderwijs na het middelbaar' : null,
    a.okan ? 'een onthaaljaar voor anderstalige nieuwkomers' : null,
  ].filter((t) => t !== null)
  if (a.jaren.length === 0) {
    return { hoofd: buiten.length > 0 ? `Enkel ${opsomming(buiten)}` : '', extra: [] }
  }
  const extra: string[] = []
  if (a.eersteA !== a.eersteB) extra.push(a.eersteA ? 'Enkel 1A, geen 1B' : 'Enkel 1B, geen 1A')
  if (buiten.length > 0) extra.push(`Ook ${opsomming(buiten)}`)
  return { hoofd: jarenreeks(a.jaren), extra }
}

/** Alles in één regel, voor de popup op de kaart. */
export function volledigeTekst(a: LeerjarenAanbod): string {
  const { hoofd, extra } = leerjarenTekst(a)
  return [hoofd, ...extra].join('. ')
}

function jarenreeks(jaren: number[]): string {
  const eerste = jaren[0]
  const laatste = jaren[jaren.length - 1]
  if (jaren.length === 1) return `Enkel het ${rang(eerste)} jaar`
  const aaneen = laatste - eerste === jaren.length - 1
  if (aaneen && jaren.length > 2) return `${rang(eerste)} tot ${rang(laatste)} jaar`
  return `${opsomming(jaren.map(rang))} jaar`
}

function opsomming(delen: string[]): string {
  if (delen.length === 1) return delen[0]
  return `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`
}

export function adressenTekst(n: number): string {
  return `${n} ${n === 1 ? 'adres' : 'adressen'}`
}

export function kmTekst(km: number): string {
  // Harde spatie: op een smal scherm viel "km" anders alleen op de volgende regel.
  return `${km.toFixed(1).replace('.', ',')}\u00a0km`
}

/** Past in "Gemeenten waar je op minder dan 10 km ...". */
export function watTekst(keuze: Jaarkeuze): string {
  return keuze === 0 ? 'een school vindt' : `een ${rang(keuze)} jaar kan volgen`
}

/** De zin onder de jaarkeuze, bij een gekozen jaar. `buren`: of er een buurgemeente overblijft. */
export function standTekst(
  keuze: Exclude<Jaarkeuze, 0>,
  naam: string,
  adressen: number,
  buren: boolean,
): string {
  if (adressen > 0) return `Een ${rang(keuze)} jaar vind je in ${naam} op ${adressenTekst(adressen)}.`
  return (
    `In ${naam} kan je geen ${rang(keuze)} jaar volgen.` +
    (buren ? ' Hieronder zie je in welke gemeenten in de buurt dat wel kan.' : '')
  )
}
