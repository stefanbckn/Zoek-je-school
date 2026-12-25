/*
 * Telt dat de pagina geopend is, met een plaatje van Simple Analytics. Bewust geen script: een
 * script van een ander zou de notities van het gezin kunnen lezen, een plaatje kan dat niet.
 *
 * Er gaat enkel mee dat Schoolschrift geopend is: niets over de scholen, de antwoorden of waar iemand
 * op klikt. Wie Do Not Track aan heeft, telt Simple Analytics niet mee.
 * https://docs.simpleanalytics.com/without-javascript (nagelezen op 25/12/2026)
 */
const HOST = 'schoolschrift.zoekjeschool.be';
export const TELADRES = `https://queue.simpleanalyticscdn.com/noscript.gif?hostname=${HOST}&path=%2F`;

/* Enkel op de echte site, dus niet bij lokaal testen of op een deploy preview. */
export function tel(hostname) {
  if (hostname === HOST) new Image().src = TELADRES;
}
