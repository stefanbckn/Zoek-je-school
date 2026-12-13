/**
 * Controleert of package.json en CHANGELOG.md bij elkaar passen. Draait in CI bij elke PR.
 *
 *   npx tsx scripts/versiecheck.ts                    # enkel de huidige stand
 *   npx tsx scripts/versiecheck.ts --vorige 2.18.1    # en of een bump volledig is
 *
 * Waarom: bij 0.4.0 stond na de merge nog "Niet uitgebracht" in de changelog, en de correctie
 * kwam ná de tag. Een regel in de release-skill voorkwam dat niet; een rode check wel.
 *
 * Exitcodes zoals de andere controles: 0 = in orde, 2 = bevindingen, 1 = script stukgelopen.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { controleer } from './changelog.ts'

try {
  const wortel = join(dirname(fileURLToPath(import.meta.url)), '..')
  const versie: string = JSON.parse(readFileSync(join(wortel, 'package.json'), 'utf8')).version
  const changelog = readFileSync(join(wortel, 'CHANGELOG.md'), 'utf8')

  const i = process.argv.indexOf('--vorige')
  const vorige = i !== -1 ? process.argv[i + 1] : undefined
  if (i !== -1 && !vorige) throw new Error('--vorige zonder versie')

  const problemen = controleer(changelog, versie, vorige)
  if (problemen.length === 0) {
    const bump = vorige && vorige !== versie ? ` (van ${vorige})` : ''
    console.log(`Versie en changelog kloppen: ${versie}${bump}.`)
    process.exit(0)
  }
  for (const p of problemen) console.log(`::error file=CHANGELOG.md::${p}`)
  process.exit(2)
} catch (err) {
  console.error('versiecheck liep stuk:', err)
  process.exit(1)
}
