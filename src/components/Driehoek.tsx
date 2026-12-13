/**
 * Het driehoekje bij iets dat open- en dichtklapt: naar rechts als het dicht is, naar beneden
 * als het open is. Gebruikt op de schoolfiche en in de vergelijker, zodat het overal hetzelfde
 * oogt.
 *
 * **Getekend en geen ▸-teken.** Plus Jakarta heeft dat teken niet, en uit de systeemletter
 * kwam het piepklein.
 *
 * De draai geeft de aanroeper mee via `className`: op de fiche is dat `group-open:rotate-90`
 * (een `<details>`), in de vergelijker `rotate-90` vanuit de state. De draai is kort en valt
 * weg bij "beperkte beweging". Het teken staat `aria-hidden`: de stand hoort een schermlezer al
 * van `<details>` of van `aria-expanded` op de knop.
 */
export function Driehoek({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 10"
      className={`size-4 shrink-0 text-inkt transition-transform duration-150 ease-out motion-reduce:transition-none ${className}`}
    >
      <path d="M3 1.5 8.5 5 3 8.5z" fill="currentColor" />
    </svg>
  )
}
