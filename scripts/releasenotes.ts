/**
 * Haalt de changelog-tekst van één versie uit CHANGELOG.md, voor de GitHub Release.
 *
 *   node scripts/releasenotes.ts 2.18.2           # de tekst onder de kop
 *   node scripts/releasenotes.ts 2.18.2 --titel   # de kop zelf: "2.18.2 — 13 december 2026"
 *
 * Gebruikt door .github/workflows/release.yml. CHANGELOG.md is de bron, de Release de kopie;
 * de titel is de volledige kop, zoals bij de Releases die met de hand gemaakt zijn.
 * Exitcode 1 als de versie geen sectie heeft: dan liever geen Release dan een lege.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { koppen, sectie } from './changelog.ts'

const versie = process.argv[2]
if (!versie) {
  console.error('Gebruik: node scripts/releasenotes.ts <versie> [--titel]')
  process.exit(1)
}

const wortel = join(dirname(fileURLToPath(import.meta.url)), '..')
const changelog = readFileSync(join(wortel, 'CHANGELOG.md'), 'utf8')
const uitvoer = process.argv.includes('--titel')
  ? koppen(changelog).find((k) => k.versie === versie)?.titel
  : sectie(changelog, versie)

if (!uitvoer) {
  console.error(`CHANGELOG.md heeft geen sectie voor ${versie}.`)
  process.exit(1)
}
console.log(uitvoer)
