/*
 * Bewaren in localStorage, en oude versies van de gegevens bijwerken.
 *
 * Belangrijkste regel: gegevens die we niet begrijpen, overschrijven we nooit uit onszelf.
 */
import { KLEUREN } from './criteria.js';
import {
  alleCriteria, heeftJuistType, heeftOpties, INGEBOUWDE_IDS, isLeeg, isVeiligId, MAX_EIGEN_CRITERIA, MAX_LABEL,
  MAX_OPTIES, MAX_SCHOLEN, MAX_SCHOOLVELD, MAX_TAG, TYPES, herkomstVan, schoolNaam, VERBODEN_IDS, VERSIE, vrijeKleur,
} from './model.js';

export const SLEUTEL = 'schoolschrift';
export const MAX_IMPORT = 5_000_000; // tekens
const PROEFSLEUTEL = 'schoolschrift-proef';

/*
 * Per versienummer: hoe maak je er de volgende versie van?
 * Verhoog je VERSIE in model.js naar 2, voeg hier dan toe:  1: (data) => ({ ...data, ... })
 */
const MIGRATIES = {};

export function migreer(data, doel = VERSIE, migraties = MIGRATIES) {
  let nu = data;
  for (let v = data.versie; v < doel; v++) {
    if (!Object.hasOwn(migraties, v)) throw new Error(`Geen migratie vanaf versie ${v}`);
    nu = { ...migraties[v](nu), versie: v + 1 };
  }
  return nu;
}

const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
const isTekst = (x) => typeof x === 'string';
const dubbel = (ids) => new Set(ids).size !== ids.length;

const BESCHADIGD = 'Dit bestand is beschadigd of komt niet van Schoolschrift. Kies een andere kopie.';
export const TE_GROOT = 'Dit bestand is te groot om een kopie van Schoolschrift te zijn. Kies een andere kopie.';

const isSchool = (s) => isObject(s) && isVeiligId(s.id) && isObject(s.waarden)
  && ['naam', 'gemeente', 'website', 'kleur'].every((veld) => isTekst(s[veld]));

const isOptie = (o) => isObject(o) && isVeiligId(o.id) && isTekst(o.label) && o.label.trim() !== '';

function isEigenCriterium(c) {
  if (!isObject(c) || !isVeiligId(c.id) || INGEBOUWDE_IDS.has(c.id)) return false;
  if (!isTekst(c.label) || !c.label.trim() || !isTekst(c.categorie) || !TYPES.some((t) => t.id === c.type)) return false;
  if (c.teltMee !== undefined && typeof c.teltMee !== 'boolean') return false;
  if (!heeftOpties(c.type)) return true;
  return Array.isArray(c.opties) && c.opties.length > 0 && c.opties.every(isOptie) && !dubbel(c.opties.map((o) => o.id));
}

/* Heeft het geheel de juiste vorm? Geeft null, of een fout die de bezoeker mag lezen. */
function vormfout(data) {
  const { scholen, eigenCriteria, verborgen, belangrijk } = data;
  if (Array.isArray(scholen) && scholen.length > MAX_SCHOLEN) {
    return `Er staan ${scholen.length} scholen in dit bestand. Schoolschrift kan er hoogstens ${MAX_SCHOLEN} aan.`;
  }
  const goed = Array.isArray(scholen) && scholen.length > 0 && scholen.every(isSchool) && !dubbel(scholen.map((s) => s.id))
    && Array.isArray(eigenCriteria) && eigenCriteria.every(isEigenCriterium) && !dubbel(eigenCriteria.map((c) => c.id))
    && [verborgen, belangrijk].every((lijst) => Array.isArray(lijst) && lijst.every(isTekst));
  return goed ? null : BESCHADIGD;
}

/* Leest opgeslagen tekst: { status: 'ok', staat }, 'onleesbaar' (met een fout) of 'te-nieuw'. */
export function ontleed(tekst) {
  let data;
  try {
    data = JSON.parse(tekst);
  } catch {
    return { status: 'onleesbaar', fout: BESCHADIGD };
  }
  if (!isObject(data) || !Number.isInteger(data.versie) || data.versie < 1) {
    return { status: 'onleesbaar', fout: BESCHADIGD };
  }
  if (data.versie > VERSIE) return { status: 'te-nieuw' };
  try {
    data = migreer(data);
  } catch {
    return { status: 'onleesbaar', fout: BESCHADIGD };
  }
  const fout = vormfout(data);
  return fout ? { status: 'onleesbaar', fout } : { status: 'ok', staat: data };
}

/* ---------- Export en import ---------- */

export const exporteer = (staat) => JSON.stringify(staat, null, 2);

/* Zoekt in het hele bestand, ook diep vanbinnen, zonder recursie. */
function heeftVerbodenNaam(data) {
  const teDoen = [data];
  while (teDoen.length) {
    const x = teDoen.pop();
    if (typeof x !== 'object' || x === null) continue;
    for (const sleutel of Object.keys(x)) {
      if (VERBODEN_IDS.has(sleutel)) return true;
      teDoen.push(x[sleutel]);
    }
  }
  return false;
}

/*
 * Controleert een importbestand volledig, zonder iets te veranderen.
 * Klopt de structuur niet, dan is het hele bestand ongeldig: { ok: false, fouten }.
 * Een antwoord dat niet past en wat we niet kennen, laten we weg en melden we:
 * { ok: true, staat, weggelaten }. De teksten zijn voor de bezoeker, dus zonder technische namen.
 */
export function controleerImport(ruw) {
  const nee = (...fouten) => ({ ok: false, fouten });
  if (ruw.length > MAX_IMPORT) return nee(TE_GROOT);
  const tekst = ruw.replace(/^\uFEFF/, '');
  const gelezen = ontleed(tekst);
  if (gelezen.status === 'te-nieuw') return nee('Deze kopie komt uit een nieuwere versie van Schoolschrift. Herlaad de pagina en probeer het opnieuw.');
  if (gelezen.status !== 'ok') return nee(gelezen.fout);
  if (heeftVerbodenNaam(JSON.parse(tekst))) return nee(BESCHADIGD);

  const bron = gelezen.staat;
  const fouten = [];
  const weggelaten = [];
  let onbekend = false; // velden of ids waar we geen leesbare naam voor hebben
  const zoekOnbekend = (object, bekend) => {
    if (Object.keys(object).some((k) => !bekend.includes(k))) onbekend = true;
  };

  zoekOnbekend(bron, ['versie', 'scholen', 'eigenCriteria', 'verborgen', 'belangrijk']);

  if (bron.eigenCriteria.length > MAX_EIGEN_CRITERIA) fouten.push(`Er staan ${bron.eigenCriteria.length} eigen criteria in dit bestand. Schoolschrift kan er hoogstens ${MAX_EIGEN_CRITERIA} aan.`);
  const eigenCriteria = bron.eigenCriteria.map((c) => {
    const kort = c.label.slice(0, 60);
    if (c.label.length > MAX_LABEL) fouten.push(`De naam van het eigen criterium "${kort}" is te lang.`);
    const bekend = ['id', 'categorie', 'label', 'type'];
    const nieuw = { id: c.id, categorie: c.categorie, label: c.label, type: c.type };
    if (heeftOpties(c.type)) {
      bekend.push('opties');
      if (c.opties.length > MAX_OPTIES || c.opties.some((o) => o.label.length > MAX_TAG)) fouten.push(`De keuzes bij "${kort}" zijn te lang, of het zijn er te veel.`);
      nieuw.opties = c.opties.map((o) => {
        zoekOnbekend(o, ['id', 'label']);
        return { id: o.id, label: o.label };
      });
    }
    if (c.type === 'bedrag') {
      bekend.push('teltMee');
      if (c.teltMee === true) nieuw.teltMee = true;
    }
    zoekOnbekend(c, bekend);
    return nieuw;
  });

  const criteria = new Map(alleCriteria({ eigenCriteria }).map((c) => [c.id, c]));
  const scholen = [];
  bron.scholen.forEach((s, i) => {
    const wie = schoolNaam(s, i).slice(0, 60);
    zoekOnbekend(s, ['id', 'naam', 'gemeente', 'website', 'kleur', 'waarden', 'herkomst']);
    for (const [veld, max] of Object.entries(MAX_SCHOOLVELD)) {
      if (s[veld].length > max) fouten.push(`${wie}: de ${veld} is te lang.`);
    }
    let { kleur } = s;
    if (!KLEUREN.some((k) => k.id === kleur)) {
      kleur = vrijeKleur([...scholen, ...bron.scholen.slice(i + 1)]);
      weggelaten.push(`${wie}: de kleur kennen we niet. De school krijgt een andere kleur.`);
    }
    const waarden = {};
    for (const [id, w] of Object.entries(s.waarden)) {
      const c = criteria.get(id);
      if (!c) onbekend = true;
      else if (!heeftJuistType(c, w)) weggelaten.push(`${wie}: het antwoord bij "${c.label}" klopt niet.`);
      else if (heeftOpties(c.type)) {
        const gekozen = [w].flat();
        const bekend = c.opties.map((o) => o.id).filter((o) => gekozen.includes(o));
        if (gekozen.some((o) => !bekend.includes(o))) weggelaten.push(`${wie}: een keuze bij "${c.label}" kennen we niet.`);
        if (bekend.length) waarden[id] = c.type === 'keuze' ? bekend[0] : bekend;
      } else if (!isLeeg(w)) waarden[id] = w;
    }
    const school = { id: s.id, naam: s.naam, gemeente: s.gemeente, website: s.website, kleur, waarden };
    if (s.herkomst !== undefined) school.herkomst = herkomstVan({ waarden, herkomst: s.herkomst });
    scholen.push(school);
  });

  const kiesIds = (lijst) => [...new Set(lijst)].filter((id) => {
    if (!criteria.has(id)) onbekend = true;
    return criteria.has(id);
  });
  const verborgen = kiesIds(bron.verborgen);
  const belangrijk = kiesIds(bron.belangrijk);
  if (onbekend) weggelaten.push('Een deel van het bestand kennen we niet. Dat nemen we niet over.');

  if (fouten.length) return nee(...fouten);
  return { ok: true, weggelaten, staat: { versie: VERSIE, scholen, eigenCriteria, verborgen, belangrijk } };
}

/* ---------- localStorage ---------- */

const schrijffout = (e) => (e?.name === 'QuotaExceededError' || e?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ? 'vol' : 'onbeschikbaar');

/* haalStorage is een functie, omdat window.localStorage zelf al een fout kan geven. */
export function maakOpslag(haalStorage) {
  let laatst = null; // de tekst die wij het laatst lazen of schreven
  let geblokkeerd = false;

  function verwerk(tekst) {
    laatst = tekst;
    if (tekst === null) {
      geblokkeerd = false;
      return { status: 'leeg' };
    }
    const r = ontleed(tekst);
    geblokkeerd = r.status !== 'ok';
    return geblokkeerd ? { ...r, tekst } : r;
  }

  return {
    laad() {
      let storage;
      let resultaat;
      try {
        storage = haalStorage();
        resultaat = verwerk(storage.getItem(SLEUTEL));
      } catch {
        return { status: 'onbeschikbaar' };
      }
      try {
        storage.setItem(PROEFSLEUTEL, '1');
        storage.removeItem(PROEFSLEUTEL);
      } catch (e) {
        resultaat.schrijffout = schrijffout(e);
      }
      return resultaat;
    },

    bewaar(staat) {
      if (geblokkeerd) return { ok: false, reden: 'geblokkeerd' };
      try {
        const storage = haalStorage();
        const nu = storage.getItem(SLEUTEL);
        if (nu !== null && nu !== laatst && ontleed(nu).status !== 'ok') {
          geblokkeerd = true;
          return { ok: false, reden: 'geblokkeerd' };
        }
        const tekst = JSON.stringify(staat);
        storage.setItem(SLEUTEL, tekst);
        laatst = tekst;
        return { ok: true };
      } catch (e) {
        return { ok: false, reden: schrijffout(e) };
      }
    },

    /* Heeft een ander tabblad iets veranderd? Dan de nieuwe stand, anders null. */
    gewijzigdElders() {
      try {
        const nu = haalStorage().getItem(SLEUTEL);
        return nu === laatst ? null : verwerk(nu);
      } catch {
        return null;
      }
    },

    /* De ruwe tekst, om te downloaden als we ze niet kunnen lezen. */
    ruweTekst() {
      try {
        return haalStorage().getItem(SLEUTEL);
      } catch {
        return laatst;
      }
    },

    /* De gebruiker besliste dat de onleesbare gegevens weg mogen. */
    geefVrij() {
      try {
        laatst = haalStorage().getItem(SLEUTEL);
      } catch { /* dan meldt de volgende bewaring het */ }
      geblokkeerd = false;
    },

    wis() {
      try {
        haalStorage().removeItem(SLEUTEL);
        laatst = null;
        geblokkeerd = false;
        return { ok: true };
      } catch (e) {
        return { ok: false, reden: schrijffout(e) };
      }
    },
  };
}
