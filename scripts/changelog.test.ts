import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { controleer, koppen, sectie } from './changelog.ts'

const UITGEBRACHT = `# Wat er veranderde

Inleiding.

---

## 2.18.1 — 11 december 2026

Een onderhoudsversie.

**Achter de schermen**

- Pakketten bijgewerkt.

## 2.18.0 — 11 december 2026

Gemeenten.
`

const NIET_UITGEBRACHT = UITGEBRACHT.replace('---\n', '---\n\n## Niet uitgebracht\n\nIets nieuws.\n')

describe('koppen', () => {
  it('leest versie en datum uit de kop', () => {
    const [eerste] = koppen(UITGEBRACHT)
    expect(eerste).toMatchObject({ versie: '2.18.1', heeftDatum: true })
  })

  it('herkent een kop zonder nummer', () => {
    expect(koppen(NIET_UITGEBRACHT)[0]).toMatchObject({ titel: 'Niet uitgebracht', versie: null })
  })

  it('telt een kop zonder geldige datum niet als gedateerd', () => {
    expect(koppen('## 3.0.0 — binnenkort\n')[0].heeftDatum).toBe(false)
    expect(koppen('## 3.0.0\n')[0].heeftDatum).toBe(false)
  })
})

describe('controleer', () => {
  it('keurt een kloppende stand goed, met en zonder bump', () => {
    expect(controleer(UITGEBRACHT, '2.18.1')).toEqual([])
    expect(controleer(UITGEBRACHT, '2.18.1', '2.18.0')).toEqual([])
  })

  it('laat "Niet uitgebracht" toe zolang de versie niet stijgt', () => {
    expect(controleer(NIET_UITGEBRACHT, '2.18.1', '2.18.1')).toEqual([])
  })

  it('weigert een bump met nog "Niet uitgebracht" erin (de fout van 0.4.0)', () => {
    expect(controleer(NIET_UITGEBRACHT, '2.18.1', '2.18.0')).toHaveLength(1)
  })

  it('weigert een package.json die niet bij de bovenste kop past', () => {
    expect(controleer(UITGEBRACHT, '2.18.2', '2.18.1')[0]).toMatch(/2\.18\.1.*2\.18\.2/)
  })

  it('weigert een versiekop zonder datum', () => {
    expect(controleer('## 2.18.2\n\nTekst.\n', '2.18.2')).toHaveLength(1)
  })

  it('weigert "Niet uitgebracht" onder een versiekop', () => {
    const fout = UITGEBRACHT + '\n## Niet uitgebracht\n'
    expect(controleer(fout, '2.18.1')).toHaveLength(1)
  })

  it('keurt de echte CHANGELOG.md goed tegen de echte package.json', () => {
    const tekst = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8')
    const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
    expect(controleer(tekst, version)).toEqual([])
  })
})

describe('sectie', () => {
  it('geeft de tekst onder één versie, zonder de volgende kop', () => {
    const s = sectie(UITGEBRACHT, '2.18.1')
    expect(s).toMatch(/^Een onderhoudsversie\./)
    expect(s).toMatch(/Pakketten bijgewerkt\.$/)
    expect(s).not.toContain('Gemeenten')
  })

  it('geeft de laatste sectie tot het einde', () => {
    expect(sectie(UITGEBRACHT, '2.18.0')).toBe('Gemeenten.')
  })

  it('geeft null voor een onbekende versie', () => {
    expect(sectie(UITGEBRACHT, '9.9.9')).toBeNull()
  })
})
