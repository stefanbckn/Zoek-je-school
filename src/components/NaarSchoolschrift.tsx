import { useRef, useState } from 'react'
import type { CampusMetAfstand } from '../types'
import { nogTeKiezen, schriftLink, schriftScholen } from '../lib/schoolschrift'
import { onthoudVergelijking } from '../lib/terugkeer'
import type { SchriftBron, Vertrekpunt } from '../lib/schoolschrift'
import { campusLabel, schoolNamen, vraagtSchoolkeuze } from '../lib/vergelijking'

interface NaarSchoolschriftProps {
  campussen: CampusMetAfstand[]
  /** Per campus-id de school die de ouder bedoelt. Bepaalt ook de naam in de kolomkop. */
  namen: Record<string, string>
  onKiesNaam: (campusId: string, naam: string) => void
  bron: SchriftBron
  /** Het gekozen adres of de gekozen gemeente. Gaat zelf nooit mee in de link. */
  zoeklocatie: Vertrekpunt | null
}

/**
 * De stap van vergelijken naar kiezen: de scholen gaan mee naar Schoolschrift, waar het gezin
 * zelf noteert en beslist. Vervangt sinds 3.0.0 het blad "Jullie keuze".
 *
 * Op een adres met meerdere scholen zonder gedeelde naam weet de site niet welke school de ouder
 * bedoelt, dus vraagt ze het eerst. De knop staat er dan wel al: wie klikt, wordt naar de
 * eerste open vraag gebracht in plaats van een uitgeschakelde knop te zien zonder uitleg.
 */
export function NaarSchoolschrift({
  campussen,
  namen,
  onKiesNaam,
  bron,
  zoeklocatie,
}: NaarSchoolschriftProps) {
  const [gevraagd, setGevraagd] = useState(false)
  const eersteOpen = useRef<HTMLSelectElement>(null)
  const vragen = campussen.filter(vraagtSchoolkeuze)
  const open = nogTeKiezen(campussen, namen)
  const toonFout = gevraagd && open.length > 0
  const link = () => schriftLink(schriftScholen(campussen, namen, bron, zoeklocatie))

  return (
    <section
      aria-labelledby="schoolschrift-titel"
      className="mt-4 rounded-xl border border-rand p-3 sm:p-4 print:hidden"
    >
      <h3 id="schoolschrift-titel" className="font-semibold text-inkt">
        Samen kiezen in Schoolschrift
      </h3>
      <p className="mt-0.5 max-w-[70ch] text-sm text-zacht">
        Schrijf per school op wat je hoort op de infodag, en kies samen met je kind welke school
        overblijft. De naam, het studieaanbod en meestal de website vullen we al in. Staan er meerdere
        scholen op een adres, dan is dat het aanbod van allemaal samen.
      </p>
      <p className="mt-1 max-w-[70ch] text-sm text-zacht">
        {zoeklocatie ? (
          <>
            Ook de afstand in vogelvlucht gaat mee, vanaf het adres dat je in de zoekbalk koos. Koos je
            enkel een gemeente, dan meten we vanaf het centrum. De reistijd gaat mee voor elke school
            die je in de lijst al aanklikte. Werd de pagina intussen opnieuw geladen, klik die scholen dan
            nog eens aan. Een reistijd blijft leeg als we ze niet konden berekenen, of als te voet
            sneller is dan het openbaar vervoer. Je adres zelf gaat niet mee. Uit de afstanden kan iemand
            wel ongeveer afleiden waar je woont.
          </>
        ) : (
          'Kies je eerst een adres of gemeente in de zoekbalk, dan vullen we ook de afstand in.'
        )}
      </p>
      {vragen.length > 0 && (
        <fieldset className="mt-3">
          <legend className="text-sm font-medium text-inkt">Welke school bedoelen jullie?</legend>
          <p className="text-sm text-zacht">
            Op {vragen.length === 1 ? 'dit adres staan' : 'deze adressen staan'} meerdere scholen.
          </p>
          <div className="mt-2 flex flex-col gap-3">
            {vragen.map((campus) => {
              const nogOpen = open.includes(campus)
              return (
                <label key={campus.id} className="flex flex-col gap-1 text-sm">
                  <span className="text-zacht">{campusLabel(campus)}</span>
                  <select
                    ref={campus === open[0] ? eersteOpen : undefined}
                    value={nogOpen ? '' : namen[campus.id]}
                    onChange={(e) => onKiesNaam(campus.id, e.target.value)}
                    aria-invalid={toonFout && nogOpen}
                    aria-describedby={toonFout && nogOpen ? 'schoolschrift-fout' : undefined}
                    className="keuzelijst min-h-11 w-full rounded-lg border border-veldrand bg-kaart pl-3 text-base text-inkt aria-invalid:border-2 aria-invalid:border-inkt sm:text-sm"
                  >
                    <option value="">Nog niet gekozen</option>
                    {schoolNamen(campus).map((naam) => (
                      <option key={naam} value={naam}>
                        {naam}
                      </option>
                    ))}
                  </select>
                </label>
              )
            })}
          </div>
        </fieldset>
      )}
      <p id="schoolschrift-fout" role="alert" className="text-sm font-medium text-inkt">
        {toonFout && <span className="mt-2 block">Kies eerst bij elk adres welke school je bedoelt.</span>}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {open.length === 0 ? (
          <a
            href={link()}
            onClick={(e) => {
              // Opnieuw: een reistijd kan binnengekomen zijn nadat dit venster getekend werd.
              e.currentTarget.href = link()
              onthoudVergelijking({ ids: campussen.map((c) => c.id), namen })
            }}
            // Anders stuurt de browser onze server het adres van deze pagina mee, met de
            // zoeklocatie erin. De privacyverklaring belooft dat die niet meegaat.
            referrerPolicy="origin"
            className="knop hoofdknop"
          >
            Verder in Schoolschrift
          </a>
        ) : (
          <button
            type="button"
            className="knop hoofdknop"
            onClick={() => {
              setGevraagd(true)
              eersteOpen.current?.focus()
            }}
          >
            Verder in Schoolschrift
          </button>
        )}
        <p className="min-w-0 flex-1 basis-60 text-xs text-zacht">
          Dit is enkel voor jullie zelf: je schrijft je kind hiermee niet
          in. Jullie notities staan enkel in deze browser, en die kan ze ook zelf wissen. Bewaar dus
          na elk bezoek een kopie.
        </p>
      </div>
    </section>
  )
}
