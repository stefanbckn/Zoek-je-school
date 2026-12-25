/**
 * Het script van Simple Analytics, vastgezet op één versie met een controlecode (SRI).
 *
 * Een script van een ander domein mag op onze pagina alles wat onze eigen code mag, ook het adres
 * lezen dat een ouder zoekt, of de notities in Schoolschrift. Met `integrity` weigert de browser het bestand zodra er één teken
 * anders is dan wat hier staat. Wordt hun server gehackt, dan valt enkel het tellen stil.
 *
 * Bron: https://docs.simpleanalytics.com/sri (nagelezen op 25/12/2026). Een nieuwe versie komt dus
 * niet vanzelf: neem de URL en de code samen over van die pagina, en laat
 * `node scripts/meetscript-check.mjs` nakijken of ze bij elkaar horen.
 *
 * Schoolschrift heeft geen build, dus daar staan URL en code ook letterlijk in
 * schoolschrift/index.html. Een test bewaakt dat ze gelijk zijn.
 *
 * De code bewijst enkel dat het bestand niet veranderd is. Lees bij een nieuwe versie dus na wat ze
 * verstuurt (https://github.com/simpleanalytics/scripts, src/default.js). Zo gedaan op 25/12/2026:
 * wel het pad, de herkomst, schermmaat, taal, tijd en scroldiepte; niet het deel achter het #, niet
 * localStorage, en geen knopteksten zolang er nergens `data-simple-event` staat.
 */
export const MEETSCRIPT_URL = 'https://scripts.simpleanalyticscdn.com/sri/v13.js'
export const MEETSCRIPT_CODE =
  'sha512-h0+xaRtVwpzKeKtd/hCt6CFvtkgeUfFxZwuulpwlBj+5T7SOWfhtI7lfVaEWPszf8/X2O9y5CYDPeUe+FEtIhw=='
