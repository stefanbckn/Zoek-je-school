import { useThema, type Thema } from '../lib/thema'

const OPTIES: { waarde: Thema; label: string; titel: string }[] = [
  { waarde: 'licht', label: 'Licht', titel: 'Altijd lichte weergave' },
  { waarde: 'systeem', label: 'Systeem', titel: 'Volg de instelling van je toestel' },
  { waarde: 'donker', label: 'Donker', titel: 'Altijd donkere weergave' },
]

export function ThemaToggle() {
  const { thema, setThema } = useThema()

  return (
    // De vorm staat bij .keuzeknop-kop in index.css, samen met die op de statische pagina's.
    <div
      role="radiogroup"
      aria-label="Weergave"
      className="keuzeknop keuzeknop-kop"
    >
      {OPTIES.map((optie) => (
        <button
          key={optie.waarde}
          type="button"
          role="radio"
          aria-checked={thema === optie.waarde}
          title={optie.titel}
          onClick={() => setThema(optie.waarde)}
        >
          {optie.label}
        </button>
      ))}
    </div>
  )
}
