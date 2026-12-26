import { createRoot, type Root } from 'react-dom/client'
import { HelpPanel } from './HelpPanel'
import { OverPanel } from './OverPanel'

export type Paneel = 'help' | 'over'

let root: Root | null = null

const sluit = () => toonPaneel(null)
const toonOver = () => toonPaneel('over')

/**
 * De twee tekstpanelen van de zoeker op een statische pagina; zie src/paginapanelen.ts. De open
 * stand komt hier niet in de URL: het adres blijft dat van de pagina die je leest.
 */
export function toonPaneel(paneel: Paneel | null): void {
  root ??= createRoot(document.body.appendChild(document.createElement('div')))
  root.render(
    <>
      <HelpPanel open={paneel === 'help'} onClose={sluit} onOverOpen={toonOver} />
      <OverPanel open={paneel === 'over'} meta={__DATASET_META__} onClose={sluit} />
    </>,
  )
}
