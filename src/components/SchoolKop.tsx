import type { CampusMetAfstand } from '../types'
import { huisnummerLabel } from '../lib/adres'
import { NET_CHIP, NET_STYLES } from '../lib/net'

/**
 * De kop van één kolom in de vergelijker, in "Gegevens" en in "Jullie keuze" dezelfde.
 *
 * **De schoolnaam staat voorop, het adres eronder.** Een ouder denkt in "Sint-Rombouts", niet in
 * "Frederik de Merodestraat 18". De vergelijking blijft wel per adres: `naam` komt uit
 * `schoolLabel` in `lib/vergelijking.ts`, dat enkel namen toont die letterlijk in de dataset
 * staan, of de school die de ouder in het beslisblad koos.
 */
export function SchoolKop({ campus, naam }: { campus: CampusMetAfstand; naam: string }) {
  const netten = [...new Set(campus.scholen.map((s) => s.net))]
  return (
    <>
      <span className="block text-base leading-tight font-bold text-inkt">{naam}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] font-normal text-zacht">
        {netten.map((net) => (
          <span key={net} className={`${NET_CHIP} ${NET_STYLES[net]}`}>
            {net}
          </span>
        ))}
        <span>
          {`${campus.straat} ${huisnummerLabel(campus.huisnummer)}`.trim()}, {campus.gemeente}
        </span>
      </span>
      {campus.afstandKm !== null && (
        <span className="block text-[0.8125rem] font-normal text-zacht">
          {campus.afstandKm.toLocaleString('nl-BE', { maximumFractionDigits: 1 })} km in
          vogelvlucht
        </span>
      )}
    </>
  )
}
