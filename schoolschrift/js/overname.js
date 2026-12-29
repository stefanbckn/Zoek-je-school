/*
 * Scholen overnemen uit een link van Zoek je school. Zuiver: geen DOM, geen opslag.
 *
 * De gegevens staan achter het # in de link. Dat deel stuurt een browser nooit naar een server.
 * Iedereen kan zo'n link maken, dus we vertrouwen er niets van: klopt er iets niet, dan nemen we
 * niets over. Wat er al in het schrift staat, overschrijven we nooit.
 *
 * De vorm, versie 1 en 2 (zie ook src/lib/schoolschrift.ts bij Zoek je school):
 *   #scholen=<base64url van JSON>
 *   { v: 1, scholen: [{ naam, adres, gemeente, website, aanbod, r1, r2, r3, fin, leerlingen, telling }] }
 *   aanbod en telling zijn schooljaren ('2026-2027'), leerlingen is een getal of null.
 * Versie 2 heeft per school ook { afstand, fiets, ov }: km in vogelvlucht en twee keer minuten, elk
 * een getal of null. Wie geen adres koos, krijgt nog altijd een link van versie 1.
 */
import {
  alleCriteria, heeftJuistType, herkomstVan, isLeeg, isSchooljaar, MAX_SCHOLEN, MAX_SCHOOLVELD, nieuweSchool, normaliseer,
  vrijeKleur,
} from './model.js';

const BEGIN = '#scholen=';
const VORM = 2;
const MAX_LINK = 100_000; // tekens
const STUK = 'De link met je scholen is niet volledig of beschadigd. Ga met de terugknop naar je vergelijking en klik opnieuw op "Verder in Schoolschrift".';

export const isOvername = (hash) => hash.startsWith(BEGIN);

function ontcijfer(tekst) {
  const bytes = Uint8Array.from(atob(tekst.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

const isTekst = (x, max) => typeof x === 'string' && x.length <= max;
const isJaar = (x) => x === '' || isSchooljaar(x);
const ontdubbel = (lijst) => lijst.filter((x, i) => lijst.findIndex((y) => normaliseer(y) === normaliseer(x)) === i);

/* Eén school uit de link, of null als er iets niet klopt. */
function leesSchool(s, versie) {
  if (typeof s !== 'object' || s === null) return null;
  if (!isTekst(s.naam, MAX_SCHOOLVELD.naam) || !s.naam.trim() || !isTekst(s.adres, 200)) return null;
  if (!isTekst(s.gemeente, MAX_SCHOOLVELD.gemeente) || !isTekst(s.website, MAX_SCHOOLVELD.website)) return null;
  if (!isJaar(s.aanbod) || !isJaar(s.telling)) return null;

  const criteria = new Map(alleCriteria({ eigenCriteria: [] }).map((c) => [c.id, c]));
  const bron = {
    'richtingen-1': [s.r1, s.aanbod],
    'richtingen-2': [s.r2, s.aanbod],
    'richtingen-3': [s.r3, s.aanbod],
    finaliteit: [s.fin, s.aanbod],
    leerlingen: [s.leerlingen, s.telling],
    // Zonder schooljaar: herkomstTekst in model.js zegt dat deze berekend zijn.
    ...(versie >= 2 && { afstand: [s.afstand, ''], 'reistijd-fiets': [s.fiets, ''], 'reistijd-ov': [s.ov, ''] }),
  };
  const waarden = {};
  const velden = {};
  for (const [id, [w, jaar]] of Object.entries(bron)) {
    const criterium = criteria.get(id);
    if (!criterium) continue; // weggehaald uit criteria.js
    if (isLeeg(w)) continue;
    if (!heeftJuistType(criterium, w)) return null;
    if (criterium.opties && !w.every((x) => criterium.opties.some((o) => o.id === x))) return null;
    waarden[id] = Array.isArray(w) ? ontdubbel(w) : w;
    velden[id] = jaar;
  }
  return {
    naam: s.naam.trim(), gemeente: s.gemeente.trim(), website: s.website.trim(), waarden, herkomst: { adres: s.adres.trim(), velden },
  };
}

/* { ok: true, scholen } of { ok: false, fout } met een tekst voor de bezoeker. */
export function leesOvername(hash) {
  if (hash.length > MAX_LINK) return { ok: false, fout: STUK };
  let data;
  try {
    data = ontcijfer(hash.slice(BEGIN.length));
  } catch {
    return { ok: false, fout: STUK };
  }
  if (Number.isInteger(data?.v) && data.v > VORM) {
    return { ok: false, fout: 'Deze pagina is nog een oudere versie. Herlaad ze, ga dan met de terugknop naar je vergelijking en klik opnieuw op "Verder in Schoolschrift".' };
  }
  if (![1, VORM].includes(data?.v) || !Array.isArray(data.scholen) || !data.scholen.length || data.scholen.length > MAX_SCHOLEN) return { ok: false, fout: STUK };
  const scholen = data.scholen.map((s) => leesSchool(s, data.v));
  return scholen.includes(null) ? { ok: false, fout: STUK } : { ok: true, scholen };
}

/* ---------- In het schrift zetten ---------- */

const heeftSchoolInhoud = (s) => Boolean(s.naam.trim() || s.gemeente.trim() || s.website.trim() || Object.keys(s.waarden).length);

/* Staat deze school er al? Zelfde naam, en hetzelfde adres. Zelf ingetypt? Dan telt de gemeente. */
function zoekBestaande(scholen, nieuw) {
  return scholen.find((s) => {
    if (normaliseer(s.naam) !== normaliseer(nieuw.naam)) return false;
    const { adres } = herkomstVan(s);
    return adres ? normaliseer(adres) === normaliseer(nieuw.herkomst.adres) && normaliseer(s.gemeente) === normaliseer(nieuw.gemeente)
      : normaliseer(s.gemeente) === normaliseer(nieuw.gemeente);
  });
}

/* Per school of ze er al staat, en hoeveel andere er nog bij kunnen. */
export function bekijkOvername(staat, nieuwe) {
  return {
    scholen: nieuwe.map((school) => ({ school, bestaat: zoekBestaande(staat.scholen, school) !== undefined })),
    vrij: MAX_SCHOLEN - staat.scholen.filter(heeftSchoolInhoud).length,
  };
}

/* Vult enkel aan wat leeg is. Wat er staat, blijft, ook als het van een vorige keer komt. */
function vulAan(school, nieuw) {
  const waarden = { ...school.waarden };
  const oud = herkomstVan(school);
  const velden = { ...oud.velden };
  for (const [id, w] of Object.entries(nieuw.waarden)) {
    if (Object.hasOwn(waarden, id)) continue;
    waarden[id] = w;
    velden[id] = nieuw.herkomst.velden[id];
  }
  return {
    ...school,
    gemeente: school.gemeente.trim() ? school.gemeente : nieuw.gemeente,
    website: school.website.trim() ? school.website : nieuw.website,
    waarden,
    herkomst: { adres: oud.adres || nieuw.herkomst.adres, velden },
  };
}

/*
 * Zet de gekozen scholen in het schrift: { staat, eersteId, geweigerd }.
 * Een lege school maakt plaats. Is er geen plaats meer, dan staat de school in `geweigerd`.
 */
export function neemOver(staat, gekozen) {
  let scholen = staat.scholen;
  let eersteId = null;
  const geweigerd = [];
  for (const nieuw of gekozen) {
    const bestaande = zoekBestaande(scholen, nieuw);
    const leeg = scholen.find((s) => !heeftSchoolInhoud(s));
    let id;
    if (bestaande) {
      id = bestaande.id;
      scholen = scholen.map((s) => (s === bestaande ? vulAan(s, nieuw) : s));
    } else if (leeg) {
      id = leeg.id;
      scholen = scholen.map((s) => (s === leeg ? { ...s, ...nieuw } : s));
    } else if (scholen.length < MAX_SCHOLEN) {
      const school = { ...nieuweSchool(vrijeKleur(scholen)), ...nieuw };
      id = school.id;
      scholen = [...scholen, school];
    } else {
      geweigerd.push(nieuw);
      continue;
    }
    eersteId ??= id;
  }
  return { staat: { ...staat, scholen }, eersteId, geweigerd };
}
