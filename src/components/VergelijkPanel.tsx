import { useEffect, useMemo, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { CampusMetAfstand, DatasetMeta, Richting } from '../types'
import {
  campusAanbod,
  finaliteitenVan,
  groepeerPerGraad,
  sorteerGraden,
  FINALITEIT_CHIP,
  FINALITEIT_STYLES,
  FINALITEIT_TEKEN,
} from '../lib/aanbod'
import { NET_CHIP, NET_STYLES } from '../lib/net'
import { schoolLabel } from '../lib/vergelijking'
import { huisnummerLabel } from '../lib/adres'
import { datumLabel, KENMERKEN, percentageLabel } from '../lib/leerlingenkenmerken'
import { KenmerkBalkje } from './KenmerkBalkje'
import { useDialoogFocus } from '../lib/useDialoogFocus'
import type { Beslisblad as BeslisbladStand } from '../lib/beslisblad'
import { Beslisblad } from './Beslisblad'
import { Beeldmerk } from './Beeldmerk'
import { Driehoek } from './Driehoek'
import { SchoolKop } from './SchoolKop'

/** Eén rij van de vergelijking: het label plus één cel per adres, in dezelfde volgorde. */
interface TabelRij {
  kop: string
  /** Korte uitleg onder het label, één keer voor de hele rij in plaats van in elke cel. */
  uitleg?: string
  className?: string
  cellen: React.ReactNode[]
}

interface VergelijkPanelProps {
  campussen: CampusMetAfstand[]
  /** Schooljaar waarop het aanbod slaat, uit meta.json. Null = onbekend, dan tonen we het niet. */
  schooljaarAanbod: number | null
  /** Schooljaar en teldatum van de leerlingenkenmerken. Null = geen publicatie, rijen vallen weg. */
  kenmerkenMeta: DatasetMeta['leerlingenkenmerken']
  /** Codes van de zevende leerjaren, zodat die achteraan de derde graad komen. */
  zevendeCodes: Set<string>
  /** Het beslisblad leeft in App, zodat het sluiten van dit venster het niet wist. */
  blad: BeslisbladStand
  onBladChange: Dispatch<SetStateAction<BeslisbladStand>>
  onClose: () => void
}

/**
 * Twee weergaven in hetzelfde venster: de gegevens uit de dataset, en het beslisblad dat de
 * bezoeker zelf invult. Afdrukken drukt af wat er openstaat.
 */
type Weergave = 'gegevens' | 'keuze'

/**
 * Twee tot vier adressen naast elkaar in één tabel.
 *
 * **De vergelijking gaat over adressen, niet over scholen.** Op 130 van de 303 adressen staat
 * meer dan één apart geregistreerde school, en die delen het gebouw, de ligging en — zoals de
 * rest van de app het al toont — het studieaanbod. Eén kolom per school zou hetzelfde gebouw
 * vier keer naast zichzelf zetten. De kolomkop toont wel de schoolnaam (`schoolLabel`), want
 * daarin denkt een ouder; staan er meerdere scholen, dan komt er een rij bij met hun namen.
 *
 * **Waarom dit op een telefoon anders is.** Een tabel van vier kolommen past daar niet: ze is
 * 668 px breed in een venster van 311 px, dus je zag één adres tegelijk. Onder de sm-grens
 * staan daarom twee scholen naast elkaar, en kies je bovenaan welke twee. De tabel zelf blijft
 * vanaf sm en op papier. De functie helemaal weglaten op een telefoon zou precies de bezoeker straffen die
 * geen laptop bij de hand heeft.
 */
export function VergelijkPanel({
  campussen,
  schooljaarAanbod,
  kenmerkenMeta,
  zevendeCodes,
  blad,
  onBladChange,
  onClose,
}: VergelijkPanelProps) {
  const open = campussen.length > 0
  const [weergave, setWeergave] = useState<Weergave>('gegevens')
  const vensterRef = useDialoogFocus<HTMLDivElement>(open)

  // Zelfde afspraak als in DetailPanel: een modaal venster hoort met Escape te sluiten.
  useEffect(() => {
    if (!open) return
    function opToets(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', opToets)
    return () => document.removeEventListener('keydown', opToets)
  }, [open, onClose])

  // Welke graden openstaan. De bezoeker kan elke graad open- en dichtklappen; dat geldt voor
  // alle scholen tegelijk, want het is één rij. De sleutel bevat de selectie, zodat een andere
  // set scholen opnieuw met de beginstand opent.
  const selectieSleutel = campussen.map((c) => c.id).join(',')
  const [graadOpen, setGraadOpen] = useState<Record<string, boolean>>({})
  // De schermbreedte bij het openen, één keer per selectie: op een breed scherm staan de korte
  // graden open, op een telefoon alles dicht. Zelfde redenering als op de schoolfiche.
  const breedBijOpenen = useMemo(
    () => selectieSleutel !== '' && window.matchMedia('(min-width: 64rem)').matches,
    [selectieSleutel],
  )
  // Op een telefoon staan twee scholen naast elkaar; dit zijn de ids van de linkse en de
  // rechtse kolom. Hoort bij een selectie: verandert die, dan begint het weer bij de eerste twee.
  const [paarStand, setPaarStand] = useState<{ sleutel: string; ids: [string, string] } | null>(
    null,
  )

  if (!open) return null

  // Eén keer per campus berekenen, niet per tabelrij: de graadrijen hieronder lopen er
  // allemaal doorheen.
  const aanbodPerCampus = campussen.map((c) => campusAanbod(c))
  const graadGroepenPerCampus = aanbodPerCampus.map((aanbod) =>
    groepeerPerGraad(aanbod, zevendeCodes),
  )
  const graden = sorteerGraden(
    aanbodPerCampus.flatMap((aanbod) => aanbod.map((r) => r.graad ?? 'Overige')),
  )
  const naamVan = (campus: CampusMetAfstand) => schoolLabel(campus, blad.schoolnaam[campus.id])

  /** De twee scholen naast elkaar op een telefoon. Standaard de eerste twee. */
  const geldigPaar =
    paarStand?.sleutel === selectieSleutel &&
    paarStand.ids.every((id) => campussen.some((c) => c.id === id))
  const paarIds: [string, string] = geldigPaar
    ? paarStand.ids
    : [campussen[0].id, campussen[1]?.id ?? campussen[0].id]
  const paar = paarIds.map((id) => campussen.find((c) => c.id === id)!) as [
    CampusMetAfstand,
    CampusMetAfstand,
  ]
  const kiesbaar = campussen.length > 2
  /** Kies een school voor één kolom. Staat die al in de andere kolom, dan wisselen ze om. */
  function kiesKolom(kant: 0 | 1, id: string) {
    const ids: [string, string] = [...paarIds]
    if (ids[1 - kant] === id) ids[1 - kant] = ids[kant]
    ids[kant] = id
    setPaarStand({ sleutel: selectieSleutel, ids })
  }
  const meerdereScholen = campussen.some((c) => c.scholen.length > 1)

  /** De richtingen van één adres in één graad, of null als het adres die graad niet heeft. */
  const groepVan = (i: number, graad: string) =>
    graadGroepenPerCampus[i].find((g) => g.graad === graad) ?? null
  const graadIsOpen = (graad: string) =>
    graadOpen[`${selectieSleutel}|${graad}`] ??
    (breedBijOpenen &&
      campussen.every((_, i) => (groepVan(i, graad)?.richtingen.length ?? 0) <= GRAAD_OPEN_TOT))
  const wisselGraad = (graad: string) =>
    setGraadOpen((stand) => ({ ...stand, [`${selectieSleutel}|${graad}`]: !graadIsOpen(graad) }))

  /**
   * De rijen staan één keer als gegevens en worden twee keer getekend: als tabel vanaf sm en op
   * papier, en op een telefoon per onderwerp met de scholen onder elkaar. Twee losse JSX-blokken
   * zouden onvermijdelijk uit elkaar gaan lopen — dan staat een rij wel in de tabel en niet op
   * de telefoon.
   *
   * `cellen` loopt gelijk met `campussen`: één cel per adres, in dezelfde volgorde. De graden
   * staan hier niet bij: die klappen open en dicht en hebben hun eigen rij, `GraadRij`.
   */
  const aanbodRijen: TabelRij[] = [
    // Enkel als er ergens meer dan één school op een adres staat. Anders zegt de kolomkop het al.
    ...(meerdereScholen
      ? [
          {
            kop: 'Scholen op dit adres',
            // Bij één school staat de naam al in de kop; hem herhalen zegt niets.
            cellen: campussen.map((campus) =>
              campus.scholen.length === 1 ? (
                <span key={campus.id} className="text-zacht">
                  Enkel deze school
                </span>
              ) : (
                <ul key={campus.id} className="flex flex-col gap-1.5">
                  {campus.scholen.map((school) => (
                    <li key={school.id}>
                      <span className="text-inkt">{school.naam}</span>
                      <span className={`ml-1 ${NET_CHIP} ${NET_STYLES[school.net]}`}>
                        {school.net}
                      </span>
                    </li>
                  ))}
                </ul>
              ),
            ),
          },
        ]
      : []),
    {
      kop: 'Richtingen',
      cellen: campussen.map((campus, i) =>
        aanbodPerCampus[i].length > 0 ? (
          <span key={campus.id} className="text-[1.375rem] leading-none font-bold tabular-nums">
            {aanbodPerCampus[i].length}
          </span>
        ) : (
          <span key={campus.id} className="text-zacht italic">
            Geen aanbod geregistreerd
          </span>
        ),
      ),
    },
    {
      kop: 'Finaliteiten',
      // De uitleg staat één keer bij het label, niet in elke lege cel: een school met enkel een
      // eerste graad heeft geen finaliteit, en dat is geen gebrek.
      uitleg: 'vanaf de tweede graad',
      cellen: campussen.map((campus, i) => {
        const finaliteiten = finaliteitenVan(aanbodPerCampus[i])
        if (finaliteiten.length === 0) return <span key={campus.id} className="text-zacht">—</span>
        return (
          <span key={campus.id} className="flex flex-wrap gap-1">
            {finaliteiten.map((f) => (
              <span key={f} className={`${FINALITEIT_CHIP} ${FINALITEIT_STYLES[f]}`}>
                <span aria-hidden="true" className="text-[0.62em] leading-none">
                  {FINALITEIT_TEKEN[f]}
                </span>
                {f}
              </span>
            ))}
          </span>
        )
      }),
    },
  ]

  /* Leerlingenkenmerken staan ná het aanbod: wie twee scholen vergelijkt, kijkt eerst naar
     wat er te studeren valt.
     **Met hetzelfde balkje als in het detailpaneel.** Een eerdere versie liet het hier weg om
     er geen grafiek van te maken, maar dat argument houdt geen steek: een percentage
     suggereert net zo goed een rangorde, en snel naast elkaar kunnen leggen is precies
     waarvoor deze tabel bestaat. Wat wél vastligt, is dat het balkje neutraal grijs blijft —
     geen kleurschaal van groen naar rood.
     **Per school, niet per adres** — anders dan elke andere rij hier. Dat staat er in de cel
     bij zodra er meer dan één school op het adres staat. */
  const kenmerkRijen: TabelRij[] = kenmerkenMeta
    ? KENMERKEN.map((kenmerk) => ({
        kop: kenmerk.kortLabel,
        cellen: campussen.map((campus) => (
          <ul key={campus.id} className="flex flex-col gap-2">
            {campus.scholen.map((school) => (
              <li key={school.id}>
                {campus.scholen.length > 1 && (
                  <span className="block text-xs text-zacht">{school.naam}</span>
                )}
                {school.leerlingenkenmerken ? (
                  <>
                    <span className="text-lg font-semibold text-inkt tabular-nums">
                      {percentageLabel(school.leerlingenkenmerken[kenmerk.veld])}
                    </span>
                    {/* Vaste breedte, niet de celbreedte: de kolommen zijn niet even breed,
                        en een baan die meeloopt met de cel maakt een hoger percentage in een
                        smalle kolom korter dan een lager in een brede. Zie KenmerkBalkje. */}
                    <KenmerkBalkje
                      aandeel={school.leerlingenkenmerken[kenmerk.veld]}
                      className="w-28 max-w-full"
                    />
                  </>
                ) : (
                  <span className="text-zacht">—</span>
                )}
              </li>
            ))}
          </ul>
        )),
      }))
    : []

  /** Per school op het adres, met de naam erboven zodra er meer dan één staat. */
  const perSchool = (
    campus: CampusMetAfstand,
    inhoud: (school: CampusMetAfstand['scholen'][number]) => React.ReactNode,
  ) => (
    <ul key={campus.id} className="flex flex-col gap-1.5">
      {campus.scholen.map((school) => (
        <li key={school.id}>
          {campus.scholen.length > 1 && (
            <span className="block text-xs text-zacht">{school.naam}</span>
          )}
          {inhoud(school)}
        </li>
      ))}
    </ul>
  )
  const contactRijen: TabelRij[] = [
    {
      kop: 'Telefoon',
      cellen: campussen.map((campus) =>
        perSchool(campus, (school) =>
          school.telefoon ?? <span className="text-zacht">—</span>,
        ),
      ),
    },
    {
      kop: 'Website',
      cellen: campussen.map((campus) =>
        perSchool(campus, (school) =>
          school.website ? (
            <a
              href={school.website}
              target="_blank"
              rel="noreferrer"
              className="break-words text-inkt underline"
            >
              {toonUrl(school.website)}
            </a>
          ) : (
            <span className="text-zacht">—</span>
          ),
        ),
      ),
    },
    {
      kop: 'Officiële fiche',
      cellen: campussen.map((campus) =>
        perSchool(campus, (school) => (
          <a
            href={school.linkFiche}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center text-inkt underline sm:min-h-0"
          >
            Bekijk de fiche ↗<span className="sr-only"> van {school.naam}</span>
          </a>
        )),
      ),
    },
  ]

  const blokken: { titel: string; bijschrift?: string; rijen: TabelRij[]; metGraden?: boolean }[] = [
    {
      titel: 'Studieaanbod',
      bijschrift:
        schooljaarAanbod !== null
          ? `schooljaar ${schooljaarAanbod}-${schooljaarAanbod + 1}, per adres`
          : 'per adres',
      rijen: aanbodRijen,
      metGraden: true,
    },
    ...(kenmerkenMeta
      ? [
          {
            titel: 'Leerlingenkenmerken',
            bijschrift: `schooljaar ${kenmerkenMeta.schooljaar}, per school`,
            rijen: kenmerkRijen,
          },
        ]
      : []),
    { titel: 'Contact', rijen: contactRijen },
  ]

  /**
   * De richtingen van één adres in één graad. Zonder finaliteitschip per richting: in een
   * smalle kolom past de chip met tekst niet naast de naam, en een chip zonder tekst mag niet
   * (elke chip draagt zijn label). De naam zelf zegt ASO, TSO of BSO al.
   */
  const graadLijst = (i: number, graad: string) => {
    const groep = groepVan(i, graad)
    if (!groep) return null
    return (
      <ul className="mt-1.5 flex flex-col gap-1">
        {groep.richtingen.map((richting) => (
          <li key={`${richting.code}-${richting.naam}`} className="text-inkt">
            {richtingLabel(richting)}
          </li>
        ))}
      </ul>
    )
  }
  const aantalLabel = (i: number, graad: string) => {
    const n = groepVan(i, graad)?.richtingen.length
    if (!n) return <span className="text-zacht">—</span>
    return `${n} ${n === 1 ? 'richting' : 'richtingen'}`
  }

  return (
    <div
      // print:* haalt het venster uit z'n modale opmaak: op papier is er geen schermrand om
      // binnen te blijven, en een grijze overlay met een schaduwrand kost enkel inkt.
      className="fixed inset-0 z-30 flex items-start justify-center overflow-y-auto bg-black/30 p-4 print:static print:block print:overflow-visible print:bg-transparent print:p-0"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="vergelijk-afdruk mt-4 w-full max-w-5xl rounded-xl border border-rand bg-kaart shadow-xl sm:mt-8 print:m-0 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none focus:outline-none"
        onClick={(e) => e.stopPropagation()}
        ref={vensterRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vergelijk-titel"
      >
        {/* Op een telefoon is het venster lang. De sluitknop scrolt daarom mee, net als op de
            schoolfiche. `-top-4` om dezelfde reden: de overlay heeft p-4. Bij "Gegevens" hangen
            de namen van de twee kolommen eronder: welke kolom welke school is, moet je kunnen
            zien zonder terug te scrollen. */}
        <div className="sticky -top-4 z-30 rounded-t-xl bg-kaart sm:hidden print:hidden">
          <div className="flex items-center justify-between border-b border-rand py-1 pr-1 pl-4">
            <span className="text-sm text-zacht">Vergelijken</span>
            <SluitKnop onClose={onClose} />
          </div>
          {weergave === 'gegevens' && (
            <div className="border-b-2 border-inkt px-4 py-2.5">
              <div className="grid grid-cols-2 gap-3">
                {([0, 1] as const).map((kant) => {
                  const campus = paar[kant]
                  return kiesbaar ? (
                    // De naam staat zichtbaar in de kop, de keuzelijst ligt er onzichtbaar
                    // over: een `<select>` toont maar één regel, en een schoolnaam heeft er
                    // vaak twee nodig. De focusrand komt dan op het vak zelf.
                    <label
                      key={kant}
                      className="relative block min-h-11 rounded-lg border border-rand px-2.5 py-1.5 has-[select:focus-visible]:outline-[3px] has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-[var(--c-signaal)] has-[select:focus-visible]:outline-solid"
                    >
                      <span aria-hidden="true" className="block min-w-0">
                        <span className="line-clamp-3 text-[0.8125rem] leading-snug font-bold text-inkt hyphens-auto [overflow-wrap:anywhere]">
                          {naamVan(campus)}
                        </span>
                        <span className="flex items-center justify-between gap-1 text-xs text-zacht">
                          <span className="truncate">
                            {campus.straat} {huisnummerLabel(campus.huisnummer)}
                          </span>
                          <Driehoek className="size-3 rotate-90 text-zacht" />
                        </span>
                      </span>
                      <select
                        value={campus.id}
                        onChange={(e) => kiesKolom(kant, e.target.value)}
                        aria-label={kant === 0 ? 'School in de linkse kolom' : 'School in de rechtse kolom'}
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                      >
                        {campussen.map((c) => (
                          <option key={c.id} value={c.id}>
                            {naamVan(c)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <div key={kant} className="min-w-0">
                      <span className="line-clamp-3 text-[0.8125rem] leading-snug font-bold text-inkt hyphens-auto [overflow-wrap:anywhere]">
                        {naamVan(campus)}
                      </span>
                      <span className="block truncate text-xs text-zacht">
                        {campus.straat} {huisnummerLabel(campus.huisnummer)}
                      </span>
                    </div>
                  )
                })}
              </div>
              {kiesbaar && (
                <p className="mt-1.5 text-xs text-zacht">
                  Twee van de {campussen.length} scholen. Tik een naam om te wisselen.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="px-4 pt-4 sm:px-8 sm:pt-7 print:p-0">
          {/* Enkel op papier: wie het blad later op tafel vindt, ziet waar het vandaan komt en
              waar het opnieuw te maken is. Op het scherm staat de kopbalk al achter het venster.
              Het woordmerk volgt logo-lockup-be-teal.svg: het geel van ".be" haalt op wit papier
              geen leesbaar contrast, dus daar wordt het teal. */}
          <div className="mb-3 hidden items-center gap-2 border-b border-rand pb-2 text-accent print:flex">
            <Beeldmerk grootte={24} ondergrond="var(--c-kaart)" />
            <span className="text-base font-extrabold leading-tight tracking-tight">
              <span className="text-inkt">zoekjeschool</span>.be
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="vergelijk-titel"
                className="text-[1.625rem] leading-tight font-bold tracking-tight text-inkt sm:text-[1.875rem]"
              >
                {campussen.length} scholen naast elkaar
              </h2>
              <p className="mt-1 text-sm text-zacht">
                {weergave === 'gegevens'
                  ? 'Wat de dataset over elke school zegt. Het aanbod is per adres samengevoegd over alle scholen die er staan.'
                  : 'Jullie keuze, ingevuld door jullie zelf.'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="hidden rounded-lg border border-rand px-3.5 py-2 text-sm font-medium text-inkt hover:bg-hover sm:block"
              >
                Afdrukken
              </button>
              <div className="-mt-2 -mr-3 hidden sm:block">
                <SluitKnop onClose={onClose} />
              </div>
            </div>
          </div>
          {/* Schakelaar tussen de gegevens en het beslisblad. Knoppen met aria-pressed en geen
              tabbladen met pijltjesnavigatie: het zijn er twee, en Tab volstaat dan. */}
          <div
            role="group"
            aria-label="Weergave"
            className="mt-4 flex overflow-hidden rounded-lg border border-rand sm:inline-flex print:hidden"
          >
            {(
              [
                ['gegevens', 'Gegevens'],
                ['keuze', 'Jullie keuze'],
              ] as const
            ).map(([waarde, label]) => (
              <button
                key={waarde}
                type="button"
                aria-pressed={weergave === waarde}
                onClick={() => setWeergave(waarde)}
                className="min-h-11 flex-1 px-4 text-sm font-medium text-inkt hover:bg-hover aria-pressed:bg-inkt aria-pressed:text-kaart sm:min-h-0 sm:flex-none sm:py-1.5"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {weergave === 'keuze' ? (
          <Beslisblad campussen={campussen} blad={blad} onChange={onBladChange} />
        ) : (
          <>
            {/* Vanaf sm en op papier de tabel: naast elkaar kijken is waarvoor deze functie
                bestaat. De kop met de schoolnamen blijft vanaf lg bovenaan staan terwijl je
                scrolt; daaronder kan dat niet, want daar scrolt de tabel zijwaarts, en een
                zijwaarts scrollend vak neemt ook de verticale `sticky` over. */}
            <div className="relative mt-5 hidden overflow-x-auto sm:block lg:overflow-visible print:block print:overflow-visible">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">
                  Vergelijking van {campussen.length} scholen op studieaanbod,
                  leerlingenkenmerken en contact
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="sticky left-0 z-20 w-32 min-w-32 bg-kaart p-3 pl-8 align-bottom shadow-[inset_0_-2px_0_var(--c-inkt)] lg:-top-4 lg:w-48 lg:min-w-48 print:static print:pl-1"
                    >
                      <span className="sr-only">Onderwerp</span>
                    </th>
                    {campussen.map((campus) => (
                      <th
                        key={campus.id}
                        scope="col"
                        className="min-w-48 border-l border-rand bg-kaart p-3 px-4 text-left align-bottom shadow-[inset_0_-2px_0_var(--c-inkt)] lg:sticky lg:-top-4 lg:z-10 print:static"
                      >
                        <SchoolKop campus={campus} naam={naamVan(campus)} />
                      </th>
                    ))}
                  </tr>
                </thead>
                {blokken.map((blok) => (
                  <tbody key={blok.titel}>
                    <tr>
                      <th
                        scope="colgroup"
                        colSpan={campussen.length + 1}
                        className="border-b border-rand px-8 pt-6 pb-2 text-left print:px-1 print:pt-3"
                      >
                        <span className="text-base font-semibold text-inkt">{blok.titel}</span>
                        {blok.bijschrift && (
                          <span className="ml-2 text-[0.8125rem] font-normal text-zacht">
                            {blok.bijschrift}
                          </span>
                        )}
                      </th>
                    </tr>
                    {blok.rijen.map((rij) => (
                      <Rij key={rij.kop} kop={rij.kop} uitleg={rij.uitleg} className={rij.className}>
                        {campussen.map((campus, i) => (
                          <Cel key={campus.id}>{rij.cellen[i]}</Cel>
                        ))}
                      </Rij>
                    ))}
                    {/* Eén rij per graad, over alle adressen heen dezelfde — ook als één adres
                        die graad niet aanbiedt. Dat streepje ís de vergelijking: zo zie je in
                        één blik dat de ene school geen derde graad heeft. Dichtgeklapt staat
                        het aantal er, open de richtingen; op papier altijd de richtingen. */}
                    {blok.metGraden &&
                      graden.map((graad) => {
                        const open = graadIsOpen(graad)
                        return (
                          <tr key={graad} className="border-b border-rand align-top">
                            <th
                              scope="row"
                              className="sticky left-0 z-10 bg-kaart p-0 text-left font-normal print:static"
                            >
                              <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => wisselGraad(graad)}
                                className="flex min-h-11 w-full items-start gap-1.5 py-3 pr-3 pl-8 text-left text-sm font-semibold text-inkt hover:bg-hover print:min-h-0 print:pl-1"
                              >
                                <Driehoek className={`mt-0.5 print:hidden ${open ? 'rotate-90' : ''}`} />
                                {graad}
                              </button>
                            </th>
                            {campussen.map((campus, i) => (
                              <Cel key={campus.id}>
                                <span className={open ? 'sr-only print:not-sr-only' : ''}>
                                  {aantalLabel(i, graad)}
                                </span>
                                <div className={open ? '' : 'hidden print:block'}>
                                  {graadLijst(i, graad)}
                                </div>
                              </Cel>
                            ))}
                          </tr>
                        )
                      })}
                  </tbody>
                ))}
              </table>
            </div>

            {/* Op een telefoon twee scholen naast elkaar, in twee echte kolommen met de naam erboven.
                Drie of vier kolommen passen niet op 343 px. Eerdere pogingen zetten de scholen
                onder elkaar, eerst met de volle naam voor elke waarde en daarna met een letter
                per school; allebei lieten ze je namen onthouden en liepen de gegevens door
                elkaar. Twee kolommen vragen een tik om de derde school erbij te halen, maar elke
                waarde staat onder zijn eigen school. */}
            <div className="mt-2 sm:hidden print:hidden">
              {blokken.map((blok) => (
                <section key={blok.titel} aria-labelledby={`blok-${blok.titel}`} className="mt-6">
                  <h3
                    id={`blok-${blok.titel}`}
                    className="px-4 text-lg leading-tight font-bold text-inkt"
                  >
                    {blok.titel}
                    {blok.bijschrift && (
                      <span className="mt-0.5 block text-[0.8125rem] font-normal text-zacht">
                        {blok.bijschrift}
                      </span>
                    )}
                  </h3>
                  {blok.rijen.map((rij) => (
                    <div
                      key={rij.kop}
                      className={`mx-4 border-b border-rand py-3 ${rij.className ?? ''}`}
                    >
                      <p className="text-[0.8125rem] text-zacht">
                        {rij.kop}
                        {rij.uitleg && `, ${rij.uitleg}`}
                      </p>
                      <TweeKolommen paar={paar} naamVan={naamVan}>
                        {(campus) => rij.cellen[campussen.indexOf(campus)]}
                      </TweeKolommen>
                    </div>
                  ))}
                  {blok.metGraden &&
                    graden.map((graad) => {
                      const open = graadIsOpen(graad)
                      return (
                        <div key={graad} className="mx-4 border-b border-rand pb-3">
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => wisselGraad(graad)}
                            className="flex min-h-11 w-full items-center gap-2 text-left text-sm font-semibold text-inkt"
                          >
                            <Driehoek className={open ? 'rotate-90' : ''} />
                            {graad}
                          </button>
                          <TweeKolommen paar={paar} naamVan={naamVan}>
                            {(campus) => {
                              const i = campussen.indexOf(campus)
                              return open
                                ? (graadLijst(i, graad) ?? <span className="text-zacht">—</span>)
                                : aantalLabel(i, graad)
                            }}
                          </TweeKolommen>
                        </div>
                      )
                    })}
                </section>
              ))}
            </div>

            <div className="px-4 pt-4 pb-6 sm:px-8 sm:pb-8 print:p-0 print:pt-2">
              <p className="text-xs text-zacht">
                Richtingen zijn per graad samengevat: de brondata vermeldt elk leerjaar apart, hier
                staat elke richting één keer. Afstanden zijn in vogelvlucht, geen reisafstand.
                Controleer de officiële fiche voor het definitieve aanbod.
              </p>
              {kenmerkenMeta && (
                <p className="mt-2 text-xs text-zacht">
                  De vier leerlingenkenmerken komen uit de leerlingentelling van{' '}
                  {datumLabel(kenmerkenMeta.teldatum)} (schooljaar {kenmerkenMeta.schooljaar}) voor
                  de berekening van de werkingstoelagen, en gelden per school in plaats van per
                  adres. Het zijn indicatieve achtergrondcijfers over de leerlingengroep: ze zeggen
                  niets over de kwaliteit van het onderwijs. Een streepje betekent dat de school
                  niet in die publicatie staat.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * Eén rij op een telefoon: twee cellen naast elkaar, links en rechts zoals de namen in de kop.
 * De schoolnaam staat er voor een schermlezer bij, want de kop is voor hem maar een keuzelijst.
 */
function TweeKolommen({
  paar,
  naamVan,
  children,
}: {
  paar: [CampusMetAfstand, CampusMetAfstand]
  naamVan: (campus: CampusMetAfstand) => string
  children: (campus: CampusMetAfstand) => React.ReactNode
}) {
  return (
    <dl className="mt-1.5 grid grid-cols-2 gap-3 text-sm">
      {paar.map((campus, kant) => (
        <div key={kant} className="min-w-0 break-words text-inkt [&_ul]:mt-0">
          <dt className="sr-only">{naamVan(campus)}</dt>
          <dd>{children(campus)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Vanaf zoveel richtingen bij één school staat een graad dicht op een breed scherm. */
const GRAAD_OPEN_TOT = 6

function SluitKnop({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="grid size-11 shrink-0 place-items-center text-lg text-zacht hover:text-inkt"
      aria-label="Sluiten"
    >
      ✕
    </button>
  )
}

/** Eén rij van de tabel: het onderwerp links vastgezet, de scholen ernaast. */
function Rij({
  kop,
  uitleg,
  children,
  className = '',
}: {
  kop: string
  uitleg?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <tr className={`border-b border-rand align-top ${className}`}>
      {/* sticky left: het onderwerp blijft staan terwijl je zijwaarts scrollt. Zonder dat weet
          je op een tablet na twee kolommen niet meer waar je naar kijkt. */}
      <th
        scope="row"
        className="sticky left-0 z-10 bg-kaart py-3 pr-3 pl-8 text-left text-sm font-normal text-inkt print:static print:pl-1"
      >
        {kop}
        {uitleg && <span className="block text-xs text-zacht">{uitleg}</span>}
      </th>
      {children}
    </tr>
  )
}

function Cel({ children }: { children: React.ReactNode }) {
  return <td className="border-l border-rand px-4 py-3 text-inkt">{children}</td>
}

/**
 * Richtingnaam zoals ze in de tabel staat. `campusAanbod` heeft het leerjaar-voorvoegsel er al
 * af gehaald, dus hier komt enkel de duaal-aanduiding er nog bij.
 */
function richtingLabel(richting: Richting): string {
  return richting.duaal ? `${richting.naam} (duaal)` : richting.naam
}

/** Zelfde behandeling als in DetailPanel: een kaal domein leest beter dan een lange URL. */
function toonUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
