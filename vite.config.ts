import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { haalFietsroute, parsePunt } from './shared/ors.js'
import { alleSteden } from './scripts/gemeenten-afgeleid.ts'
import { voet } from './scripts/gemeentepagina-html.ts'
import { MEETSCRIPT_CODE, MEETSCRIPT_URL, SCHRIFT_CSP } from './scripts/meetscript.ts'
import { gemeenteRef, paginakop, type KopIngang } from './scripts/paginakop.ts'
import { UITVOERMAP } from './scripts/steden.ts'
import { statischeHomepage } from './scripts/statische-homepage.ts'

// package.json is de enige plek waar de versie staat; de footer toont ze via __APP_VERSION__.
// createRequire in plaats van een gewone import, zodat we geen resolveJsonModule nodig hebben.
const __dirname = dirname(fileURLToPath(import.meta.url))

const vraag = createRequire(import.meta.url)
const { version } = vraag('./package.json') as { version: string }
const meta: unknown = vraag('./public/data/meta.json')

/**
 * Bootst de Netlify Function /api/fietsroute na tijdens `npm run dev`, zodat de fietsafstand
 * lokaal werkt zonder `netlify dev`. Gebruikt dezelfde gedeelde logica als de echte functie,
 * dus validatie en aanroep kunnen niet uit elkaar lopen.
 * De key wordt hier server-side gelezen (ORS_API_KEY, géén VITE_-prefix) en bereikt de browser dus niet.
 */
function fietsrouteDevProxy(apiKey: string | undefined): Plugin {
  return {
    name: 'fietsroute-dev-proxy',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/fietsroute', async (req, res) => {
        const stuur = (body: unknown, status: number) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(body))
        }
        const params = new URL(req.url ?? '', 'http://localhost').searchParams
        const van = parsePunt(params.get('van'))
        const naar = parsePunt(params.get('naar'))
        if (!van || !naar) return stuur({ fout: 'Ongeldige coördinaten.' }, 400)
        if (!apiKey) return stuur({ fout: 'Route-service niet geconfigureerd.' }, 503)
        try {
          stuur(await haalFietsroute(van, naar, apiKey), 200)
        } catch (err) {
          console.error('[dev] fietsroute mislukt:', err)
          stuur({ fout: 'Route momenteel niet beschikbaar.' }, 502)
        }
      })
    },
  }
}

/**
 * Zet de scripts die op elke pagina horen in alle HTML-entry points: de zoeker en de
 * uitlegpagina's. Zo staan ze op één plaats, en wordt een pagina die er later bijkomt vanzelf
 * geteld en krijgt ze vanzelf het juiste thema.
 *
 * `order: 'pre'`, zodat Vite de tags daarna nog verwerkt zoals een tag die in de HTML zelf
 * staat: `/thema.js` wordt dan per pagina een relatief pad (`./`, `../`, `../../`), wat `base:
 * './'` vraagt.
 */
function gedeeldeScripts(): Plugin {
  return {
    name: 'gedeelde-scripts',
    transformIndexHtml: {
      order: 'pre',
      handler: () => [
        // Synchroon in de head, vóór de pagina getekend wordt: voorkomt dat het verkeerde thema
        // kort opflitst. Een apart bestand en geen inline script, omdat de CSP geen inline
        // scripts toestaat (zie netlify.toml). Dus geen async of defer toevoegen.
        { tag: 'script', attrs: { src: '/thema.js' }, injectTo: 'head' },
        // Simple Analytics, de enige meting op de site. Bewust ZONDER data-collect-dnt="true":
        // met dat attribuut worden bezoekers die Do Not Track aan hebben staan alsnog geteld.
        // Standaard slaat Simple Analytics die over, en dat respecteert het signaal dat mensen
        // bewust aanzetten. Vereist de CSP-regels naar *.simpleanalyticscdn.com in netlify.toml;
        // zonder die regels wordt het script stil geblokkeerd. Vastgezet op één versie met een
        // controlecode: zie scripts/meetscript.ts.
        // data-ignore-metrics="querykeys": sinds v12 stuurt het script standaard de namen van
        // de queryparameters mee (bij ons lat, q, richting, gemeenten ...). Dat dient om betaald
        // van organisch verkeer te onderscheiden; wij voeren geen advertenties en hebben er dus
        // niets aan. Waarden van ref en UTM blijven wel geteld, de herkomst van 2.13.0 werkt dus
        // nog. Zie https://docs.simpleanalytics.com/script/v12 en issue #78.
        {
          tag: 'script',
          attrs: {
            async: true,
            src: MEETSCRIPT_URL,
            integrity: MEETSCRIPT_CODE,
            crossorigin: 'anonymous',
            'data-ignore-metrics': 'querykeys',
          },
          injectTo: 'body',
        },
      ],
    },
  }
}

/**
 * Zet de kopbalk in de statische pagina's, op de plaats van `<!--kop-->`.
 *
 * Eén bron voor alle statische pagina's: de uitlegpagina's en de stadspagina's. Zonder dit zou
 * de balk op elke pagina met de hand gekopieerd staan, en dan lopen ze uit elkaar. Met de footer
 * is dat al bijna gebeurd (zie het commentaar in uitleg/index.html).
 *
 * `index.html` draagt de markering niet: daar tekent React de echte balk, met knoppen die de
 * panelen ter plaatse openen. Op de andere pagina's doet src/paginapanelen.ts dat voor "Hoe werkt
 * deze site?" en "Over deze site".
 *
 * Een string-transform en geen tag-injectie: de balk is een stuk opmaak met een SVG erin, en
 * dat in de tagbeschrijvingen van Vite gieten levert onleesbare code op.
 */
function gedeeldeKop(): Plugin {
  const MARKERING = '<!--kop-->'
  return {
    name: 'gedeelde-kop',
    transformIndexHtml: {
      order: 'pre',
      handler: (html, ctx) => {
        if (!html.includes(MARKERING)) return html
        // De uitlegpagina's en Schoolschrift markeren hun eigen ingang in de balk.
        const huidige: KopIngang = /^\/uitleg\/(index\.html)?$/.test(ctx.path)
          ? 'uitleg'
          : ctx.path.startsWith('/uitleg/')
            ? 'uitleg-onderdeel'
            : ctx.path.startsWith('/schoolschrift/')
              ? 'schoolschrift'
              : null
        // Een stadspagina geeft haar ref mee aan de kopbalk, net als aan haar eigen links naar de
        // zoeker. Zie ref() in scripts/gemeentepagina-html.ts.
        const slug = /^\/gemeente\/([^/]+)\//.exec(ctx.path)?.[1]
        return {
          html: html.replace(MARKERING, paginakop(huidige, slug ? gemeenteRef(slug) : null)),
          // Enkel op de pagina's mét de balk: dit script zet de themaknop in de juiste stand
          // en bewaart een klik. Mag defer zijn — thema.js in de head heeft het thema dan al
          // toegepast, dus er flitst niets op; dit gaat alleen over de knop zelf.
          tags: [
            { tag: 'script', attrs: { defer: true, src: '/thema-knop.js' }, injectTo: 'body' as const },
            // Opent de twee tekstpanelen boven deze pagina. Zonder dit script blijven het links.
            {
              tag: 'script',
              attrs: { type: 'module', src: '/src/paginapanelen.ts' },
              injectTo: 'body' as const,
            },
          ],
        }
      },
    },
  }
}

/**
 * Zet de footer op de plaats van `<!--voet-->`: in 404.html, Schoolschrift, /privacy/ en
 * /voorwaarden/. De gemeentepagina's roepen `voet()` zelf aan bij het genereren; een met de hand
 * geschreven pagina kan dat niet.
 */
function gedeeldeVoet(): Plugin {
  const MARKERING = '<!--voet-->'
  return {
    name: 'gedeelde-voet',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => (html.includes(MARKERING) ? html.replace(MARKERING, voet()) : html),
    },
  }
}

/**
 * Geeft Schoolschrift een strengere CSP dan de rest van de site, bovenop die uit netlify.toml: de
 * browser past ze allebei toe. Daar staan notities over een kind, dus die pagina mag enkel het
 * telbericht versturen en verder niets. Enkel in de build: de dev-server van Vite heeft inline
 * stijlen en een websocket nodig.
 */
function schriftCsp(): Plugin {
  return {
    name: 'schrift-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler: (_html, ctx) =>
        ctx.path.startsWith('/schoolschrift/')
          ? [
              {
                tag: 'meta',
                attrs: { 'http-equiv': 'Content-Security-Policy', content: SCHRIFT_CSP },
                injectTo: 'head-prepend' as const,
              },
            ]
          : [],
    },
  }
}

/**
 * Zet de statische inhoud van de startpagina binnen `#root`, op de plaats van `<!--statisch-->`.
 * React vervangt ze zodra de app laadt; ze is er voor wie (of wat) geen JavaScript draait. Zie
 * scripts/statische-homepage.ts.
 */
function statischeInhoud(): Plugin {
  const MARKERING = '<!--statisch-->'
  return {
    name: 'statische-inhoud',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => (html.includes(MARKERING) ? html.replace(MARKERING, statischeHomepage()) : html),
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Laadt .env-bestanden zonder prefix-filter, zodat we ORS_API_KEY server-side kunnen lezen.
  // Belangrijk: deze waarde wordt NIET in de client-bundle geïnjecteerd — ze wordt enkel in de
  // dev-middleware hierboven gebruikt, die in Node draait.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      fietsrouteDevProxy(env.ORS_API_KEY),
      gedeeldeScripts(),
      gedeeldeKop(),
      gedeeldeVoet(),
      statischeInhoud(),
      schriftCsp(),
    ],
    define: {
      __APP_VERSION__: JSON.stringify(version),
      __DATASET_META__: JSON.stringify(meta),
    },
    base: './',
    build: {
      rollupOptions: {
        // Twee entry points. `uitleg/index.html` is een echte tweede pagina en geen route in
        // de app: de zoeker heeft geen path-based routing (zie netlify.toml), en de uitleg
        // moet leesbaar en indexeerbaar zijn zonder dat er JavaScript aan te pas komt.
        // De map in het pad blijft behouden in dist/, dus de pagina komt op /uitleg/ te staan
        // zonder dat er een redirect of hostinstelling voor nodig is.
        input: {
          main: resolve(__dirname, 'index.html'),
          uitleg: resolve(__dirname, 'uitleg/index.html'),
          inschrijven: resolve(__dirname, 'uitleg/inschrijven/index.html'),
          scholen: resolve(__dirname, 'uitleg/scholen/index.html'),
          schoolschrift: resolve(__dirname, 'schoolschrift/index.html'),
          privacy: resolve(__dirname, 'privacy/index.html'),
          voorwaarden: resolve(__dirname, 'voorwaarden/index.html'),
          // Netlify toont dist/404.html vanzelf, met status 404, op elk adres dat niet bestaat.
          nietGevonden: resolve(__dirname, '404.html'),
          gemeenten: resolve(__dirname, UITVOERMAP, 'index.html'),
          // De stadspagina's staan niet in git: `npm run prebuild` schrijft ze net vóór deze
          // build weg in gemeente/<slug>/index.html. Ontbreken ze, dan faalt de build hier
          // met een duidelijke fout, en dat is beter dan stil een pagina minder deployen.
          // alleSteden() leest vestigingen.json zelf in (dezelfde gecommitte dataset als
          // genereer-gemeentepaginas.ts), zodat deze lijst nooit kan afwijken van wat er
          // effectief op gemeente/ staat.
          ...Object.fromEntries(
            alleSteden().map((stad) => [
              `gemeente-${stad.slug}`,
              resolve(__dirname, UITVOERMAP, stad.slug, 'index.html'),
            ]),
          ),
        },
      },
    },
    server: {
      port: process.env.PORT ? Number(process.env.PORT) : 5173,
    },
  }
})
