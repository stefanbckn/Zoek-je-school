/**
 * Opent "Hoe werkt deze site?" en "Over deze site" boven een statische pagina, zodat je na het
 * sluiten nog staat waar je was.
 *
 * De knoppen zijn links naar de zoeker (`data-paneel` in scripts/paginakop.ts). React en de panelen
 * komen pas binnen bij de eerste klik: wie gewoon leest, laadt ze niet. Lukt dat laden niet, dan
 * volgen we alsnog de link.
 */
import type { Paneel } from './components/TekstPanelen'

function open(e: MouseEvent, link: HTMLAnchorElement): void {
  // Met een toets erbij vraagt de bezoeker een nieuw tabblad of venster.
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()

  // useDialoogFocus geeft de focus terug aan wat ze bij het openen heeft. Safari zet ze bij een klik
  // niet op een link, en een link in het dichtgeklapte menu kan ze niet krijgen: dan de menuknop.
  const menu = link.closest('details')
  if (menu) menu.open = false
  const terug = menu?.querySelector('summary') ?? link
  terug.focus({ preventScroll: true })

  // De link van de knop zonder `help=1` of `over=1` is de startpagina, met de eventuele ref.
  const paneel = link.dataset.paneel as Paneel
  const start = new URL(link.href)
  start.searchParams.delete(paneel)

  import('./components/TekstPanelen').then(
    ({ toonPaneel }) => toonPaneel(paneel, start.pathname + start.search),
    () => window.location.assign(link.href),
  )
}

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-paneel]')) {
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', (e) => open(e, link))
}
