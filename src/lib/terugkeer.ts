/**
 * De vergelijking terugzetten als iemand met de terugknop uit Schoolschrift komt.
 *
 * Schoolschrift opent in hetzelfde tabblad, en de shortlist staat bewust niet in de link (zie
 * App.tsx). Zonder dit was ze weg zodra je terugkeerde om er een school bij te zoeken. Ze staat
 * in `history.state`: dat hoort bij dit ene tabblad, verdwijnt met het tabblad, en is dus geen
 * opslag zoals `localStorage`.
 */
import { MAX_VERGELIJK } from './vergelijking'

export interface Terugkeer {
  ids: string[]
  /** Per campus-id de school die de ouder koos. */
  namen: Record<string, string>
}

export function onthoudVergelijking(terugkeer: Terugkeer): void {
  window.history.replaceState({ vergelijking: terugkeer }, '')
}

/** `stand` is `history.state`, dat ook van een andere versie van de site kan komen. */
export function leesTerugkeer(stand: unknown): Terugkeer | null {
  const { ids, namen } = ((stand as { vergelijking?: Partial<Terugkeer> } | null)?.vergelijking ?? {})
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_VERGELIJK) return null
  if (!ids.every((id) => typeof id === 'string')) return null
  return { ids, namen: namen && typeof namen === 'object' ? namen : {} }
}
