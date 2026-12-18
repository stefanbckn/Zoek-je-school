import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { CampusMetAfstand, DatasetMeta, Richting, SchoolOpCampus } from '../types'
import {
  campusAanbod,
  groepeerPerGraad,
  FINALITEIT_CHIP,
  FINALITEIT_STYLES,
  FINALITEIT_TEKEN,
} from '../lib/aanbod'
import { NET_CHIP, NET_STYLES } from '../lib/net'
import { berekenFietsroute, type FietsrouteResultaat } from '../lib/fietsroute'
import {
  berekenOvReis,
  transitousPlannerUrl,
  volgendeSchooldagOchtend,
  type OvReisResultaat,
} from '../lib/ov'
import { huisnummerLabel } from '../lib/adres'
import { datumLabel, KENMERKEN, percentageLabel } from '../lib/leerlingenkenmerken'
import { KenmerkBalkje } from './KenmerkBalkje'
import { FietsrouteVenster } from './FietsrouteVenster'
import { Driehoek } from './Driehoek'
import { richtingInKeuzes, type RichtingKeuze } from '../lib/richtingkeuze'
import { useDialoogFocus } from '../lib/useDialoogFocus'
import { domeinLabel } from '../lib/domein'
import {
  GRADEN,
  vervolgVoorCampus,
  type Graad,
  type OntbrekendeGraden,
  type VervolgAdres,
  type VervolgIndex,
} from '../lib/vervolg'

interface DetailPanelProps {
  campus: CampusMetAfstand | null
  school: SchoolOpCampus | null
  zoeklocatie: { lat: number; lon: number } | null
  /** Label van het gezochte adres, om in de dieplink naar de OV-planner te tonen. */
  zoeklocatieLabel: string | null
  /** Schooljaar waarop het aanbod slaat, uit meta.json. Null = onbekend, dan tonen we het niet. */
  schooljaarAanbod: number | null
  /** Schooljaar en teldatum van de leerlingenkenmerken. Null = geen publicatie, blok valt weg. */
  kenmerkenMeta: DatasetMeta['leerlingenkenmerken']
  /** Codes van de zevende leerjaren, zodat die achteraan de derde graad komen. */
  zevendeCodes: Set<string>
  /** De gekozen studierichtingen uit de filter, om ze in het aanbod te markeren. */
  richtingKeuzes: RichtingKeuze[]
  /** Waar elke school een derde graad heeft, over de volledige dataset. Zie `lib/vervolg.ts`. */
  vervolgIndex: VervolgIndex
  /** Opent de fiche van een ander adres, met de school met dit schoolnummer erop. */
  onOpenAdres: (campusId: string, schoolnummer: string) => void
  onClose: () => void
}

export function DetailPanel({
  campus,
  school,
  zoeklocatie,
  zoeklocatieLabel,
  schooljaarAanbod,
  kenmerkenMeta,
  zevendeCodes,
  richtingKeuzes,
  vervolgIndex,
  onOpenAdres,
  onClose,
}: DetailPanelProps) {
  const [fietsroute, setFietsroute] = useState<FietsrouteResultaat | 'laden' | null>(null)
  const [ovReis, setOvReis] = useState<OvReisResultaat | 'laden' | null>(null)
  const [fietskaartOpen, setFietskaartOpen] = useState(false)
  const sluitFietskaart = useCallback(() => setFietskaartOpen(false), [])

  // Eén keer vastleggen, zodat de API-call en de dieplink naar de planner over exact hetzelfde
  // moment gaan. Zou de link z'n eigen moment berekenen, dan kan die net over de grens van 8u30
  // vallen en een andere dag tonen dan het resultaat ernaast.
  //
  // Wel opnieuw per geopende school: het paneel blijft gemount, dus met een lege dependencylijst
  // bleef het moment van het laden van de pagina staan. Een tabblad dat een nacht openstond,
  // plande dan voor een ochtend die al voorbij was. Dit kost geen extra calls: de uitkomst is
  // de hele dag dezelfde 8u30, dus de OV-cache vindt dezelfde sleutel terug.
  const campusId = campus?.id
  const aankomstmoment = useMemo(() => (campusId ? volgendeSchooldagOchtend() : null), [campusId])
  const vensterRef = useDialoogFocus<HTMLDivElement>(Boolean(campus && school))
  // Eén keer per adres, niet bij elke render: de fiche rendert opnieuw bij elke fietsroute en
  // OV-reis die binnenkomt, en dit telt het aanbod van elk ander adres van de school op.
  const vervolg = useMemo(
    () => (campus ? vervolgVoorCampus(campus, vervolgIndex) : null),
    [campus, vervolgIndex],
  )

  // Een ander adres openen vanuit de fiche zelf (zie lib/vervolg.ts): het venster blijft open,
  // dus useDialoogFocus doet niets. Zonder dit bleef de nieuwe fiche halverwege gescrold staan,
  // en viel de focus op de pagina erachter, want de aangeklikte knop bestaat niet meer.
  const vorigeCampusId = useRef<string | undefined>(undefined)
  useEffect(() => {
    const vorige = vorigeCampusId.current
    vorigeCampusId.current = campusId
    if (!vorige || !campusId || vorige === campusId) return
    vensterRef.current?.parentElement?.scrollTo({ top: 0 })
    vensterRef.current?.focus()
  }, [campusId, vensterRef])

  // De schermbreedte bij het openen van dit adres, voor de beginstand van de graden. Eén keer
  // per adres en niet bij elke render: anders klapt een graad die de bezoeker zelf dicht- of
  // openklapte vanzelf om wanneer het venster over de 64rem breder of smaller wordt en er
  // daarna iets opnieuw tekent (de OV-reis die binnenkomt bijvoorbeeld).
  const breedBijOpenen = useMemo(
    () => Boolean(campusId) && window.matchMedia('(min-width: 64rem)').matches,
    [campusId],
  )

  useEffect(() => {
    // Een open kaartvenster hoort bij de vorige school; bij een andere school of een ander adres
    // gaat het dicht.
    // oxlint-disable-next-line react/set-state-in-effect
    setFietskaartOpen(false)
    if (!campus || !zoeklocatie || campus.lat === null || campus.lon === null) {
      // De route hangt af van een fetch; leegmaken bij een andere school hoort bij dat effect.
      // oxlint-disable-next-line react/set-state-in-effect
      setFietsroute(null)
      return
    }
    let actief = true
    setFietsroute('laden')
    berekenFietsroute(zoeklocatie, { lat: campus.lat, lon: campus.lon }).then((resultaat) => {
      if (actief) setFietsroute(resultaat)
    })
    return () => {
      actief = false
    }
  }, [campus, zoeklocatie])

  // Net als de fietsroute enkel voor de geselecteerde school, niet voor elke kaart in de lijst.
  // Transitous vraagt expliciet om licht om te springen met routing-calls.
  useEffect(() => {
    if (!campus || !zoeklocatie || !aankomstmoment || campus.lat === null || campus.lon === null) {
      // Zelfde reden als bij de fietsroute hierboven.
      // oxlint-disable-next-line react/set-state-in-effect
      setOvReis(null)
      return
    }
    let actief = true
    setOvReis('laden')
    berekenOvReis(zoeklocatie, { lat: campus.lat, lon: campus.lon }, aankomstmoment).then((resultaat) => {
      if (actief) setOvReis(resultaat)
    })
    return () => {
      actief = false
    }
  }, [campus, zoeklocatie, aankomstmoment])

  // Een modaal venster hoort met Escape te sluiten; dat ontbrak. Zonder dit kun je het paneel
  // met het toetsenbord alleen kwijtraken door naar de sluitknop te tabben.
  useEffect(() => {
    if (!campus || !school) return
    function opToets(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', opToets)
    return () => document.removeEventListener('keydown', opToets)
  }, [campus, school, onClose])

  if (!campus || !school) return null

  // Aanbod van het hele adres, niet enkel van de geselecteerde school: scholen die een campus
  // delen vullen elkaars aanbod aan. Zo afgesproken, zie .claude/rules/datamodel.md.
  const aanbod = campusAanbod(campus)
  const perGraad = groepeerPerGraad(aanbod, zevendeCodes)
  // Enkel de uitzonderingen: een adres zonder derde graad, en richtingen van de tweede graad
  // zonder vervolg in hun domein op dit adres. Gesleuteld zoals campusAanbod ontdubbelt.
  const zonderVervolg = new Map(
    (vervolg?.zonderVervolg ?? []).map((z) => [aanbodSleutel(z.richting), z.elders]),
  )

  // Dieplink naar de webplanner van Transitous, met van/naar en de aankomsttijd al ingevuld.
  // Alleen zinvol als we allebei de punten kennen — zonder eigen adres is er niets te plannen.
  const routePunten =
    zoeklocatie && campus.lat !== null && campus.lon !== null
      ? {
          van: zoeklocatie,
          naar: { lat: campus.lat, lon: campus.lon },
          namen: {
            van: zoeklocatieLabel ?? 'Mijn adres',
            naar: `${school.naam}, ${campus.straat} ${huisnummerLabel(campus.huisnummer)}, ${campus.gemeente}`,
          },
        }
      : null
  const plannerUrl = routePunten && aankomstmoment
    ? transitousPlannerUrl(routePunten.van, routePunten.naar, routePunten.namen, aankomstmoment)
    : null

  // Welke graden openstaan als de fiche opent. Een graad met een gekozen richting staat altijd
  // open: daarom staat dit adres in de lijst. Op een breed scherm staan ook de korte graden
  // open, want daar is plaats. Op een telefoon is de rest dicht, anders duwt een school met
  // dertig richtingen de kenmerken een paar schermen naar beneden. Het aantal richtingen staat
  // in de kop, zodat dichtgeklapt niet "leeg" lijkt.
  const graadOpen = (richtingen: typeof aanbod) =>
    richtingen.some((r) => richtingInKeuzes(r, richtingKeuzes)) ||
    (breedBijOpenen && richtingen.length <= GRAAD_OPEN_TOT)

  return (
    <div
      className="fixed inset-0 z-20 flex items-start justify-center overflow-y-auto bg-black/30 p-4 lg:p-8"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="mt-4 w-full max-w-lg rounded-xl border border-rand bg-kaart shadow-xl focus:outline-none lg:mt-4 lg:max-w-[55rem]"
        onClick={(e) => e.stopPropagation()}
        ref={vensterRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-titel"
      >
        {/* Op een smal scherm is de fiche lang. De sluitknop scrolt daarom mee, zodat je niet
            terug naar boven moet om weg te geraken. Op een breed scherm staat hij in de kop. */}
        <div className="sticky -top-4 z-10 flex items-center justify-between rounded-t-xl border-b border-rand bg-kaart py-1 pr-1 pl-5 lg:hidden">
          <span className="text-sm text-zacht">Schoolfiche</span>
          <SluitKnop onClose={onClose} />
        </div>

        <header className="border-b border-rand px-5 pt-5 pb-5 lg:px-8 lg:pt-7 lg:pb-6">
          <div className="flex items-start justify-between gap-4">
            <h2
              id="detail-titel"
              className="max-w-[24ch] text-[1.625rem] leading-tight font-bold tracking-tight text-inkt lg:text-2xl"
            >
              {school.naam}
            </h2>
            <div className="-mt-2 -mr-3 hidden lg:block">
              <SluitKnop onClose={onClose} />
            </div>
          </div>
          <address className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 not-italic">
            <span className={`${NET_CHIP} ${NET_STYLES[school.net]}`}>{school.net}</span>
            <span className="text-base text-inkt">
              {/* trim(): zonder huisnummer stond er anders "Colomalaan , 2800 Mechelen". */}
              {`${campus.straat} ${huisnummerLabel(campus.huisnummer)}`.trim()}, {campus.postcode}{' '}
              {campus.gemeente}
            </span>
            {campus.afstandKm !== null && (
              <span className="text-sm text-zacht">
                {campus.afstandKm.toLocaleString('nl-BE', { maximumFractionDigits: 1 })} km in
                vogelvlucht
              </span>
            )}
          </address>
          {campus.lat === null && (
            <p className="mt-1 text-xs text-waarschuwing">
              Geen coördinaten bekend in de brondata — niet op de kaart en geen afstand
              berekenbaar.
            </p>
          )}
          {campus.scholen.length > 1 && (
            <p className="mt-2 text-sm text-zacht">
              Deelt dit adres met {campus.scholen.length - 1}{' '}
              {campus.scholen.length - 1 === 1 ? 'andere school' : 'andere scholen'}:{' '}
              {campus.scholen
                .filter((s) => s.id !== school.id)
                .map((s) => s.naam)
                .join(', ')}
            </p>
          )}
        </header>

        {/* Twee kolommen op een breed scherm: links waar de school ligt en hoe je er geraakt,
            rechts wat je er kan studeren. Op een smal scherm staan ze onder elkaar, in die
            volgorde. */}
        <div className="lg:grid lg:grid-cols-[20.625rem_minmax(0,1fr)]">
          <div className="px-5 py-5 lg:border-r lg:border-rand lg:px-8 lg:py-6">
            <h3 className="text-base font-semibold text-inkt">Hoe geraak je er?</h3>
            {!zoeklocatie ? (
              <p className="mt-2 text-sm text-zacht italic">
                Vul je adres in bovenaan om de reistijd met de fiets en het openbaar vervoer te
                zien.
              </p>
            ) : fietsroute === null && ovReis === null ? (
              // Allebei leeg met een adres ingevuld: dan heeft de school geen coördinaten in de
              // brondata, en valt er niets te berekenen. Een strook met lege haltes zei dat niet.
              <p className="mt-2 text-sm text-zacht italic">
                Zonder coördinaten van de school in de brondata kunnen we de reistijd niet
                berekenen.
              </p>
            ) : (
              <Reisstrook>
                {/* Een modus zonder resultaat valt weg in plaats van een label zonder waarde te
                    tonen. De fietsroute is null zonder ORS-key, zoals in een deploy preview. */}
                {fietsroute !== null && (
                  <Reismodus label="Fiets">
                    {fietsroute === 'laden' && <ReisMelding>Bezig met berekenen…</ReisMelding>}
                    {fietsroute && fietsroute !== 'laden' && fietsroute.status === 'onbeschikbaar' && (
                      <ReisMelding>Momenteel niet beschikbaar, probeer later opnieuw.</ReisMelding>
                    )}
                    {fietsroute && fietsroute !== 'laden' && fietsroute.status === 'ok' && (
                      <>
                        <ReisDuur minuten={Math.round(fietsroute.route.duurMin)} />
                        <dd className="text-sm text-zacht">
                          {fietsroute.route.afstandKm.toLocaleString('nl-BE', {
                            maximumFractionDigits: 1,
                          })}{' '}
                          km langs de fietsroute
                        </dd>
                        {/* De kaart van openrouteservice neemt sinds de overstap naar
                            routing.heigit.org geen route meer uit een link (issue #83). We tonen
                            hun route dus zelf, in een venster. Een knop en geen link: er gaat niets
                            naar een andere pagina. Een antwoord zonder traject (nog in de
                            browsercache van vóór 2.16.0) toont enkel de km en minuten. */}
                        {fietsroute.route.traject.length >= 2 && (
                          <dd className="mt-0.5 text-sm">
                            <button
                              type="button"
                              onClick={() => setFietskaartOpen(true)}
                              className="text-left text-inkt underline"
                            >
                              Bekijk de fietsroute
                            </button>
                            <FietsrouteVenster
                              open={fietskaartOpen}
                              onClose={sluitFietskaart}
                              route={fietsroute.route}
                              schoolNaam={school.naam}
                              vertrekLabel={zoeklocatieLabel}
                            />
                          </dd>
                        )}
                      </>
                    )}
                  </Reismodus>
                )}
                {ovReis !== null && (
                  <Reismodus label="Openbaar vervoer">
                    {ovReis === 'laden' && <ReisMelding>Bezig met zoeken…</ReisMelding>}
                    {ovReis && ovReis !== 'laden' && ovReis.status === 'onbeschikbaar' && (
                      <ReisMelding>Momenteel niet beschikbaar, probeer later opnieuw.</ReisMelding>
                    )}
                    {ovReis && ovReis !== 'laden' && ovReis.status === 'geen-verbinding' && (
                      <ReisMelding>Geen verbinding gevonden voor de ochtendspits.</ReisMelding>
                    )}
                    {ovReis && ovReis !== 'laden' && ovReis.status === 'te-voet' && (
                      <dd className="text-sm text-inkt">
                        Niet nodig: {ovReis.wandelMin} min te voet, sneller dan met bus of trein.
                      </dd>
                    )}
                    {ovReis && ovReis !== 'laden' && ovReis.status === 'ok' && (
                      <>
                        <ReisDuur minuten={ovReis.reis.duurMin} />
                        <dd className="text-sm text-zacht">
                          {ovReis.reis.overstappen === 0
                            ? 'rechtstreeks'
                            : `${ovReis.reis.overstappen}× overstappen`}
                          {ovReis.reis.lijnen.length > 0 && (
                            <>
                              {' · '}
                              {ovReis.reis.lijnen.length === 1 ? 'lijn' : 'lijnen'}{' '}
                              {ovReis.reis.lijnen.join(', ')}
                            </>
                          )}
                        </dd>
                        {/* Rechtstreeks naar de webplanner met déze route al ingevuld — daar staan
                            de haltes, de vertrekuren en de alternatieven die hier niet passen. Een
                            hyperlink is geen API-gebruik; zie .claude/rules/reistijd.md. */}
                        {plannerUrl && (
                          <dd className="mt-0.5 text-sm">
                            <a
                              href={plannerUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-inkt underline"
                            >
                              Bekijk de rit stap voor stap ↗
                            </a>
                          </dd>
                        )}
                      </>
                    )}
                  </Reismodus>
                )}
              </Reisstrook>
            )}

            {/* Wat bij de reistijden hoort maar ze niet mag overstemmen: voor welk moment er
                gerekend is, en van wie de berekening komt. Het moment staat er omdat een reistijd
                zonder moment misleidt: een woensdagochtend rijdt anders dan een zondagavond. De
                bronvermeldingen staan ook in de footer, maar deze fiche ligt daar als modaal
                venster overheen; zie .claude/rules/reistijd.md. */}
            {zoeklocatie &&
              ((fietsroute && fietsroute !== 'laden' && fietsroute.status === 'ok') ||
                (ovReis && ovReis !== 'laden' && ovReis.status === 'ok')) && (
                <div className="mt-4 flex flex-col gap-1 text-xs text-zacht">
                  {ovReis && ovReis !== 'laden' && ovReis.status === 'ok' && (
                    <p>
                      Openbaar vervoer: aankomst{' '}
                      {ovReis.reis.aankomst.toLocaleString('nl-BE', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                      , met {ovReis.reis.wandelMin} min stappen. Vakantiedagen zitten er niet in.
                      Reisadvies via Transitous, op basis van de dienstregeling van De Lijn en
                      NMBS.
                    </p>
                  )}
                  {fietsroute && fietsroute !== 'laden' && fietsroute.status === 'ok' && (
                    <p>
                      Fiets: zonder verkeersinschatting. Route © openrouteservice by HeiGIT, data
                      van OpenStreetMap.
                    </p>
                  )}
                </div>
              )}

            {/* Elke rij is volledig aanklikbaar: bellen op een telefoon, mailen, of naar de site.
                Het nummer en het adres blijven zichtbaar, zodat je ze ook kan overnemen. Op een
                smal scherm zijn de rijen 48 px hoog, groot genoeg voor een duim. */}
            {(school.telefoon || school.email || school.website) && (
              <>
                <h3 className="mt-7 text-base font-semibold text-inkt">Contact</h3>
                <ul className="mt-2 divide-y divide-rand overflow-hidden rounded-md border border-rand text-sm">
                  {school.telefoon && (
                    <ContactRij
                      href={`tel:${school.telefoon.replace(/[^\d+]/g, '')}`}
                      label="Telefoon"
                      waarde={school.telefoon}
                    />
                  )}
                  {school.email && (
                    <ContactRij href={`mailto:${school.email}`} label="E-mail" waarde={school.email} />
                  )}
                  {school.website && (
                    <ContactRij
                      href={school.website}
                      label="Website"
                      waarde={toonUrl(school.website)}
                      extern
                    />
                  )}
                </ul>
              </>
            )}
            {/* Hoog in de fiche en niet onderaan: het is de plaats waar het definitieve aanbod
                staat, en wie twijfelt moet er niet eerst voor door de hele fiche. */}
            <a
              href={school.linkFiche}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex min-h-12 items-center justify-center rounded-lg bg-accent px-4 py-2 text-center text-sm font-medium text-accent-inkt hover:bg-accent"
            >
              Officiële fiche bij Onderwijs Vlaanderen ↗
            </a>
          </div>

          <div className="border-t border-rand px-5 py-5 lg:border-t-0 lg:px-8 lg:py-6">
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="text-base font-semibold text-inkt">Studieaanbod</h3>
                {schooljaarAanbod !== null && (
                  <span className="text-sm whitespace-nowrap text-zacht">
                    schooljaar {schooljaarAanbod}-{schooljaarAanbod + 1}
                  </span>
                )}
              </div>
              {campus.scholen.length > 1 && aanbod.length > 0 && (
                <p className="mt-1 text-sm text-zacht">
                  Alle richtingen op dit adres samen, over de {campus.scholen.length} scholen
                  heen.
                </p>
              )}
              {/* Zegt waarom dit adres in de lijst staat. Zonder markering zocht je in 27
                  richtingen naar die ene die je in de filter koos. Vet en een vinkje, niet enkel
                  een kleur. */}
              {aanbod.some((r) => richtingInKeuzes(r, richtingKeuzes)) && (
                <p className="mt-1 text-sm text-zacht">
                  <span aria-hidden="true">✓</span> Gemarkeerd: wat jullie bij de filters kozen.
                </p>
              )}
              {aanbod.length === 0 ? (
                <p className="mt-2 text-sm text-zacht italic">
                  Geen studieaanbod geregistreerd op dit adres. Kijk op de officiële fiche.
                </p>
              ) : (
                // De key hangt aan het adres: een andere school opent met haar eigen beginstand,
                // niet met wat er bij de vorige open- of dichtgeklapt was.
                <div key={campus.id} className="mt-3 border-t border-rand">
                  {perGraad.map((groep) => {
                    const gekozen = groep.richtingen.filter((r) =>
                      richtingInKeuzes(r, richtingKeuzes),
                    ).length
                    const zonderVervolgHier = groep.richtingen.filter((r) =>
                      zonderVervolg.has(aanbodSleutel(r)),
                    ).length
                    return (
                      <details
                        key={groep.graad}
                        open={graadOpen(groep.richtingen)}
                        className="group border-b border-rand"
                      >
                        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 py-2 [&::-webkit-details-marker]:hidden">
                          <Driehoek className="group-open:rotate-90" />
                          <span className="flex-1 text-[0.9375rem] font-semibold text-inkt">
                            {groep.graad}
                          </span>
                          <span className="text-sm text-zacht">
                            {groep.richtingen.length}{' '}
                            {groep.richtingen.length === 1 ? 'richting' : 'richtingen'}
                            {gekozen > 0 && `, ${gekozen} gekozen`}
                            {zonderVervolgHier > 0 &&
                              `, ${zonderVervolgHier} zonder vervolg hier`}
                          </span>
                        </summary>
                        <ul className="flex flex-col gap-1.5 pb-3.5 pl-6">
                          {groep.richtingen.map((richting) => (
                            <RichtingRij
                              key={`${richting.code}-${richting.naam}`}
                              richting={richting}
                              gekozen={richtingInKeuzes(richting, richtingKeuzes)}
                              geenVervolg={zonderVervolg.get(aanbodSleutel(richting))}
                              meerdereScholen={vervolg?.meerdereScholen ?? false}
                              onOpenAdres={onOpenAdres}
                            />
                          ))}
                        </ul>
                      </details>
                    )
                  })}
                </div>
              )}
              {vervolg && vervolg.ontbrekend.length > 0 && (
                <Ontbrekend
                  groepen={vervolg.ontbrekend}
                  meerdereScholen={vervolg.meerdereScholen}
                  onOpenAdres={onOpenAdres}
                />
              )}
              <p className="mt-3 text-xs text-zacht">
                Richtingen zijn per graad samengevat: de brondata vermeldt elk leerjaar apart,
                hier staat elke richting één keer. Controleer de officiële fiche voor het
                definitieve aanbod.
              </p>
            </section>

            {/* Leerlingenkenmerken staan ná het studieaanbod: wie een school bekijkt, zoekt eerst
                wat je er kan studeren. Ze staan er wel bij, want ze zeggen iets over de groep
                waarin je kind terechtkomt — met de nodige omkadering, zie de voetnoot onderaan
                het blok. */}
            {kenmerkenMeta && (
              <section className="mt-7 border-t border-rand pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="text-base font-semibold text-inkt">Leerlingenkenmerken</h3>
                  <span className="text-sm whitespace-nowrap text-zacht">schooljaar {kenmerkenMeta.schooljaar}</span>
                </div>
                {school.leerlingenkenmerken === null ? (
                  <p className="mt-2 text-sm text-zacht italic">
                    Deze school staat niet in de publicatie van schooljaar{' '}
                    {kenmerkenMeta.schooljaar}. Dat gebeurt bij scholen die geen werkingstoelagen
                    krijgen en bij scholen die pas onlangs zijn opgesplitst of opgericht.
                  </p>
                ) : (
                  <>
                    {/* Het aanbod hierboven geldt voor het hele adres, deze cijfers niet. Dat
                        verschil moet er staan, anders leest iemand ze als kenmerken van de
                        campus. */}
                    <p className="mt-1 text-sm text-zacht">
                      {campus.scholen.length > 1
                        ? `Alleen van ${school.naam}, niet van de andere scholen op dit adres.`
                        : 'Van deze school, over al haar vestigingen samen.'}
                    </p>
                    <dl className="mt-4 grid gap-5 lg:grid-cols-2 lg:gap-x-6">
                      {KENMERKEN.map((kenmerk) => (
                        <Kenmerkbalk
                          key={kenmerk.veld}
                          label={kenmerk.label}
                          uitleg={kenmerk.uitleg}
                          aandeel={school.leerlingenkenmerken![kenmerk.veld]}
                        />
                      ))}
                    </dl>
                    <p className="mt-4 text-xs text-zacht">
                      Geteld op {datumLabel(kenmerkenMeta.teldatum)} voor de berekening van de
                      werkingstoelagen. Het zijn indicatieve achtergrondcijfers over de
                      leerlingengroep: ze zeggen niets over de kwaliteit van het onderwijs of over
                      hoe je kind het er zou doen. Baseer er dus geen schoolkeuze op.
                    </p>
                  </>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Vanaf zoveel richtingen klapt een graad dicht op een breed scherm. */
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

/**
 * De lijn van jullie adres naar de school, met fiets en openbaar vervoer als twee haltes.
 * Op een smal scherm ligt ze horizontaal en staan de twee naast elkaar, zodat je beide
 * reistijden ziet zonder te scrollen. Op een breed scherm loopt ze verticaal langs de kolom.
 *
 * De lijn en de bollen zijn versiering en staan aria-hidden: de informatie zit in de `<dl>`.
 */
function Reisstrook({ children }: { children: ReactNode }) {
  return (
    <div className="relative mt-4 lg:pl-7">
      <div aria-hidden="true" className="lg:hidden">
        <div className="flex justify-between text-[0.8125rem] text-zacht">
          <span>Jullie adres</span>
          <span>School</span>
        </div>
        <div className="relative mt-1 h-[1.0625rem]">
          <div className="absolute inset-x-2 top-[0.4375rem] border-t-[3px] border-accent" />
          <div className="absolute top-0 left-0 size-[1.0625rem] rounded-full border-[3px] border-accent bg-kaart" />
          <div className="absolute top-0 right-0 size-[1.0625rem] rounded-full bg-accent" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute top-2 bottom-2.5 left-[0.4375rem] hidden border-l-[3px] border-accent lg:block"
      />
      <p aria-hidden="true" className="relative hidden text-sm text-zacht lg:block">
        <span className="absolute top-0.5 -left-7 size-[1.0625rem] rounded-full border-[3px] border-accent bg-kaart" />
        Jullie adres
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-3 lg:mt-4 lg:grid-cols-1 lg:gap-5">{children}</dl>
      <p aria-hidden="true" className="relative mt-5 hidden text-sm font-semibold text-inkt lg:block">
        <span className="absolute top-0.5 -left-7 size-[1.0625rem] rounded-full bg-accent" />
        School
      </p>
    </div>
  )
}

function Reismodus({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute top-2.5 -left-[1.5625rem] hidden size-[0.6875rem] rounded-sm bg-accent lg:block"
      />
      <dt className="text-sm font-semibold text-inkt">{label}</dt>
      {children}
    </div>
  )
}

/** De reistijd zelf, het getal waarvoor een ouder deze fiche opent. */
function ReisDuur({ minuten }: { minuten: number }) {
  return (
    <dd className="text-[1.75rem] leading-tight font-bold text-inkt tabular-nums lg:text-[1.875rem]">
      {minuten} min
    </dd>
  )
}

function ReisMelding({ children }: { children: ReactNode }) {
  return <dd className="mt-0.5 text-sm text-zacht italic">{children}</dd>
}

function ContactRij({
  href,
  label,
  waarde,
  extern = false,
}: {
  href: string
  label: string
  waarde: string
  extern?: boolean
}) {
  return (
    <li>
      <a
        href={href}
        {...(extern ? { target: '_blank', rel: 'noreferrer' } : {})}
        className="flex min-h-12 items-center justify-between gap-3 px-3 py-2 hover:bg-hover lg:min-h-0"
      >
        <span className="shrink-0 text-zacht">{label}</span>
        {/* Een e-mailadres breekt enkel vóór de @, en elk deel blijft heel: zo gaat
            "dir.goossens@st-gabriel.be" als "dir.goossens" en "@st-gabriel.be" over twee regels.
            `break-all` brak waar de rand toevallig viel ("st-gabriel.b" en een losse "e"), en
            een afbreekpunt na elke punt koos de laatste ("st-gabriel." en "be"). Is één deel
            zelf breder dan de kolom, dan breekt overflow-wrap het alsnog af in plaats van over te
            lopen. */}
        <span className="min-w-0 text-right text-inkt">
          {waarde.split(/(?=@)/).map((deel, i) => (
            <span key={i} className="inline-block max-w-full [overflow-wrap:anywhere]">
              {deel}
            </span>
          ))}
        </span>
      </a>
    </li>
  )
}

/** Dezelfde sleutel waarop `campusAanbod` ontdubbelt: korte naam, graad, finaliteit. */
function aanbodSleutel(r: Richting): string {
  return `${r.naam}|${r.graad}|${r.finaliteit}`
}

/**
 * De graden die op dit adres ontbreken, en waar dezelfde school ze wel inricht. In jaren gezegd,
 * niet in graden: een zevende jaar staat in de bron onder de derde graad, dus "geen derde graad"
 * stond soms vlak onder een groep "Derde graad" met enkel zevende jaren. En "jaar 1 tot 4"
 * zegt een ouder meer dan "eerste en tweede graad".
 *
 * Enkel dezelfde school, niet de scholengemeenschap: dat is een andere inschrijving. Welke
 * graden er staan en waarom, staat in `lib/vervolg.ts`.
 */
function Ontbrekend({
  groepen,
  meerdereScholen,
  onOpenAdres,
}: {
  groepen: OntbrekendeGraden[]
  meerdereScholen: boolean
  onOpenAdres: (campusId: string, schoolnummer: string) => void
}) {
  return (
    <div className="mt-3 flex flex-col gap-3 rounded-lg border border-rand px-3 py-2.5 text-sm">
      {groepen.map(({ graden, elders }) => {
        const jaren = jarenLabel(graden)
        return (
          <section key={graden.join('|')}>
            <h4 className="font-semibold text-inkt">
              {elders.length > 0
                ? `${hoofdletter(jaren)} op een ander adres`
                : `Geen ${jaren} op dit adres`}
            </h4>
            {elders.length > 0 ? (
              <AdressenPerSchool
                elders={elders}
                meerdereScholen={meerdereScholen}
                zin="richt ze in op:"
                onOpenAdres={onOpenAdres}
                metAantal
              />
            ) : (
              <p className="mt-0.5 text-zacht">
                {meerdereScholen
                  ? 'Geen van de scholen op dit adres richt ze op een ander adres in.'
                  : 'Deze school richt ze op geen ander adres in.'}
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}

/**
 * De andere adressen, per school. Staat er maar één school op dit adres, dan is het "dezelfde
 * school". Staan er meer, dan noemen we de school: de bovenbouw en de middenschool op één adres
 * hebben vaak elk een eigen schoolnummer, en wie de fiche via de middenschool opende, mocht het
 * adres van de bovenbouw niet als "dezelfde school" lezen.
 */
function AdressenPerSchool({
  elders,
  meerdereScholen,
  zin,
  onOpenAdres,
  metAantal = false,
}: {
  elders: VervolgAdres[]
  meerdereScholen: boolean
  /** Wat de school doet, na haar naam: "richt ze in op:", "heeft die wel op:". */
  zin: string
  onOpenAdres: (campusId: string, schoolnummer: string) => void
  metAantal?: boolean
}) {
  const perSchool = new Map<string, VervolgAdres[]>()
  for (const a of elders) {
    const sleutel = meerdereScholen ? a.schoolnummer : ''
    perSchool.set(sleutel, [...(perSchool.get(sleutel) ?? []), a])
  }
  return [...perSchool.values()].map((adressen) => (
    <div key={adressen[0].schoolnummer} className="mt-0.5">
      <p className={metAantal ? 'text-zacht' : ''}>
        {meerdereScholen ? adressen[0].schoolNaam : 'Dezelfde school'} {zin}
      </p>
      <ul className={`flex flex-col ${metAantal ? 'mt-1 gap-1' : ''}`}>
        {adressen.map((a) => (
          <li key={a.campusId} className="flex items-baseline justify-between gap-3">
            {/* Tikdoel van 48 px op een telefoon, zoals de andere knoppen in de fiche. */}
            <button
              type="button"
              onClick={() => onOpenAdres(a.campusId, a.schoolnummer)}
              className="min-h-12 text-left text-inkt underline lg:min-h-0"
            >
              {a.straat} {huisnummerLabel(a.huisnummer)}, {a.gemeente}
            </button>
            {metAantal && (
              <span className="shrink-0 text-zacht">
                {a.aantalRichtingen} {a.aantalRichtingen === 1 ? 'richting' : 'richtingen'}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  ))
}

/** "jaar 5 en 6" voor één graad, "jaar 1 tot 4" voor twee opeenvolgende. */
function jarenLabel(graden: Graad[]): string {
  const eerste = GRADEN.indexOf(graden[0]) * 2 + 1
  const laatste = GRADEN.indexOf(graden[graden.length - 1]) * 2 + 2
  return `jaar ${eerste} ${graden.length === 1 ? 'en' : 'tot'} ${laatste}`
}

function hoofdletter(tekst: string): string {
  return tekst.charAt(0).toUpperCase() + tekst.slice(1)
}

function RichtingRij({
  richting,
  gekozen,
  geenVervolg,
  meerdereScholen,
  onOpenAdres,
}: {
  richting: Richting
  gekozen: boolean
  /** Gezet als deze richting op dit adres geen derde graad in haar domein heeft. */
  geenVervolg: VervolgAdres[] | undefined
  meerdereScholen: boolean
  onOpenAdres: (campusId: string, schoolnummer: string) => void
}) {
  return (
    // Eén lijstitem per richting, ook met de waarschuwing erbij: anders telt een schermlezer
    // een richting meer dan de kop van de graad zegt.
    <li className="text-sm">
      <div
        className={`flex items-start justify-between gap-2 ${
          gekozen ? '-mx-1.5 rounded-md bg-hover px-1.5 py-0.5' : ''
        }`}
      >
        <span className={gekozen ? 'font-semibold text-inkt' : 'text-inkt'}>
          {gekozen && (
            <>
              <span aria-hidden="true" className="mr-1">
                ✓
              </span>
              <span className="sr-only">Gekozen: </span>
            </>
          )}
          {richting.naam}
          {richting.duaal && <span className="ml-1 text-xs text-zacht">(duaal leren)</span>}
        </span>
        {richting.finaliteit !== null && (
          <span className={`shrink-0 ${FINALITEIT_CHIP} ${FINALITEIT_STYLES[richting.finaliteit]}`}>
            <span aria-hidden="true" className="text-[0.62em] leading-none">
              {FINALITEIT_TEKEN[richting.finaliteit]}
            </span>
            {richting.finaliteit}
          </span>
        )}
      </div>
      {geenVervolg && (
        // Geen kleur alleen: een icoon en een volledige zin dragen de melding (WCAG 1.4.1).
        <div className="mt-0.5 flex gap-1.5 pl-4 text-xs text-waarschuwing">
          <span aria-hidden="true">⚠</span>
          <div>
            <p>
              {geenVervolgZin(richting)}
              {geenVervolg.length > 0
                ? '.'
                : meerdereScholen
                  ? ', en ook niet op een ander adres van de school met deze richting.'
                  : ', en ook niet op een ander adres van deze school.'}
            </p>
            {geenVervolg.length > 0 && (
              <AdressenPerSchool
                elders={geenVervolg}
                meerdereScholen={meerdereScholen}
                zin="heeft die wel op:"
                onOpenAdres={onOpenAdres}
              />
            )}
          </div>
        </div>
      )}
    </li>
  )
}

/**
 * Het begin van de waarschuwing. In de tweede graad is het domein Domeinoverschrijdend (code 9)
 * volledig aso: geteld op 18/12/2026, 12 van de 12 richtingen. "Dit studiedomein
 * (Domeinoverschrijdend)" zegt een ouder niets, "aso" wel. In jaren en niet "derde graad", om
 * dezelfde reden als bij `Ontbrekend`: een zevende jaar staat in de bron onder de derde graad.
 */
function geenVervolgZin(richting: Richting): string {
  if (richting.domeinCode === '9') return 'Geen aso in jaar 5 en 6 op dit adres'
  return `Geen jaar 5 en 6 in dit studiedomein (${domeinLabel(richting.domeinCode)}) op dit adres`
}

/**
 * Eén indicator: het percentage groot, met een balk en een uitleg eronder. De balk is bewust
 * neutraal grijs: een kleurschaal van groen naar rood zou er een oordeel van maken, en dat is
 * het niet. De uitleg blijft staan: zonder die omkadering lees je de cijfers als een rapport.
 */
function Kenmerkbalk({
  label,
  uitleg,
  aandeel,
}: {
  label: string
  uitleg: string
  aandeel: number | null
}) {
  return (
    <div>
      <dt className="text-sm text-inkt lg:min-h-[2.625rem]">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold text-inkt tabular-nums">
        {percentageLabel(aandeel)}
      </dd>
      <KenmerkBalkje aandeel={aandeel} />
      <p className="mt-1 text-xs text-zacht">{uitleg}</p>
    </div>
  )
}

/**
 * Toont een website als kaal domein ("example.com" in plaats van
 * "https://www.example.com/secundair/"). Valt terug op de ruwe waarde als het geen geldige URL
 * is — de brondata bevat af en toe een adres zonder protocol.
 */
function toonUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
