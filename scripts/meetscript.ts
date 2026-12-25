/**
 * Het script van Simple Analytics, vastgezet op één versie met een controlecode (SRI).
 *
 * Een script van een ander domein mag op onze pagina alles wat onze eigen code mag, ook het adres
 * lezen dat een ouder zoekt. Met `integrity` weigert de browser het bestand zodra er één teken
 * anders is dan wat hier staat. Wordt hun server gehackt, dan valt enkel het tellen stil.
 *
 * Bron: https://docs.simpleanalytics.com/sri (nagelezen op 25/12/2026). Een nieuwe versie komt dus
 * niet vanzelf: neem de URL en de code samen over van die pagina, en laat
 * `node scripts/meetscript-check.mjs` nakijken of ze bij elkaar horen.
 */
export const MEETSCRIPT_URL = 'https://scripts.simpleanalyticscdn.com/sri/v13.js'
export const MEETSCRIPT_CODE =
  'sha512-h0+xaRtVwpzKeKtd/hCt6CFvtkgeUfFxZwuulpwlBj+5T7SOWfhtI7lfVaEWPszf8/X2O9y5CYDPeUe+FEtIhw=='
