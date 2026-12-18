import { useEffect, useMemo, useRef, useState } from 'react'
import { ActieveFilters } from './components/ActieveFilters'
import { DetailPanel } from './components/DetailPanel'
import { FilterPanel } from './components/FilterPanel'
import { Footer } from './components/Footer'
import { HelpPanel } from './components/HelpPanel'
import { MatrixPanel } from './components/MatrixPanel'
import { OverPanel } from './components/OverPanel'
import { Beeldmerk } from './components/Beeldmerk'
import { MapView } from './components/MapView'
import { ResultList } from './components/ResultList'
import { SearchBar } from './components/SearchBar'
import { ThemaToggle } from './components/ThemaToggle'
import { VergelijkBalk } from './components/VergelijkBalk'
import { VergelijkPanel } from './components/VergelijkPanel'
import {
  heeftAanbod,
  richtingMatcht,
  scholenMetAanbod,
  verborgenOmschrijving,
  zevendeLeerjaarCodes,
} from './lib/aanbod'
import { haversineKm } from './lib/haversine'
import { telPerRichting } from './lib/matrix'
import { richtingInKeuzes, voegKeuzesToe } from './lib/richtingkeuze'
import { NET_OPTIONS } from './lib/net'
import { PROVINCIE_OPTIONS } from './lib/provincie'
import { useSearchState } from './lib/useSearchState'
import { MAX_VERGELIJK, toggleVergelijking } from './lib/vergelijking'
import { heeftInvoer, LEEG_BLAD, zonderCampus } from './lib/beslisblad'
import type { Beslisblad } from './lib/beslisblad'
import { useVestigingen } from './lib/useVestigingen'
import { bouwVervolgIndex } from './lib/vervolg'
import type { CampusMetAfstand, SchoolOpCampus } from './types'

type Weergave = 'lijst' | 'kaart'

function App() {
  const { campussen, studierichtingen, meta, loading, error } = useVestigingen()
  const { state, update } = useSearchState()
  const [geselecteerd, setGeselecteerd] = useState<{
    campus: CampusMetAfstand
    school: SchoolOpCampus
  } | null>(null)
  const [weergave, setWeergave] = useState<Weergave>('lijst')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const balkRef = useRef<HTMLDivElement>(null)
  const kaartRef = useRef<HTMLDivElement>(null)
  // Het uitklapmenu op een telefoon sluit zichzelf niet: <details> blijft openstaan zodra een
  // knop erin een paneel opent, en na het kiezen van een richting stond het menu nog over de
  // resultaten. Daarom houden we het element vast om het bij een klik dicht te zetten.
  const menuRef = useRef<HTMLDetailsElement>(null)
  /**
   * De shortlist: id's van campussen, in de volgorde waarin ze aangevinkt zijn.
   *
   * Bewust géén URL-state, in tegenstelling tot de filters. De querystring beschrijft wát er
   * gezocht wordt; een shortlist is een tussenstap in het kijken, net als hoe ver iemand
   * gescrold heeft. Wie de vergelijking wil bewaren, drukt ze af — dat is de gekozen
   * exportvorm.
   */
  const [vergelijking, setVergelijking] = useState<string[]>([])
  const [vergelijkOpen, setVergelijkOpen] = useState(false)
  /**
   * Het beslisblad uit het vergelijkingsvenster. Hier en niet in het venster zelf, zodat het
   * sluiten en opnieuw openen van dat venster niets wist. Bewaard wordt het nergens: zie
   * `lib/beslisblad.ts`. Wat er wél gebeurt, is waarschuwen voor het verloren gaat.
   */
  const [blad, setBlad] = useState<Beslisblad>(LEEG_BLAD)
  const bladIngevuld = heeftInvoer(blad)

  // Herladen of de tab sluiten met iets ingevuld: dan vraagt de browser of je echt weg wil. De
  // tekst van die vraag kiest de browser zelf; een eigen tekst negeren ze allemaal.
  useEffect(() => {
    if (!bladIngevuld) return
    function voorVertrek(e: BeforeUnloadEvent) {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', voorVertrek)
    return () => window.removeEventListener('beforeunload', voorVertrek)
  }, [bladIngevuld])

  /**
   * Een adres uit de vergelijking halen, vanuit de balk of vanuit de lijst. Staan er notities of
   * keuzes bij, dan eerst vragen: die gaan mee weg.
   */
  function haalUitVergelijking(id: string) {
    if (
      heeftInvoer(blad, id) &&
      !window.confirm(
        'Bij dit adres staan notities of keuzes in "Jullie keuze". Haal je het uit de vergelijking, dan zijn die weg.',
      )
    ) {
      return
    }
    setVergelijking((huidig) => huidig.filter((x) => x !== id))
    setBlad((b) => zonderCampus(b, id))
  }

  function wisVergelijking() {
    if (
      bladIngevuld &&
      !window.confirm('Alle notities en keuzes in "Jullie keuze" gaan mee weg. Toch wissen?')
    ) {
      return
    }
    setVergelijking([])
    setBlad(LEEG_BLAD)
  }

  const actieveFilters =
    state.netten.length +
    state.provincies.length +
    state.gemeenten.length +
    state.finaliteiten.length +
    state.domeinen.length +
    state.richtingKeuzes.length +
    (state.tekst.trim() ? 1 : 0) +
    (state.richting.trim() ? 1 : 0) +
    (state.toonZonderAanbod ? 1 : 0)

  // Alleen netten aanbieden die in de dataset voorkomen. 'Officieel gesubsidieerd' (OCMW,
  // intercommunale) bestaat als categorie maar heeft in de huidige dataset geen enkele school;
  // dat als vinkje tonen levert enkel een filter op die gegarandeerd niets teruggeeft.
  const netOpties = useMemo(() => {
    const aanwezig = new Set(campussen.flatMap((c) => c.scholen.map((s) => s.net)))
    // Een net dat wél aangevinkt staat maar in de data ontbreekt, tonen we toch — anders zie je
    // 0 resultaten zonder enig zichtbaar vinkje om weer uit te zetten.
    return NET_OPTIONS.filter((n) => aanwezig.has(n) || state.netten.includes(n))
  }, [campussen, state.netten])

  // Zelfde redenering als bij de netten: enkel wat in de data zit, plus wat aangevinkt staat.
  const provincieOpties = useMemo(() => {
    const aanwezig = new Set(campussen.map((c) => c.provincie))
    return PROVINCIE_OPTIONS.filter((p) => aanwezig.has(p) || state.provincies.includes(p))
  }, [campussen, state.provincies])

  // Stabiele referentie: anders herstart DetailPanel's fietsroute-effect bij elke
  // ongerelateerde re-render (bv. lijst/kaart wisselen) terwijl het paneel open staat.
  const zoeklocatie = useMemo(
    () => (state.lat !== null && state.lon !== null ? { lat: state.lat, lon: state.lon } : null),
    [state.lat, state.lon],
  )

  const {
    zichtbareCampussen,
    verborgenZonderAanbod,
    verborgenLegeScholen,
    gemeenteTellingen,
    matrixCampussen,
  } = useMemo(() => {
    const tekstLower = state.tekst.trim().toLowerCase()
    const richtingTerm = state.richting.trim()
    const filtertOpAanbod =
      richtingTerm.length > 0 ||
      state.finaliteiten.length > 0 ||
      state.domeinen.length > 0 ||
      state.richtingKeuzes.length > 0

    const naSchoolFilters = campussen
      .map((c) => ({
        ...c,
        scholen: c.scholen.filter((s) => {
          if (state.netten.length > 0 && !state.netten.includes(s.net)) return false
          if (tekstLower && !s.naam.toLowerCase().includes(tekstLower)) return false
          return true
        }),
      }))
      .filter((c) => {
        if (c.scholen.length === 0) return false
        if (state.provincies.length > 0 && !state.provincies.includes(c.provincie)) return false
        // De gemeentefilter staat bewust NIET hier maar helemaal achteraan: de tellingen achter
        // de gemeentenamen moeten zeggen hoeveel resultaten je krijgt als je er één aanvinkt,
        // en dat kan alleen als ze berekend zijn op de lijst zónder die filter erop.
        return true
      })

    // Aanbodfilters gelden op adresniveau, niet per school: scholen die een campus delen
    // vullen elkaars aanbod aan, en wie op "Latijn" zoekt wil dat adres zien — ook als
    // de richting bij de buurschool op hetzelfde adres hoort. Zie .claude/rules/datamodel.md.
    //
    // Ze staan apart van de filters hierboven omdat de matrix de lijst nodig heeft zoals ze
    // eruitziet zónder deze filters: anders zou het aanklikken van één richting elke andere cel
    // op 0 zetten. Zelfde redenering als bij de tellingen per gemeente.
    const gefilterd = !filtertOpAanbod
      ? naSchoolFilters
      : naSchoolFilters.filter((c) =>
          c.scholen.some((s) =>
            s.richtingen.some((r) => {
              if (state.finaliteiten.length > 0) {
                if (r.finaliteit === null) return false
                if (!state.finaliteiten.includes(r.finaliteit)) return false
              }
              if (state.domeinen.length > 0) {
                if (r.domeinCode === null || !state.domeinen.includes(r.domeinCode)) return false
              }
              // Code én graad: dezelfde richting bestaat in de tweede en de derde graad, en de
              // matrix belooft het aantal van één cel.
              if (state.richtingKeuzes.length > 0 && !richtingInKeuzes(r, state.richtingKeuzes)) {
                return false
              }
              return richtingMatcht(r, richtingTerm)
            }),
          ),
        )

    const metAfstand: CampusMetAfstand[] = gefilterd.map((c) => ({
      ...c,
      afstandKm:
        state.lat !== null && state.lon !== null && c.lat !== null && c.lon !== null
          ? haversineKm(state.lat, state.lon, c.lat, c.lon)
          : null,
    }))

    const binnenStraal = metAfstand.filter((c) => {
      const zoektLocatie = state.lat !== null && state.lon !== null
      if (!zoektLocatie || state.straalKm === null) return true
      // Geen coördinaten bekend voor deze campus: kan niet binnen een straal vallen.
      if (c.afstandKm === null) return false
      return c.afstandKm <= state.straalKm
    })

    if (state.lat !== null && state.lon !== null) {
      // Resterende null hier betekent: campus heeft geen coördinaten in de bron — achteraan.
      binnenStraal.sort((a, b) => (a.afstandKm ?? Infinity) - (b.afstandKm ?? Infinity))
    }

    // Hoeveel adressen elke gemeente oplevert, berekend op alles behalve de gemeentefilter
    // zelf. Anders zou een aangevinkte gemeente alle andere op 0 zetten en was het cijfer
    // waardeloos. Adressen zonder aanbod tellen alleen mee als de bezoeker ze ook te zien
    // krijgt, zodat het getal klopt met wat er na het aanvinken in de lijst staat.
    const telbaar = state.toonZonderAanbod ? binnenStraal : binnenStraal.filter((c) => heeftAanbod(c))
    const gemeenteTellingen = new Map<string, number>()
    for (const c of telbaar) {
      gemeenteTellingen.set(c.gemeente, (gemeenteTellingen.get(c.gemeente) ?? 0) + 1)
    }

    // Waarop de matrix haar tellers baseert: dezelfde plaatsfilters als de lijst (net, naam,
    // provincie, gemeente, straal), maar zónder de aanbodfilters. Klik je in de matrix op één
    // richting, dan moet elke andere cel blijven zeggen hoeveel adressen er in jouw buurt zijn.
    const matrixCampussen = naSchoolFilters.filter((c) => {
      if (state.gemeenten.length > 0 && !state.gemeenten.includes(c.gemeente)) return false
      if (state.lat === null || state.lon === null || state.straalKm === null) return true
      if (c.lat === null || c.lon === null) return false
      return haversineKm(state.lat, state.lon, c.lat, c.lon) <= state.straalKm
    })

    const naGemeente =
      state.gemeenten.length === 0
        ? binnenStraal
        : binnenStraal.filter((c) => state.gemeenten.includes(c.gemeente))

    // Adressen zonder studieaanbod als láátste stap eruit, na alle andere filters. Zo telt
    // `verborgenZonderAanbod` alleen wat door dít filter wegvalt en niet door een ander —
    // dat cijfer staat in de UI, dus het moet kloppen met wat de bezoeker terugkrijgt als hij
    // het vinkje aanzet. (Filtert iemand op finaliteit of richting, dan zijn lege adressen daar
    // al uit gevallen en is dit cijfer terecht 0.)
    if (state.toonZonderAanbod) {
      return {
        zichtbareCampussen: naGemeente,
        verborgenZonderAanbod: 0,
        verborgenLegeScholen: 0,
        gemeenteTellingen,
        matrixCampussen,
      }
    }

    // Twee lagen, allebei van dezelfde schakelaar. Eerst de adressen waar geen enkele school
    // aanbod heeft, daarna binnen de overblijvende adressen de losse schoolrijen zonder
    // richting. Zonder die tweede laag blijft een lege school meeliften op een adres dat
    // dankzij de buren zichtbaar is, en leest de bezoeker daar het aanbod van die buren —
    // zie issue #23.
    const metAanbod = naGemeente.filter((c) => heeftAanbod(c))
    return {
      zichtbareCampussen: metAanbod.map(scholenMetAanbod),
      verborgenZonderAanbod: naGemeente.length - metAanbod.length,
      verborgenLegeScholen: metAanbod.reduce(
        (n, c) => n + c.scholen.filter((s) => s.richtingen.length === 0).length,
        0,
      ),
      gemeenteTellingen,
      matrixCampussen,
    }
  }, [
    campussen,
    state.lat,
    state.lon,
    state.straalKm,
    state.netten,
    state.provincies,
    state.gemeenten,
    state.tekst,
    state.finaliteiten,
    state.richting,
    state.domeinen,
    state.richtingKeuzes,
    state.toonZonderAanbod,
  ])

  /**
   * De gemeenten die de filterkolom aanbiedt: enkel die in de huidige resultaten voorkomen.
   * Met 245 gemeenten in heel Vlaanderen en Brussel is een volledige lijst geen filter meer,
   * en een gemeente aanbieden waar na de andere filters niets meer staat, levert gegarandeerd
   * 0 resultaten op. Aangevinkte gemeenten blijven altijd staan, ook als ze op 0 vallen —
   * anders zie je een lege pagina zonder vinkje om weer uit te zetten.
   */
  const gemeenteOpties = useMemo(() => {
    const namen = new Set(gemeenteTellingen.keys())
    for (const g of state.gemeenten) namen.add(g)
    return [...namen].sort((a, b) => a.localeCompare(b, 'nl'))
  }, [gemeenteTellingen, state.gemeenten])

  /**
   * De aangevinkte campussen, afgeleid uit de vólledige dataset en niet uit `zichtbareCampussen`.
   * Dat is met opzet: wie er twee aanvinkt en daarna de gemeentefilter aanpast, mag zijn
   * shortlist niet zien verdampen. Ook de netfilter geldt hier niet — in de vergelijking hoort
   * te staan wat er écht op dat adres zit, niet wat er van de netfilter overblijft. De enige
   * uitzondering is de schakelaar "zonder studieaanbod": die verbergt hier dezelfde lege
   * schoolrijen als in de lijst, anders duikt de rij die daar net verdween hier weer op.
   */
  const vergelekenCampussen = useMemo<CampusMetAfstand[]>(() => {
    const perId = new Map(campussen.map((c) => [c.id, c]))
    return vergelijking.flatMap((id) => {
      const vol = perId.get(id)
      if (!vol) return []
      // Lege schoolrijen gaan wél weg, net als in de lijst: een rij zonder één richting zegt
      // niets in een vergelijking en leest daar het aanbod van de buren op hetzelfde adres.
      const campus = state.toonZonderAanbod || !heeftAanbod(vol) ? vol : scholenMetAanbod(vol)
      return [
        {
          ...campus,
          afstandKm:
            state.lat !== null && state.lon !== null && campus.lat !== null && campus.lon !== null
              ? haversineKm(state.lat, state.lon, campus.lat, campus.lon)
              : null,
        },
      ]
    })
  }, [campussen, vergelijking, state.lat, state.lon, state.toonZonderAanbod])

  /**
   * De namen achter `richtingKeuzes`, voor de chips onder de zoekbalk en in de filterkolom. Een
   * code die niet in de catalogus staat (bewerkte URL) valt terug op de code zelf: de chip
   * blijft dan zichtbaar en wegklikbaar in plaats van een onverklaarbaar lege lijst achter te
   * laten.
   */
  const richtingNamen = useMemo(
    () => new Map(studierichtingen.map((s) => [s.code, s.naam])),
    [studierichtingen],
  )

  /** Per richting en graad: op hoeveel adressen binnen de plaatsfilters. Zelfde als de matrix. */
  const richtingTellingen = useMemo(() => telPerRichting(matrixCampussen), [matrixCampussen])

  /**
   * De codes van de zevende leerjaren, voor de volgorde binnen de derde graad. Eén keer uit de
   * catalogus gehaald in plaats van per paneel: het detail- en het vergelijkpaneel gebruiken
   * dezelfde set.
   */
  const zevendeCodes = useMemo(() => zevendeLeerjaarCodes(studierichtingen), [studierichtingen])

  /**
   * Waar de matrix haar aantallen op telt, in woorden. Volgt dezelfde volgorde als de
   * filterpijplijn: de gemeente is specifieker dan de straal, en die weer specifieker dan de
   * provincie.
   */
  const gebiedLabel = useMemo(() => {
    if (state.gemeenten.length > 0) return `in ${state.gemeenten.join(', ')}`
    if (state.lat !== null && state.lon !== null && state.straalKm !== null) {
      return state.label
        ? `binnen ${state.straalKm} km van ${state.label}`
        : `binnen ${state.straalKm} km`
    }
    if (state.provincies.length > 0) return `in ${state.provincies.join(', ')}`
    return null
  }, [state.gemeenten, state.lat, state.lon, state.straalKm, state.label, state.provincies])

  const verborgen = verborgenOmschrijving(verborgenZonderAanbod, verborgenLegeScholen)

  /**
   * Sluiten zet de balk bovenaan: wie diep in de vorige lijst zat, staat anders midden in een
   * lijst die intussen een andere is. Geldt voor "Klaar" in de kop en de knop in de voet.
   */
  function sluitFilters() {
    setFiltersOpen(false)
    requestAnimationFrame(() => balkRef.current?.scrollIntoView({ block: 'start' }))
  }

  // Zelfde afspraak als bij de panelen: wat het scherm overneemt, sluit met Escape.
  useEffect(() => {
    if (!filtersOpen) return
    function opToets(e: KeyboardEvent) {
      if (e.key === 'Escape') setFiltersOpen(false)
    }
    document.addEventListener('keydown', opToets)
    return () => document.removeEventListener('keydown', opToets)
  }, [filtersOpen])

  function selecteer(campus: CampusMetAfstand, school: SchoolOpCampus) {
    setGeselecteerd({ campus, school })
  }

  /**
   * Waar elke school een derde graad heeft, over de vólledige dataset: een filter mag het adres
   * waar de derde graad zit niet verbergen. Zie `lib/vervolg.ts`.
   */
  const vervolgIndex = useMemo(
    () => bouwVervolgIndex(campussen, zevendeCodes),
    [campussen, zevendeCodes],
  )

  /**
   * Opent vanuit een fiche de fiche van een ander adres van dezelfde school. Net als bij de
   * vergelijking uit de volledige dataset, met enkel de schakelaar "zonder studieaanbod" erop.
   */
  function openAdres(campusId: string, schoolnummer: string) {
    const vol = campussen.find((c) => c.id === campusId)
    if (!vol) return
    const campus = state.toonZonderAanbod || !heeftAanbod(vol) ? vol : scholenMetAanbod(vol)
    const school = campus.scholen.find((s) => s.schoolnummer === schoolnummer) ?? campus.scholen[0]
    if (!school) return
    selecteer(
      {
        ...campus,
        afstandKm:
          state.lat !== null && state.lon !== null && campus.lat !== null && campus.lon !== null
            ? haversineKm(state.lat, state.lon, campus.lat, campus.lon)
            : null,
      },
      school,
    )
  }

  /**
   * Bij het openen van de kaart schuift de resultatenbalk naar de bovenrand van het scherm.
   *
   * Op een telefoon begon de kaartcontainer op y=371, onder de kop, het zoekveld en de tip: van
   * de 796 px kaart was er 441 px zichtbaar, en het midden waar de markers samenkomen viel op de
   * onderrand. De kaart is nu precies zo hoog als wat er onder de balk overblijft, dus zodra die
   * balk bovenaan staat, vult ze het scherm exact. Zie issue #43.
   *
   * We scrollen naar de kaart en niet naar de balk: tussen die twee staat soms nog de melding
   * over verborgen adressen, en die 40 px duwden de onderrand van de kaart weer onder de vouw.
   * De `scroll-mt` op de container houdt precies de balk vrij, die er sticky bovenop blijft.
   *
   * Bewust een effect en geen scroll in de klik zelf: op het moment van de klik staat de kaart
   * nog niet in de DOM. Doorgemeten in de preview — met een `requestAnimationFrame` in de knop
   * bleef de pagina op scrollY 0 staan.
   *
   * Alleen onder md. Daarboven staat de balk niet vast en is de kaart al bijna een volledige
   * vensterhoogte: dan is een pagina die uit zichzelf wegspringt bij een klik enkel verrassend.
   */
  useEffect(() => {
    if (weergave !== 'kaart') return
    if (!window.matchMedia('(max-width: 767px)').matches) return
    kaartRef.current?.scrollIntoView({ block: 'start' })
  }, [weergave])

  // De vier ingangen van de kopbalk staan hier één keer: ze verschijnen zowel in de rij op
  // een breed scherm als in het uitklapmenu op een telefoon, en die twee mogen niet uit
  // elkaar lopen. Slechts één van de twee staat ooit in de DOM-boom die zichtbaar is, dus
  // schermlezers krijgen ze niet dubbel te horen.
  const kopIngangen = (
    <>
      {/* De matrix staat vooraan: het is de enige knop hier die iets aan de resultaten doet
          in plaats van uit te leggen. */}
      <button type="button" onClick={() => update({ matrix: true })} className="rounded-lg border border-kop-inkt/30 px-2.5 py-1.5 text-xs font-semibold text-kop-inkt transition-colors hover:bg-kop-inkt/15">
        Alle richtingen
      </button>
      {/* De uitleg staat vóór "Over deze site": wie hier klikt zit meestal vast in het zoeken
          zelf, niet in de vraag waar de gegevens vandaan komen. */}
      <button type="button" onClick={() => update({ help: true })} className="rounded-lg border border-kop-inkt/30 px-2.5 py-1.5 text-xs font-semibold text-kop-inkt transition-colors hover:bg-kop-inkt/15">
        Hoe werkt deze site?
      </button>
      {/* Een link en geen knop, want dit is het enige item hier dat de pagina verlaat in
          plaats van een paneel te openen. Het pijltje maakt dat verschil zichtbaar vóór de
          klik. Bewust géén target="_blank": de browserknop terug brengt de bezoeker op zijn
          zoekopdracht terug, want die staat volledig in de querystring. */}
      <a href="/uitleg/" className="rounded-lg border border-kop-inkt/30 px-2.5 py-1.5 text-xs font-semibold text-kop-inkt transition-colors hover:bg-kop-inkt/15">
        Uitleg voor ouders <span aria-hidden="true">&#8599;</span>
      </a>
      <button type="button" onClick={() => update({ over: true })} className="rounded-lg border border-kop-inkt/30 px-2.5 py-1.5 text-xs font-semibold text-kop-inkt transition-colors hover:bg-kop-inkt/15">
        Over deze site
      </button>
      <ThemaToggle />
    </>
  )

  return (
    <>
      {/* Bij het afdrukken van een vergelijking hoort enkel die tabel op papier. Het venster
          staat daarom búiten deze div, zodat `print:hidden` de hele app eronder kan wegnemen
          zonder ook de tabel te verbergen. */}
      <div className={`min-h-full flex flex-col ${vergelijkOpen ? 'print:hidden' : ''}`}>
        {/* flex-wrap is nodig: op 375px past de knoppenrij niet naast de titel en viel
            "Donker" buiten het scherm. Bij weinig ruimte zakt ze naar een eigen regel.

            De zijkant staat bewust op px-4 zonder sm:px-7. Met die extra ruimte begon het
            logo op 28 px terwijl de zoekbalk, de resultaten en de voet eronder allemaal op
            16 px staan; dat gaf een knik vanaf 640 px. De extra hóógte (sm:py-3.5) blijft wel:
            die maakt de balk royaler zonder iets uit de lijn te duwen. */}
        <header className="flex items-center justify-between gap-4 bg-kop px-4 py-3 text-kop-inkt sm:py-3.5">
          {/* Het woordmerk is echte tekst en geen afbeelding. Het logopakket levert het als
              vectorpaden, maar sinds Plus Jakarta Sans zelf op de site staat tekent de browser
              exact dezelfde letters — en dan blijft het selecteerbaar, schaalt het mee met de
              lettergrootte van de bezoeker, en is het meteen de h1 in plaats van een plaatje
              met een verborgen kop ernaast.

              De ".be" is geel en decoratief; de betekenis zit in het woord ervoor. Op deze
              balk haalt dat geel 4,95:1, ruim boven de grens, dus het mag hier wél als tekst
              meetellen. Op een lichte grond zou dat niet lukken — daar bestaat
              logo-lockup-be-teal.svg voor.

              De h1 omvat het woordmerk én de regel eronder. Enkel "zoekjeschool.be" zei een
              zoekmachine niet waarover de site gaat. Op het scherm verandert er niets: de
              stijl staat op de twee spans, en Tailwind zet de standaardopmaak van een h1 op nul. */}
          <a href="/" className="flex items-center gap-3 rounded-lg">
            <Beeldmerk grootte={34} />
            <h1 className="flex min-w-0 flex-col">
              <span className="text-xl font-extrabold leading-tight tracking-tight">
                zoekjeschool<span className="text-signaal">.be</span>
              </span>
              {/* Wat de site doet, in gewone woorden. Dit hoort hier en niet in het logo: een
                  woordmerk met een zin erin valt weg op een favicon van 16 pixels en op je
                  beginscherm, en deze regel is inhoud die nog kan veranderen.

                  Onder het woordmerk en niet ernaast, want naast elkaar duwt hij de knoppen
                  op een scherm van 1280 naar een tweede rij. Gestapeld blijft de balk één rij.

                  Op een telefoon valt hij weg: daar staat de zoekbalk meteen onder de kop, en
                  die zegt met "Typ je gemeente of adres" hetzelfde in minder ruimte. Doorgemeten
                  dat hij de knoppen nergens naar een tweede rij duwt: op 1024 px stond de balk
                  ook zonder deze regel al op twee rijen, en op 1280 blijft ze op één.

                  De spatie ervoor tekent niets in een flexkolom, maar zonder leest de kop als
                  "zoekjeschool.beMiddelbare". */}
              {' '}
              {/* text-wrap: die regel stond niet in een kop en brak dus gewoon af. Nu erft hij
                  de balance van h1 uit index.css, en die kan de regelbreuk verleggen op 1024 px,
                  waar de regel over twee lijnen loopt. */}
              <span className="hidden text-sm text-wrap text-kop-inkt/90 sm:block">
                Middelbare scholen in de buurt, in Vlaanderen en Brussel
              </span>
            </h1>
          </a>

          {/* Vanaf een tablet staan de vier ingangen gewoon naast elkaar. */}
          <div className="hidden min-w-0 flex-wrap items-center justify-end gap-3 md:flex">
            {kopIngangen}
          </div>

          {/* Daaronder passen ze niet: op een telefoon zakten ze naar vier rijen en werd de
              balk een blok van 400 px. Ze gaan dan in een uitklapmenu. Bewust <details> en
              geen eigen toestand: het openen en sluiten, de rol voor schermlezers en de
              bediening met toetsenbord zitten al in het element zelf. */}
          <details ref={menuRef} className="relative md:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-kop-inkt/30 [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Menu</span>
              {/* Drie getekende lijnen en niet het teken ☰ (U+2630): dat zit niet in het
                  Latijnse subset dat we van Plus Jakarta Sans laden, dus tekende het toestel
                  het in een systeemletter — andere dikte, andere hoogte, scheef in het kader.
                  Getekend staat het overal gelijk en schaalt het mee met de knop. */}
              <svg
                aria-hidden="true"
                focusable="false"
                width="18"
                height="14"
                viewBox="0 0 18 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M1 1h16M1 7h16M1 13h16" />
              </svg>
            </summary>
            {/* De klik vangen we hier op en niet in elke knop apart: kopIngangen is gedeeld
                met de rij op een breed scherm, waar geen menu te sluiten valt. Alles wat in
                het menu staat sluit het, ook de themaknop — een menu dat open blijft staan
                over het paneel dat je net opende, is nooit wat je bedoelde. */}
            <div
              onClick={() => {
                if (menuRef.current) menuRef.current.open = false
              }}
              className="absolute right-0 z-30 mt-2 flex w-64 flex-col items-stretch gap-2 rounded-xl border border-kop-inkt/25 bg-kop p-3 shadow-lg"
            >
              {kopIngangen}
            </div>
          </details>
        </header>

        <SearchBar
          label={state.label}
          straalKm={state.straalKm}
          onLocatieGekozen={(locatie) =>
            update({ lat: locatie.lat, lon: locatie.lon, label: locatie.label })
          }
          onStraalChange={(straalKm) => update({ straalKm })}
          onWissen={() => update({ lat: null, lon: null, label: null })}
        />

        <ActieveFilters
          state={state}
          richtingNamen={richtingNamen}
          onUpdate={update}
          onWisAlles={() =>
            update({
              netten: [],
              provincies: [],
              gemeenten: [],
              finaliteiten: [],
              tekst: '',
              richting: '',
              domeinen: [],
              richtingKeuzes: [],
              toonZonderAanbod: false,
            })
          }
        />

        <div className="flex-1 flex flex-col md:flex-row">
          {/* Op een telefoon is dit een overlay, op een breed scherm gewoon de kolom links.
              Ingeklapt in de pagina zelf werkte niet: het paneel is 1589 px hoog, staat in de
              DOM vóór <main>, en duwde de resultatenkop daarmee van y=300 naar y=1869. Je zag
              het aantal resultaten dus niet meebewegen terwijl je vinkte — net de terugkoppeling
              die een filter bruikbaar maakt — en de knop om weer dicht te klappen zat onder die
              1589 px. */}
          <div
            className={`${
              filtersOpen ? 'fixed inset-0 z-40 flex flex-col bg-grond' : 'hidden'
            } md:static md:z-auto md:block md:bg-transparent`}
          >
            {/* Kop en voet bestaan alleen op de telefoon: op een breed scherm staat het paneel
                gewoon naast de lijst en valt er niets te sluiten. */}
            <div className="flex min-h-[var(--h-resultatenbalk)] shrink-0 items-center justify-between gap-2 border-b border-rand px-4 md:hidden">
              <h2 className="text-sm font-semibold text-inkt">Filters</h2>
              {/* "Klaar" en geen kruisje: een kruisje leest als annuleren, terwijl elk vinkje al
                  meteen geldt. Omlijnd zoals de knop "Filters" die het paneel opende; gevuld
                  zou hij wedijveren met "Toon … resultaten" in de voet, die hetzelfde doet. */}
              <button
                type="button"
                onClick={sluitFilters}
                className="flex min-h-11 items-center rounded-md border border-rand px-3 text-sm"
              >
                Klaar
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:overflow-visible">
            <FilterPanel
              netOpties={netOpties}
              provincieOpties={provincieOpties}
              gemeenteOpties={gemeenteOpties}
              gemeenteTellingen={gemeenteTellingen}
              netten={state.netten}
              provincies={state.provincies}
              gemeenten={state.gemeenten}
              tekst={state.tekst}
              finaliteiten={state.finaliteiten}
              domeinen={state.domeinen}
              studierichtingen={studierichtingen}
              richtingTellingen={richtingTellingen}
              richtingNamen={richtingNamen}
              richtingKeuzes={state.richtingKeuzes}
              toonZonderAanbod={state.toonZonderAanbod}
              verborgenZonderAanbod={verborgenZonderAanbod}
              verborgenLegeScholen={verborgenLegeScholen}
              onNettenChange={(netten) => update({ netten })}
              onProvinciesChange={(provincies) => update({ provincies })}
              onGemeentenChange={(gemeenten) => update({ gemeenten })}
              onTekstChange={(tekst) => update({ tekst })}
              onFinaliteitenChange={(finaliteiten) => update({ finaliteiten })}
              onDomeinenChange={(domeinen) => update({ domeinen })}
              onMatrixOpen={() => update({ matrix: true })}
              onRichtingKeuzesChange={(richtingKeuzes) => update({ richtingKeuzes })}
              onToonZonderAanbodChange={(toonZonderAanbod) => update({ toonZonderAanbod })}
            />
            </div>

            {/* Het aantal staat op de knop zelf: terwijl je vinkt zie je de lijst eronder niet,
                dus dit is op een telefoon de enige plaats waar het meebeweegt. */}
            <div className="shrink-0 border-t border-rand bg-grond p-3 md:hidden">
              <button
                type="button"
                onClick={sluitFilters}
                className="flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-inkt"
              >
                Toon {zichtbareCampussen.length} resultaten
              </button>
            </div>
          </div>

          <main className="flex-1 flex flex-col min-h-[60vh]">
            {loading && <p className="p-4 text-sm text-zacht">Bezig met laden…</p>}
            {error && <p className="p-4 text-sm text-fout">{error}</p>}
            {!loading && !error && (
              <>
                {/* Op een telefoon plakt de balk bovenaan. Zonder dat zit je na 25 kaarten zo'n
                    4000 px van het zoekveld, de filterknop en de schakelaar tussen lijst en
                    kaart: elke aanpassing aan de zoekopdracht kostte dan een volledige terugreis
                    naar boven. Vanaf md scrollt ze gewoon mee met de pagina — daar is de lijst
                    korter in beeld en is een balk die over de resultaten blijft hangen meer in
                    de weg dan behulpzaam. Zo gekozen door de gebruiker.

                    De hoogte staat als `--h-resultatenbalk` in index.css, want de kaart hieronder
                    rekent ermee. `bg-grond` is nodig zolang ze plakt: een doorzichtige balk laat
                    de kaartjes eronder doorschijnen. */}
                <div
                  ref={balkRef}
                  className="sticky top-0 z-20 flex h-[var(--h-resultatenbalk)] items-center justify-between gap-2 border-b border-rand bg-grond px-4 md:static md:z-auto md:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <p className="text-sm text-zacht shrink-0">
                      {zichtbareCampussen.length} resultaten
                    </p>
                    <button
                      type="button"
                      onClick={() => setFiltersOpen(true)}
                      aria-expanded={filtersOpen}
                      className="md:hidden flex min-h-11 items-center rounded-md border border-rand px-3 text-sm"
                    >
                      Filters{actieveFilters > 0 ? ` (${actieveFilters})` : ''}
                    </button>
                  </div>
                  <div className="flex overflow-hidden rounded-full border border-rand text-sm">
                    <button
                      type="button"
                      onClick={() => setWeergave('lijst')}
                      className={`flex min-h-11 items-center px-4 md:min-h-0 md:py-1 ${weergave === 'lijst' ? 'bg-accent text-accent-inkt' : 'bg-kaart text-inkt'}`}
                    >
                      Lijst
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeergave('kaart')}
                      className={`flex min-h-11 items-center px-4 md:min-h-0 md:py-1 ${weergave === 'kaart' ? 'bg-accent text-accent-inkt' : 'bg-kaart text-inkt'}`}
                    >
                      Kaart
                    </button>
                  </div>
                </div>

                {/* Wat er verborgen is staat hier en niet alleen in de filterkolom: op mobiel
                    zit die kolom achter de knop "Filters", en stil weglaten mag niet. Een school
                    waarvan het aanbod om een andere reden ontbreekt, zou anders spoorloos
                    verdwijnen zonder dat iemand weet dat er iets weg is. */}
                {verborgen && (
                  <p className="px-4 pt-2 text-xs text-zacht">
                    {verborgen.tekst} {verborgen.enkelvoud ? 'is' : 'zijn'} verborgen: daar is geen
                    studieaanbod geregistreerd.{' '}
                    <button
                      type="button"
                      onClick={() => update({ toonZonderAanbod: true })}
                      className="underline text-accent underline-offset-2"
                    >
                      Toon ze toch
                    </button>
                  </p>
                )}

                {weergave === 'lijst' ? (
                  <ResultList
                    campussen={zichtbareCampussen}
                    onSelect={selecteer}
                    vergelijking={vergelijking}
                    vergelijkVol={vergelijking.length >= MAX_VERGELIJK}
                    onVergelijkToggle={(campus) =>
                      vergelijking.includes(campus.id)
                        ? haalUitVergelijking(campus.id)
                        : setVergelijking((huidig) => toggleVergelijking(huidig, campus.id))
                    }
                    richtingKeuzes={state.richtingKeuzes}
                    richtingNamen={richtingNamen}
                  />
                ) : (
                  <div
                    ref={kaartRef}
                    className="h-[calc(100dvh-var(--h-resultatenbalk))] min-h-[400px] scroll-mt-[var(--h-resultatenbalk)] isolate relative md:mt-4 md:h-[calc(100dvh-1rem)]"
                  >
                    {/* De kaart is zo hoog als het venster, niet zo hoog als de filterkolom
                        ernaast. Die kolom groeit met elke filter erbij, en als flex-item nam de
                        kaart die hoogte over: op 1440 x 800 werd hij 1305px en liep hij 765px
                        onder de vouw door, met een muiswiel dat de pagina niet verder liet
                        scrollen. Sinds het wiel dat wél doet (zie MapView) mag de kaart weer
                        groter zijn dan wat er onder de kop overblijft.

                        Op een telefoon geldt die redenering niet: daar staat er geen kolom
                        naast, en een volle vensterhoogte begint pas ónder de kop en de
                        resultatenbalk, dus viel de onderste helft buiten beeld. Daar is de kaart
                        daarom net zo hoog als wat er onder de balk overblijft, en zet
                        `toonKaart()` die balk bovenaan.

                        `dvh` en niet `vh`, want op een telefoon verandert de zichtbare hoogte
                        mee met de adresbalk. `min-h` blijft nodig voor een laag venster, en de
                        `relative` hoort bij de `absolute inset-0` van de kaart zelf: op mobiel
                        staat deze div in een kolom-flexbox zonder vaste hoogte, en dan
                        resolveert een `h-full` op de kaart naar 0, waardoor de kaart op kleine
                        schermen volledig verdween. */}
                    <MapView campussen={zichtbareCampussen} onSelect={selecteer} />
                  </div>
                )}
              </>
            )}
          </main>
      </div>

      <VergelijkBalk
        gekozen={vergelekenCampussen}
        onVerwijder={haalUitVergelijking}
        onWisAlles={wisVergelijking}
        onOpen={() => setVergelijkOpen(true)}
      />

      <DetailPanel
        campus={geselecteerd?.campus ?? null}
        school={geselecteerd?.school ?? null}
        zoeklocatie={zoeklocatie}
        zoeklocatieLabel={state.label}
        schooljaarAanbod={meta?.schooljaarAanbod ?? null}
        kenmerkenMeta={meta?.leerlingenkenmerken ?? null}
        zevendeCodes={zevendeCodes}
        richtingKeuzes={state.richtingKeuzes}
        vervolgIndex={vervolgIndex}
        onOpenAdres={openAdres}
        onClose={() => setGeselecteerd(null)}
      />

      <Footer meta={meta} onOverOpen={() => update({ over: true })} />
      </div>

      <VergelijkPanel
        campussen={vergelijkOpen ? vergelekenCampussen : []}
        schooljaarAanbod={meta?.schooljaarAanbod ?? null}
        kenmerkenMeta={meta?.leerlingenkenmerken ?? null}
        zevendeCodes={zevendeCodes}
        blad={blad}
        onBladChange={setBlad}
        onClose={() => setVergelijkOpen(false)}
      />

      <OverPanel open={state.over} meta={meta} onClose={() => update({ over: false })} />

      {/* Van de uitleg naar de herkomst is één klik: het ene paneel sluit terwijl het andere
          opengaat, in dezelfde update, anders zou de tussenstand even beide tonen. */}
      {/* Een richting aanklikken voegt ze toe aan de gekozen richtingen, in plaats van de vorige
          te vervangen. Het wist wel de vrije tekst van een oude link en de domeinfilter: die
          filteren samen met de keuze (EN), en dan geeft een klik in de matrix nul resultaten
          zonder dat zichtbaar is waarom. */}
      <MatrixPanel
        open={state.matrix}
        studierichtingen={studierichtingen}
        campussen={matrixCampussen}
        alleCampussen={campussen}
        gebiedLabel={gebiedLabel}
        onClose={() => update({ matrix: false })}
        onKiesRichting={(code, graad) =>
          update({
            matrix: false,
            richtingKeuzes: voegKeuzesToe(state.richtingKeuzes, [{ code, graad }]),
            richting: '',
            domeinen: [],
          })
        }
        onKiesCel={(domeinCode, finaliteit) =>
          update({
            matrix: false,
            domeinen: [domeinCode],
            finaliteiten: [finaliteit],
            richting: '',
            richtingKeuzes: [],
          })
        }
      />

      <HelpPanel
        open={state.help}
        onClose={() => update({ help: false })}
        onOverOpen={() => update({ help: false, over: true })}
      />
    </>
  )
}

export default App
