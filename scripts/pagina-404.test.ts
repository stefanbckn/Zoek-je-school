import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// De bron, niet de build: Vite vult de markeringen pas in bij `npm run build`.
const html = readFileSync(new URL('../404.html', import.meta.url), 'utf8')

describe('404.html', () => {
  it('heeft precies één h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('blijft uit zoekmachines: noindex en geen canonical', () => {
    expect(html).toContain('<meta name="robots" content="noindex" />')
    expect(html).not.toContain('rel="canonical"')
  })

  // Netlify toont deze pagina op elk onbestaand adres. Zonder base zoekt ze haar opmaak op
  // /een/fout/assets/ in plaats van op /assets/.
  it('zet base vóór elke andere tag met een adres', () => {
    const eerste = /<(\w+)[^>]*\s(?:href|src)="([^"]*)"/.exec(html)
    expect(eerste?.slice(1)).toEqual(['base', '/'])
  })

  it('heeft een knop naar de startpagina', () => {
    expect(html).toMatch(/<a\s[^>]*href="\/"[^>]*>\s*Naar de startpagina\s*<\/a/)
  })

  it('draagt de markeringen voor de kopbalk en de footer', () => {
    expect(html.match(/<!--kop-->/g)).toHaveLength(1)
    expect(html.match(/<!--voet-->/g)).toHaveLength(1)
  })
})
