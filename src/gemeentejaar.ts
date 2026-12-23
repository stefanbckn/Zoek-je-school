/**
 * De keuze "Voor welk jaar zoek je?" op een gemeentepagina (`/gemeente/<slug>/`).
 *
 * De pagina is volledig zonder dit script: alle scholen staan in de HTML. Dit verbergt enkel wat
 * niet bij het gekozen jaar past, en past de aantallen aan. De afspraken over de data-attributen
 * staan in scripts/gemeentepagina-html.ts, dat ze schrijft.
 *
 * Los van de kaart (gemeentekaart.ts), zodat de lijst blijft werken als de kaart niet laadt. De
 * kaart luistert naar het event `jaarkeuze` op het document.
 *
 * De keuze wordt nergens bewaard en komt niet in de URL.
 */
import {
  JAARKEUZES,
  adressenTekst,
  heeftJaar,
  kmTekst,
  rang,
  standTekst,
  type Jaarkeuze,
} from './lib/leerjaren'

const alle = (selector: string, in_: ParentNode = document) => [
  ...in_.querySelectorAll<HTMLElement>(selector),
]

function zet(ouder: ParentNode, selector: string, tekst: string): void {
  const doel = ouder.querySelector(selector)
  if (doel) doel.textContent = tekst
}

const zichtbareAdressen = (in_: ParentNode) => alle('[data-adres]', in_).filter((a) => !a.hidden).length

function toonScholen(keuze: Jaarkeuze): void {
  for (const li of alle('[data-jaren]')) {
    const jaren = (li.dataset.jaren ?? '').split(' ').filter(Boolean).map(Number)
    li.hidden = !heeftJaar(jaren, keuze)
  }
  for (const groep of alle('[data-groep]')) {
    const n = zichtbareAdressen(groep)
    groep.hidden = n === 0
    zet(groep, '[data-adressen]', adressenTekst(n))
    const link = document.querySelector<HTMLElement>(`[data-groeplink="${groep.id}"]`)
    if (!link) continue
    link.hidden = n === 0
    zet(link, '[data-aantal]', String(n))
  }
}

/** Geeft terug hoeveel buurgemeenten er bij deze keuze overblijven. */
function toonBuren(keuze: Jaarkeuze): number {
  const lijst = document.querySelector('[data-buren]')
  if (!lijst) return 0
  const plaats = JAARKEUZES.indexOf(keuze)
  const rijen = alle('li', lijst).map((li) => {
    const km = li.dataset.km?.split(',')[plaats] ?? ''
    // Leeg: het jaar bestaat er niet, of enkel verder dan 10 km.
    li.hidden = km === ''
    if (km !== '') {
      zet(li, '[data-afstand]', kmTekst(Number(km)))
      zet(li, '[data-adressen]', adressenTekst(Number(li.dataset.aantallen?.split(',')[plaats])))
    }
    return { li, km: km === '' ? Infinity : Number(km) }
  })
  // De afstand volgt de keuze, dus de volgorde ook.
  lijst.append(...rijen.sort((a, b) => a.km - b.km).map((r) => r.li))
  const over = rijen.filter((r) => !r.li.hidden).length
  const geen = document.querySelector<HTMLElement>('[data-geen-buren]')
  if (geen) geen.hidden = over > 0
  for (const wat of alle('[data-wat]')) wat.textContent = keuze === 0 ? 'school' : `${rang(keuze)} jaar`
  return over
}

function start(): void {
  const knoppen = alle('[data-jaarkeuze] [data-kies]')
  const stand = document.querySelector<HTMLElement>('[data-stand]')
  if (!stand) return
  const standAlles = stand.textContent

  const kies = (keuze: Jaarkeuze) => {
    for (const k of knoppen) k.setAttribute('aria-pressed', String(Number(k.dataset.kies) === keuze))
    toonScholen(keuze)
    const buren = toonBuren(keuze)
    stand.textContent =
      keuze === 0
        ? standAlles
        : standTekst(keuze, stand.dataset.naam ?? '', zichtbareAdressen(document), buren > 0)
    document.dispatchEvent(new CustomEvent<Jaarkeuze>('jaarkeuze', { detail: keuze }))
  }
  for (const knop of knoppen) {
    knop.addEventListener('click', () => {
      const keuze = JAARKEUZES.find((k) => String(k) === knop.dataset.kies)
      if (keuze !== undefined) kies(keuze)
    })
  }
}

start()
