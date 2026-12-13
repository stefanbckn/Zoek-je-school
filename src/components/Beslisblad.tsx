import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties, Dispatch, SetStateAction } from 'react'
import type { CampusMetAfstand } from '../types'
import { campusLabel, schoolLabel, schoolNamen, vraagtSchoolkeuze } from '../lib/vergelijking'
import {
  berekenUitslag,
  GEWICHTEN,
  gewichtVan,
  heeftInvoer,
  isIngevuld,
  klikAdres,
  LEEG_BLAD,
  notitieSleutel,
  ONDERWERPEN,
  PLAATS_LABEL,
  plaatsVan,
  PUNTEN,
  RUIS,
  SMAL,
  wisKeuze,
  zetGelijk,
  zetGewicht,
  zetNotitie,
  zetSchoolnaam,
} from '../lib/beslisblad'
import type { Beslisblad as BeslisbladStand, Onderwerp, Plaats } from '../lib/beslisblad'
import { KenmerkBalkje } from './KenmerkBalkje'
import { SchoolKop } from './SchoolKop'

interface BeslisbladProps {
  campussen: CampusMetAfstand[]
  blad: BeslisbladStand
  onChange: Dispatch<SetStateAction<BeslisbladStand>>
}

/**
 * Het raster van het blad: links het onderwerp, daarnaast één kolom per school. Vanaf lg en op
 * papier; daaronder staan de scholen per onderwerp onder elkaar. Het aantal kolommen komt als
 * CSS-variabele `--kolommen` mee in `style`: Tailwind vindt enkel klassen die letterlijk in de
 * broncode staan, dus `grid-cols-${n}` zou nooit gebouwd worden.
 */
const RASTER =
  'lg:grid lg:grid-cols-[15rem_repeat(var(--kolommen),minmax(0,1fr))] print:grid print:grid-cols-[24%_repeat(var(--kolommen),minmax(0,1fr))]'

/** Zet het aantal kolommen als CSS-variabele voor `RASTER`. */
function kolommen(n: number): CSSProperties {
  return { '--kolommen': n } as CSSProperties
}

/**
 * "Jullie keuze": de infodagvragen als één gelinieerd blad. Links per onderwerp de vraag en het
 * gewicht, in elke kolom de notities over één school en de knop om ze als beste of tweede aan te
 * duiden. Onderaan, onder elke kolom, de plaats en het getal die daaruit volgen.
 *
 * **Eén blad en geen kaartjes.** Vroeger stond elk onderwerp in een kaart, met per school nog
 * een kaartje met naam en adres: elf onderwerpen maal drie scholen gaf 33 keer dezelfde naam. Nu
 * staan de scholen één keer bovenaan, in dezelfde kop als bij "Gegevens".
 *
 * **Het lijkt bewust op het afgedrukte blad**, met lijnen om op te schrijven: het is een blad
 * om mee te nemen naar de infodag. Op papier wordt een notitie gewone tekst of een stippellijn
 * om met de pen in te vullen; een `<textarea>` drukt slecht af, want wat buiten zijn hoogte
 * valt, wordt afgesneden.
 *
 * De rekenregels en waarom dit geen ranglijst van de site is, staan in `lib/beslisblad.ts`. De
 * uitslag staat enkel hier, in het blad zelf; zie de tests van voorwaarde 4.
 */
export function Beslisblad({ campussen, blad, onChange }: BeslisbladProps) {
  const ids = campussen.map((c) => c.id)
  const uitslag = berekenUitslag(blad, ids)
  const gerangschikt = [...uitslag.stand].sort((a, b) => b.punten - a.punten)
  const heeftUitslag = uitslag.ingevuld > 0
  const naamVan = (campus: CampusMetAfstand) => schoolLabel(campus, blad.schoolnaam[campus.id])
  const tekiezen = campussen.filter(vraagtSchoolkeuze)

  function allesWissen() {
    if (!window.confirm('Alle notities, gewichten en keuzes gaan weg. Dit kan niet ongedaan gemaakt worden.')) return
    onChange(LEEG_BLAD)
  }

  return (
    <div className="mt-4 print:mt-2">
      <div className="px-4 sm:px-8 print:px-0">
        <p className="max-w-[70ch] text-sm text-zacht print:hidden">
          Een blad om mee te nemen naar de infodagen. Noteer per school wat jullie opviel, zeg hoe
          zwaar elk onderwerp weegt en duid per onderwerp de beste en de tweede aan. De volgorde
          onderaan komt uit jullie antwoorden, niet van deze site.{' '}
          <span className="text-inkt">
            Wat je invult, blijft staan zolang deze pagina openstaat, ook als je dit venster sluit.
          </span>{' '}
          Het wordt nergens bewaard of verstuurd: druk het af als je het wil houden.
        </p>
        <p className="hidden text-zacht print:block">
          Per onderwerp: onze notities, hoe zwaar het weegt en welke school we het beste vinden.
        </p>

        {/* Op een adres met meerdere scholen zonder gedeelde naam weet de site niet welke school
            de ouder bedoelt, dus vraagt ze het. Eén keer per adres, niet per onderwerp. De
            gekozen naam komt in de kolomkop, ook bij "Gegevens". */}
        {tekiezen.length > 0 && (
          <div className="mt-4 rounded-xl border border-rand p-3 sm:p-4 print:hidden">
            <h3 className="font-semibold text-inkt">Welke school bedoelen jullie?</h3>
            <p className="mt-0.5 text-sm text-zacht">
              Op {tekiezen.length === 1 ? 'dit adres staan' : 'deze adressen staan'} meerdere
              scholen. Kies de school die jullie bezoeken, dan staat die naam op het blad.
            </p>
            <div className="mt-3 flex flex-col gap-3">
              {tekiezen.map((campus) => (
                <label key={campus.id} className="flex flex-col gap-1 text-sm">
                  <span className="text-zacht">{campusLabel(campus)}</span>
                  <select
                    value={blad.schoolnaam[campus.id] ?? ''}
                    onChange={(e) => onChange((b) => zetSchoolnaam(b, campus.id, e.target.value))}
                    className="min-h-11 w-full rounded-md border border-rand bg-kaart px-2 text-base text-inkt sm:min-h-0 sm:py-1.5 sm:text-sm"
                  >
                    <option value="">Nog niet gekozen</option>
                    {schoolNamen(campus).map((naam) => (
                      <option key={naam} value={naam}>
                        {naam}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* De kop met de schoolnamen, dezelfde als bij "Gegevens". Vanaf lg blijft hij bovenaan
          staan terwijl je scrolt; daaronder staat de naam bij elk notitieveld. Op papier staat
          hij bovenaan en herhaalt hij niet, want het blad is geen tabel. */}
      <div
        aria-hidden="true"
        style={kolommen(campussen.length)}
        className={`mt-5 hidden border-y border-rand bg-kaart shadow-[inset_0_-1px_0_var(--c-inkt)] lg:sticky lg:-top-4 lg:z-20 ${RASTER}`}
      >
        <div />
        {campussen.map((campus) => (
          <div key={campus.id} className="border-l border-rand px-4 py-3 print:px-1 print:py-1">
            <SchoolKop campus={campus} naam={naamVan(campus)} />
          </div>
        ))}
      </div>

      <div className="mt-2 border-t border-rand lg:mt-0 lg:border-t-0 print:mt-0 print:border-t-0">
        {ONDERWERPEN.map((onderwerp) => (
          <OnderwerpRij
            key={onderwerp.id}
            onderwerp={onderwerp}
            campussen={campussen}
            blad={blad}
            naamVan={naamVan}
            onChange={onChange}
          />
        ))}
      </div>

      {/* De volgorde staat onder de kolom van elke school, zodat je geen naam moet zoeken in
          een aparte lijst. Op een telefoon staan de scholen hier wel in de volgorde van hun
          plaats. Dit blijft binnen het blad: niets ervan gaat terug naar de lijst, de kaart of
          een link (voorwaarde 4 in CLAUDE.md). */}
      <section
        aria-labelledby="volgorde-titel"
        aria-live="polite"
        style={kolommen(campussen.length)}
        className={`beslisblad-blok flex flex-col border-b-2 border-inkt ${RASTER}`}
      >
        <div className="px-4 pt-5 pb-3 sm:px-8 lg:py-5 lg:pr-4 print:px-1 print:py-2">
          <h3 id="volgorde-titel" className="text-base font-semibold text-inkt">
            Jullie volgorde
          </h3>
          <p className="mt-0.5 text-xs text-zacht">
            Beste levert {PUNTEN.beste} punten op, tweede {PUNTEN.tweede}, de rest {PUNTEN.rest},
            gelijk {PUNTEN.gelijk}. Alles maal het gewicht, herrekend naar 100.
          </p>
        </div>
        {campussen.map((campus) => {
          const s = uitslag.stand.find((x) => x.campusId === campus.id)
          if (!s) return null
          return (
            <div
              key={campus.id}
              style={{ order: heeftUitslag ? s.plaats : undefined }}
              className="border-t border-rand px-4 py-3 sm:px-8 lg:order-none! lg:border-t-0 lg:border-l lg:px-4 lg:py-5 print:order-none! print:border-t-0 print:border-l print:px-1 print:py-2"
            >
              <p className="text-sm font-semibold text-inkt lg:hidden print:hidden">
                {naamVan(campus)}
              </p>
              <p className="text-sm text-zacht">
                {heeftUitslag ? `${s.plaats}e plaats` : 'Nog niets gekozen'}
                <span className="sr-only"> voor {naamVan(campus)}</span>
              </p>
              <p className="text-[1.625rem] leading-tight font-bold text-inkt tabular-nums">
                {heeftUitslag ? Math.round(s.op100) : '–'}
              </p>
              {/* Hetzelfde neutrale grijs als bij de leerlingenkenmerken: geen kleur per
                  school en geen groen of rood, het getal ernaast zegt het al. */}
              <KenmerkBalkje aandeel={heeftUitslag ? s.op100 / 100 : 0} />
              {heeftUitslag && (
                <p className="mt-1 text-xs text-zacht">
                  {s.punten} punten · beste bij {s.keerBeste} van {uitslag.ingevuld}
                </p>
              )}
            </div>
          )
        })}
      </section>
      <div className="px-4 pt-3 pb-6 sm:px-8 sm:pb-8 print:px-0 print:pb-0">
        <p className="max-w-[70ch] text-sm text-zacht">
          {vonnis(uitslag.ingevuld, uitslag.meewegend, gerangschikt, campussen, naamVan)}
        </p>
        {heeftInvoer(blad) && (
          <button
            type="button"
            onClick={allesWissen}
            className="mt-3 rounded-md border border-rand px-3 py-1.5 text-sm font-medium text-inkt hover:bg-hover print:hidden"
          >
            Alles wissen
          </button>
        )}
      </div>
    </div>
  )
}

function OnderwerpRij({
  onderwerp,
  campussen,
  blad,
  naamVan,
  onChange,
}: {
  onderwerp: Onderwerp
  campussen: CampusMetAfstand[]
  blad: BeslisbladStand
  naamVan: (campus: CampusMetAfstand) => string
  onChange: Dispatch<SetStateAction<BeslisbladStand>>
}) {
  const ids = campussen.map((c) => c.id)
  const gewicht = gewichtVan(blad, onderwerp.id)
  const gelijk = blad.keuze[onderwerp.id]?.gelijk ?? false
  const aangeklikt = (blad.keuze[onderwerp.id]?.volgorde ?? []).filter((id) => ids.includes(id))
  const af = isIngevuld(blad, onderwerp.id, ids)
  const gewichtLabel = GEWICHTEN.find((g) => g.waarde === gewicht)?.label

  /*
   * "Telt niet mee" klapt het onderwerp in: elf onderwerpen maal drie of vier scholen is op
   * een telefoon anders een eindeloze lap. De titel en de gewichten blijven staan, zodat je het
   * met één klik terug openklapt. Notities en keuzes blijven in de stand staan, ook ingeklapt.
   */
  const dicht = gewicht === 0
  const heeftNotities = ids.some(
    (id) => (blad.notities[notitieSleutel(onderwerp.id, id)] ?? '').trim() !== '',
  )

  let hint = ''
  if (gelijk) hint = 'Alle scholen krijgen evenveel punten.'
  else if (af) hint = 'Ingevuld. Klik een keuze opnieuw om ze weg te halen.'
  else if (aangeklikt.length === 1) hint = 'Kies nu de tweede.'

  // Op een breed scherm onder de vraag, op een telefoon onder de scholen: daar hoort het bij
  // wat je net aanklikte. Twee keer in de DOM, telkens één ervan verborgen.
  const keuzeKnoppen = (className: string) => (
    <div className={`flex-wrap items-center gap-2 text-xs text-zacht print:hidden ${className}`}>
      <button
        type="button"
        aria-pressed={gelijk}
        onClick={() => onChange((b) => zetGelijk(b, onderwerp.id))}
        className="min-h-11 rounded-md border border-rand px-2.5 font-medium text-inkt hover:bg-hover aria-pressed:border-inkt sm:min-h-0 sm:py-1"
      >
        Gelijkspel
      </button>
      {(aangeklikt.length > 0 || gelijk) && (
        <button
          type="button"
          onClick={() => onChange((b) => wisKeuze(b, onderwerp.id))}
          className="min-h-11 rounded-md border border-rand px-2.5 font-medium text-inkt hover:bg-hover sm:min-h-0 sm:py-1"
        >
          Keuze wissen
        </button>
      )}
      {hint && <span className="basis-full">{hint}</span>}
    </div>
  )

  return (
    <article
      style={kolommen(campussen.length)}
      className={`beslisblad-blok border-b border-rand ${RASTER} ${dicht ? 'bg-grond' : ''} ${
        dicht && !heeftNotities ? 'print:hidden' : ''
      }`}
    >
      <div className="px-4 py-4 sm:px-8 lg:pr-4 print:px-1 print:py-2">
        <h3 className={`text-[0.9375rem] font-semibold ${dicht ? 'text-zacht' : 'text-inkt'}`}>
          {onderwerp.titel}
        </h3>
        {!dicht && (
          <>
            <p className="mt-0.5 text-[0.8125rem] text-zacht">{onderwerp.vraag}</p>
            {onderwerp.tip && (
              <p className="mt-0.5 text-xs text-zacht italic print:hidden">{onderwerp.tip}</p>
            )}
          </>
        )}
        <div
          role="group"
          aria-label={`Gewicht van ${onderwerp.titel}`}
          className="mt-2.5 flex flex-wrap gap-1 print:hidden"
        >
          {GEWICHTEN.map((g) => (
            <button
              key={g.waarde}
              type="button"
              aria-pressed={g.waarde === gewicht}
              onClick={() => onChange((b) => zetGewicht(b, onderwerp.id, g.waarde))}
              className="min-h-11 rounded-md border border-rand px-2.5 text-xs font-medium text-inkt hover:bg-hover aria-pressed:border-inkt aria-pressed:bg-inkt aria-pressed:text-kaart sm:min-h-0 sm:py-1"
            >
              {g.label}
            </button>
          ))}
        </div>
        <p className="hidden text-xs text-zacht print:block">Gewicht: {gewichtLabel}</p>
        {!dicht && keuzeKnoppen('mt-3 hidden lg:flex')}
      </div>

      {dicht ? (
        <p className="px-4 pb-4 text-xs text-zacht sm:px-8 lg:col-[2/-1] lg:border-l lg:border-rand lg:px-4 lg:py-4 print:hidden">
          Telt niet mee en staat ingeklapt. Kies een gewicht om het open te klappen
          {heeftNotities ? '; je notities staan er nog.' : '.'}
        </p>
      ) : (
        <>
          {campussen.map((campus) => (
            <NotitieCel
              key={campus.id}
              onderwerp={onderwerp}
              campus={campus}
              naam={naamVan(campus)}
              plaats={plaatsVan(blad, onderwerp.id, campus.id, ids)}
              kiesLabel={aangeklikt.length === 0 ? 'Kies als beste' : 'Kies als tweede'}
              notitie={blad.notities[notitieSleutel(onderwerp.id, campus.id)] ?? ''}
              onNotitie={(tekst) => onChange((b) => zetNotitie(b, onderwerp.id, campus.id, tekst))}
              onKies={() => onChange((b) => klikAdres(b, onderwerp.id, campus.id, ids))}
            />
          ))}
          {keuzeKnoppen('flex px-4 pb-4 sm:px-8 lg:hidden')}
        </>
      )}

      {/* Ingeklapt met notities: op papier toch de notities, want die zijn geschreven. */}
      {dicht && heeftNotities && (
        <ul className="col-[2/-1] hidden list-none p-0 print:block">
          {campussen.map((campus) => {
            const tekst = (blad.notities[notitieSleutel(onderwerp.id, campus.id)] ?? '').trim()
            if (!tekst) return null
            return (
              <li key={campus.id} className="mt-1">
                <span className="font-semibold text-inkt">{naamVan(campus)}:</span>{' '}
                <span className="whitespace-pre-wrap text-inkt">{tekst}</span>
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}

function NotitieCel({
  onderwerp,
  campus,
  naam,
  plaats,
  kiesLabel,
  notitie,
  onNotitie,
  onKies,
}: {
  onderwerp: Onderwerp
  campus: CampusMetAfstand
  naam: string
  plaats: Plaats | null
  kiesLabel: string
  notitie: string
  onNotitie: (tekst: string) => void
  onKies: () => void
}) {
  const veldRef = useRef<HTMLTextAreaElement>(null)
  const voluit = `${naam}, ${campusLabel(campus)}`

  // Het veld groeit mee met wat je typt: een vaste hoogte met een schuifbalk in een smalle
  // kolom leest slecht, en de lijnen moeten doorlopen tot onder de laatste regel.
  useLayoutEffect(() => {
    const veld = veldRef.current
    if (!veld) return
    veld.style.height = 'auto'
    veld.style.height = `${veld.scrollHeight}px`
  }, [notitie])

  const beste = plaats === 'beste'

  return (
    // De beste krijgt een donkere lijn (bovenaan in de kolom, links op een telefoon) en een
    // lichte vulling. Nooit enkel kleur: de knop zegt "Beste".
    <div
      className={`flex min-w-0 flex-col gap-1.5 px-4 py-3 sm:px-8 lg:border-l lg:border-rand lg:px-4 lg:py-4 print:border-l print:border-rand print:px-1 print:py-2 ${
        beste
          ? 'bg-hover shadow-[inset_3px_0_0_var(--c-inkt)] lg:shadow-[inset_0_3px_0_var(--c-inkt)] print:shadow-none'
          : ''
      }`}
    >
      <p className="text-sm font-semibold text-inkt lg:hidden print:hidden">{naam}</p>
      <textarea
        ref={veldRef}
        value={notitie}
        onChange={(e) => onNotitie(e.target.value)}
        rows={onderwerp.ruim ? 4 : 2}
        placeholder="Jullie notities"
        aria-label={`Notitie over ${onderwerp.titel.toLowerCase()} bij ${voluit}`}
        className="gelinieerd w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-base text-inkt placeholder:text-zacht sm:text-sm print:hidden"
      />
      {/* Op papier: de notitie als gewone tekst, of lege lijnen om met de pen in te vullen. */}
      {notitie.trim() ? (
        <p className="hidden whitespace-pre-wrap text-inkt print:block">{notitie}</p>
      ) : (
        // Een paar schrijflijnen, zoals het gelinieerde veld op het scherm. Lijnen in plaats
        // van een achtergrond: die valt weg als "Achtergrondbeelden" uitstaat.
        <div aria-hidden="true" className="hidden print:block">
          {Array.from({ length: onderwerp.ruim ? 4 : 3 }, (_, i) => (
            <div key={i} className="h-6 border-b border-dotted border-inkt" />
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={onKies}
        aria-pressed={plaats === 'beste' || plaats === 'tweede'}
        className={`mt-1 min-h-11 self-start rounded-md border px-2.5 text-xs font-medium sm:min-h-0 sm:py-1 print:hidden ${
          beste
            ? 'border-inkt bg-inkt text-kaart'
            : plaats
              ? 'border-inkt text-inkt'
              : 'border-rand text-inkt hover:bg-hover'
        }`}
      >
        {plaats ? PLAATS_LABEL[plaats] : kiesLabel}
        {beste && <span aria-hidden="true"> ✓</span>}
        <span className="sr-only">
          {' '}
          voor {onderwerp.titel.toLowerCase()}: {voluit}
        </span>
      </button>
      {plaats && <p className="hidden text-xs font-semibold text-inkt print:block">{PLAATS_LABEL[plaats]}</p>}
    </div>
  )
}

/**
 * De zin onder de balkjes. Bij een klein verschil zegt het blad uitdrukkelijk dat het niet
 * kiest: een voorsprong van twee punten op honderd hangt aan één gewicht, en dat mag niet als
 * een uitslag lezen.
 */
function vonnis(
  ingevuld: number,
  meewegend: number,
  gerangschikt: { campusId: string; op100: number }[],
  campussen: CampusMetAfstand[],
  naamVan: (campus: CampusMetAfstand) => string,
): string {
  if (meewegend === 0) return 'Alle onderwerpen staan op "Telt niet mee", dus er valt niets te tellen.'
  if (ingevuld === 0) {
    return 'Nog niets aangeduid. Zodra je bij één onderwerp een beste en een tweede kiest, beweegt de volgorde mee.'
  }
  const [eerste, tweede] = gerangschikt
  const campus = campussen.find((c) => c.id === eerste.campusId)
  const verschil = eerste.op100 - tweede.op100
  const teller = `${ingevuld} van ${meewegend} meewegende onderwerpen ingevuld.`
  if (verschil < RUIS) {
    return `De scholen liggen dicht bij elkaar. Dat is binnen de ruis: dit blad kiest hier niet voor jullie. ${teller}`
  }
  const voorop = `${campus ? naamVan(campus) : 'Eén school'} staat voorop met ${Math.round(verschil)} punten voorsprong.`
  const duiding =
    verschil < SMAL
      ? 'Een smalle voorsprong die kan omslaan als je één gewicht verschuift.'
      : 'Een duidelijke voorsprong in jullie eigen antwoorden.'
  return `${voorop} ${duiding} ${teller}`
}
