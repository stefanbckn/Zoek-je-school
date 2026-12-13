/**
 * Leest de koppen van CHANGELOG.md en controleert of ze kloppen met de versie in package.json.
 *
 * Gebruikt door scripts/versiecheck.ts (in CI bij elke PR) en scripts/releasenotes.ts (de tekst
 * van de GitHub Release na een merge). Eén parser voor beide, zodat de check en de Release nooit
 * een andere kop als "de versie" zien.
 *
 * Het kopformaat is dat van de bestaande changelog: `## 2.18.1 — 11 december 2026`, of
 * `## Niet uitgebracht` tijdens het werk op een versie-branch.
 */

export interface Kop {
  /** De volledige koptekst zonder `## `. */
  titel: string
  /** Het versienummer, of null bij een kop zonder nummer (zoals "Niet uitgebracht"). */
  versie: string | null
  /** Of er na het nummer een datum staat. */
  heeftDatum: boolean
  /** Regelnummer (vanaf 0) van de kop zelf. */
  regel: number
}

const NIET_UITGEBRACHT = /^niet uitgebracht$/i
const VERSIEKOP = /^(\d+\.\d+\.\d+)(?:\s+[—–-]\s+(.+))?$/
const DATUM = /^\d{1,2} (januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december) \d{4}$/

export function koppen(tekst: string): Kop[] {
  const resultaat: Kop[] = []
  tekst.split('\n').forEach((lijn, regel) => {
    if (!lijn.startsWith('## ')) return
    const titel = lijn.slice(3).trim()
    const m = VERSIEKOP.exec(titel)
    resultaat.push({
      titel,
      versie: m ? m[1] : null,
      heeftDatum: m?.[2] !== undefined && DATUM.test(m[2].trim()),
      regel,
    })
  })
  return resultaat
}

/**
 * Geeft de problemen terug; een lege lijst betekent dat alles klopt.
 *
 * @param versie   de versie in package.json van de PR
 * @param vorige   de versie in package.json van de base-branch, als die gekend is
 */
export function controleer(tekst: string, versie: string, vorige?: string): string[] {
  const problemen: string[] = []
  const alle = koppen(tekst)
  const eersteVersie = alle.find((k) => k.versie !== null)
  const nietUitgebracht = alle.find((k) => NIET_UITGEBRACHT.test(k.titel))
  const gebumpt = vorige !== undefined && vorige !== versie

  if (!eersteVersie) {
    return ['CHANGELOG.md heeft geen enkele kop met een versienummer.']
  }

  if (eersteVersie.versie !== versie) {
    problemen.push(
      `De bovenste versie in CHANGELOG.md is ${eersteVersie.versie}, maar package.json staat op ${versie}.`,
    )
  } else if (!eersteVersie.heeftDatum) {
    problemen.push(
      `De kop van ${versie} in CHANGELOG.md heeft geen datum. Verwacht: "## ${versie} — <dag> <maand> <jaar>", bv. "1 maart 2027".`,
    )
  }

  if (gebumpt && nietUitgebracht) {
    problemen.push(
      `De versie gaat van ${vorige} naar ${versie}, maar CHANGELOG.md heeft nog een kop "${nietUitgebracht.titel}". ` +
        'Maak daar de versiekop met datum van, in deze PR.',
    )
  }

  if (nietUitgebracht && nietUitgebracht.regel > eersteVersie.regel) {
    problemen.push(`De kop "${nietUitgebracht.titel}" staat onder een versiekop; hij hoort bovenaan.`)
  }

  return problemen
}

/** De tekst onder de kop van één versie, tot de volgende `## `-kop. Null als die versie er niet is. */
export function sectie(tekst: string, versie: string): string | null {
  const lijnen = tekst.split('\n')
  const alle = koppen(tekst)
  const i = alle.findIndex((k) => k.versie === versie)
  if (i === -1) return null
  const begin = alle[i].regel + 1
  const eind = i + 1 < alle.length ? alle[i + 1].regel : lijnen.length
  return lijnen.slice(begin, eind).join('\n').trim()
}
