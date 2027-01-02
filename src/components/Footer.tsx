import type { DatasetMeta } from '../types'
import { SteunKnop } from './SteunKnop'

export function Footer({
  meta,
  onOverOpen,
}: {
  meta: DatasetMeta | null
  onOverOpen: () => void
}) {
  const datum = meta
    ? new Date(meta.opgehaaldOp).toLocaleDateString('nl-BE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  return (
    <footer className="border-t border-rand px-4 py-3 text-xs text-zacht">
      {/* De korte disclaimer staat hier en niet enkel achter de link: wie nooit op "Over deze
          site" klikt, moet toch gezien hebben dat dit geen officiële bron is. De volledige
          tekst zit in OverPanel. */}
      <p className="text-inkt">
        Geen officiële bron: de fiche van Onderwijs en Vorming gaat altijd voor.{' '}
        <button type="button" onClick={onOverOpen} className="underline underline-offset-2">
          Over deze site
        </button>{' '}
        ·{' '}
        {/* Een gewone link en geen paneel: dit is naslag met een eigen URL, zodat ernaar
            gelinkt kan worden en zoekmachines ze kunnen vinden. Het helppaneel blijft een
            overlay, want dat lees je terwijl je de zoeker gebruikt. */}
        <a href="/uitleg/" className="underline underline-offset-2">
          Het secundair onderwijs uitgelegd
        </a>{' '}
        ·{' '}
        {/* De enige weg van de zoeker naar de gemeentepagina's, en bewust enkel hier: zie
            docs/onderzoek/gemeentepaginas.md. Zoekmachines vinden ze zo via een gewone link. */}
        <a href="/gemeente/" className="underline underline-offset-2">
          Scholen per gemeente
        </a>{' '}
        ·{' '}
        <a href="/privacy/" className="underline underline-offset-2">
          Privacy
        </a>{' '}
        ·{' '}
        <a href="/voorwaarden/" className="underline underline-offset-2">
          Gebruiksvoorwaarden
        </a>
      </p>
      {meta && (
        <p className="mt-1">
          Data opgehaald op {datum} · Bron:{' '}
          <a href={meta.bron[0]} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            Onderwijs en Vorming
          </a>{' '}
          · {meta.aantalVestigingen} vestigingen op {meta.aantalCampussen} adressen in
          Vlaanderen en Brussel
        </p>
      )}
      {/* Verplichte attributie voor de fietsroute. De voorwaarden van HeiGIT eisen deze
          vermelding letterlijk, en hun routeresultaten staan onder CC-BY-SA 4.0. Staat
          buiten de meta-check: ontbreekt meta.json, dan verdwijnt de bronvermelding wel maar
          deze niet. Zie CLAUDE.md. */}
      <p className="mt-1">
        Fietsroutes ©{' '}
        <a href="https://openrouteservice.org/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          openrouteservice
        </a>{' '}
        by HeiGIT · Kaart en routes op basis van data van{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          OpenStreetMap
        </a>
      </p>
      {/* Verplichte attributie voor het reisadvies: Transitous vraagt een zichtbare link naar
          hun bronnenpagina. Zie CLAUDE.md. */}
      <p className="mt-1">
        Reisadvies openbaar vervoer via{' '}
        <a href="https://transitous.org/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
          Transitous
        </a>{' '}
        ·{' '}
        <a
          href="https://transitous.org/sources/"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          Bronnen van de dienstregelingen
        </a>
      </p>
      {/* Contactgegevens staan hier niet voor de sier. Transitous vraagt bij browsergebruik
          contactinfo op de site zelf, omdat een browser geen eigen User-Agent kan meesturen en
          de Referer dus de enige manier is waarop zij ons herkennen. De broncodelink is de
          "way to get the source" die artikel 13 van de AGPL van een webapp vraagt. Beide dus
          niet weghalen. Zie CLAUDE.md. */}
      <p className="mt-1">
        Vragen of een fout gezien?{' '}
        <a href="mailto:info@zoekjeschool.be" className="underline underline-offset-2">
          info@zoekjeschool.be
        </a>{' '}
        ·{' '}
        <a
          href="https://github.com/stefanbckn/Zoek-je-school"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          Broncode
        </a>{' '}
        onder AGPL-3.0 · © 2026 Stefan Bocken
      </p>
      {/* Het versienummer komt uit package.json via __APP_VERSION__ (zie vite.config.ts), zodat
          het niet apart bijgehouden moet worden en dus niet stil kan verouderen. */}
      <p className="mt-1">
        Versie {__APP_VERSION__} ·{' '}
        <a
          href="https://github.com/stefanbckn/Zoek-je-school/blob/main/CHANGELOG.md"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          Wat er veranderde
        </a>
      </p>
      {/* De steunknop staat helemaal onderaan, ná het versienummer: tussen de bronvermeldingen
          onderbreekt een gekleurd blok een voettekst die verder uit fijne regels bestaat, en dat
          leest als een banner. Achteraan sluit hij de pagina af. */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SteunKnop />
        {/* De badge is de prijs voor het gratis plan van Simple Analytics: zonder badge in de
            footer sluiten ze het dashboard af. Bewust lokaal in `public/` en niet van
            simpleanalyticsbadges.com: zo komt er geen extra verzoek bij (ook niet voor wie Do
            Not Track aan heeft en dus niet geteld wordt), blijft de CSP ongewijzigd, en heeft
            hij vaste kleuren in plaats van het systeemthema te volgen terwijl de site een eigen
            themaknop heeft. Er zijn twee varianten, gewisseld via `.sa-badge-licht` en
            `.sa-badge-donker` in index.css. Getoond op 36px hoog, naast de steunknop; `rx` in de
            SVG is daarop afgestemd, zodat de hoek er net als bij die knop 6px uitziet.
            `referrerpolicy="origin"` neemt hun embedcode over: ze zien enkel het domein.
            De drie uitlegpagina's dragen een handgeschreven kopie; wijzigt hier iets, pas die
            mee aan. */}
        <a
          href="https://www.simpleanalytics.com/?utm_source=zoekjeschool.be&utm_content=badge"
          target="_blank"
          rel="noopener"
          referrerPolicy="origin"
          className="rounded-md"
        >
          <img
            src="/simple-analytics-badge.svg"
            alt="Bezoekers geteld met Simple Analytics, privacyvriendelijk"
            width={151}
            height={36}
            className="sa-badge-licht h-9 w-auto"
          />
          <img
            src="/simple-analytics-badge-donker.svg"
            alt="Bezoekers geteld met Simple Analytics, privacyvriendelijk"
            width={151}
            height={36}
            loading="lazy"
            className="sa-badge-donker h-9 w-auto"
          />
        </a>
      </div>
    </footer>
  )
}
