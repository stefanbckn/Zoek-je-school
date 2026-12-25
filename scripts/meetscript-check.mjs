/**
 * Kijkt na of het script van Simple Analytics nog bij de controlecode in scripts/meetscript.ts hoort.
 *
 * Draai met: node scripts/meetscript-check.mjs
 *
 * Klopt de code niet, dan weigert de browser het script en telt de site niemand meer, zonder dat er
 * iets zichtbaar stukgaat. Daarom draait dit bij elke PR die eraan komt, en per kwartaal
 * (.github/workflows/controles.yml). Het past niets aan. Exitcode 1 = nakijken.
 */
import { createHash } from 'node:crypto'
import { MEETSCRIPT_CODE, MEETSCRIPT_URL } from './meetscript.ts'

async function haal(url) {
  const antwoord = await fetch(url, { headers: { origin: 'https://zoekjeschool.be' } })
  if (!antwoord.ok) throw new Error(`${url}: HTTP ${antwoord.status}`)
  return antwoord
}

const fouten = []
const antwoord = await haal(MEETSCRIPT_URL)
const bytes = Buffer.from(await antwoord.arrayBuffer())
const code = `sha512-${createHash('sha512').update(bytes).digest('base64')}`

if (code !== MEETSCRIPT_CODE) fouten.push(`De controlecode klopt niet. Het bestand geeft nu ${code}.`)
// Met `crossorigin` weigert de browser een antwoord zonder deze header, ook als de code klopt.
if (!antwoord.headers.get('access-control-allow-origin')) fouten.push('De header access-control-allow-origin ontbreekt.')
// Hun documentatie zegt niet of data-ignore-metrics ook in de vaste versie werkt; zie vite.config.ts.
if (!bytes.toString('utf8').includes('ignore-metrics')) fouten.push('Het script kent "ignore-metrics" niet: dan gaan de namen van de queryparameters mee.')

for (const f of fouten) console.error(`FOUT  ${f}`)
if (fouten.length === 0) console.log(`${MEETSCRIPT_URL} (${bytes.length} bytes) hoort bij de controlecode.`)

const docs = await (await haal('https://docs.simpleanalytics.com/sri')).text()
const nieuwste = Math.max(...[...docs.matchAll(/\/sri\/v(\d+)\.js/g)].map((m) => Number(m[1])))
const onze = Number(/\/v(\d+)\.js$/.exec(MEETSCRIPT_URL)[1])
if (nieuwste > onze) console.log(`::notice::Simple Analytics heeft versie ${nieuwste}, wij gebruiken ${onze}.`)

process.exit(fouten.length === 0 ? 0 : 1)
