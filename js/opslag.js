/*
 * Bewaren in localStorage, en oude versies van de gegevens bijwerken.
 *
 * Belangrijkste regel: gegevens die we niet begrijpen, overschrijven we nooit uit onszelf.
 */
import { heeftOpties, INGEBOUWDE_IDS, isVeiligId, MAX_SCHOLEN, TYPES, VERSIE } from './model.js';

export const SLEUTEL = 'schoolschrift';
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

/* Heeft het geheel de juiste vorm? Geeft een lijst van fouten in gewone taal. */
export function controleerVorm(data) {
  if (!isObject(data)) return ['Dit zijn geen gegevens van Schoolschrift.'];
  const fouten = [];
  if (!Array.isArray(data.scholen) || data.scholen.length === 0) fouten.push('Er staan geen scholen in.');
  else if (data.scholen.length > MAX_SCHOLEN) fouten.push(`Er staan ${data.scholen.length} scholen in. Hoogstens ${MAX_SCHOLEN} kan.`);
  else {
    data.scholen.forEach((s, i) => {
      const wie = `School ${i + 1}`;
      if (!isObject(s)) return void fouten.push(`${wie} is geen geldige school.`);
      if (!isVeiligId(s.id)) fouten.push(`${wie} heeft geen geldig id.`);
      for (const veld of ['naam', 'gemeente', 'website', 'kleur']) {
        if (!isTekst(s[veld])) fouten.push(`${wie}: "${veld}" ontbreekt of is geen tekst.`);
      }
      if (!isObject(s.waarden)) fouten.push(`${wie}: de antwoorden ontbreken.`);
    });
    if (dubbel(data.scholen.map((s) => s?.id))) fouten.push('Twee scholen hebben hetzelfde id.');
  }
  if (!Array.isArray(data.eigenCriteria)) fouten.push('De lijst met eigen criteria ontbreekt.');
  else {
    data.eigenCriteria.forEach((c, i) => {
      const wie = `Eigen criterium ${i + 1}`;
      if (!isObject(c)) return void fouten.push(`${wie} is niet geldig.`);
      if (!isVeiligId(c.id) || INGEBOUWDE_IDS.has(c.id)) fouten.push(`${wie} heeft geen geldig id.`);
      if (!isTekst(c.label) || !c.label.trim()) fouten.push(`${wie} heeft geen naam.`);
      if (!isTekst(c.categorie)) fouten.push(`${wie} heeft geen categorie.`);
      if (!TYPES.some((t) => t.id === c.type)) fouten.push(`${wie} heeft een onbekend type.`);
      if (heeftOpties(c.type)) {
        const goed = Array.isArray(c.opties) && c.opties.length > 0
          && c.opties.every((o) => isObject(o) && isVeiligId(o.id) && isTekst(o.label) && o.label.trim());
        if (!goed || dubbel(c.opties.map((o) => o.id))) fouten.push(`${wie} heeft geen geldige keuzes.`);
      }
    });
    if (dubbel(data.eigenCriteria.map((c) => c?.id))) fouten.push('Twee eigen criteria hebben hetzelfde id.');
  }
  for (const [veld, naam] of [['verborgen', 'verborgen criteria'], ['belangrijk', 'belangrijke criteria']]) {
    if (!Array.isArray(data[veld]) || !data[veld].every(isTekst)) fouten.push(`De lijst met ${naam} ontbreekt of klopt niet.`);
  }
  return fouten;
}

/* Leest opgeslagen tekst: { status: 'ok', staat }, 'onleesbaar' (met fouten) of 'te-nieuw'. */
export function ontleed(tekst) {
  let data;
  try {
    data = JSON.parse(tekst);
  } catch {
    return { status: 'onleesbaar', fouten: ['De tekst is geen geldige JSON.'] };
  }
  if (!isObject(data) || !Number.isInteger(data.versie) || data.versie < 1) {
    return { status: 'onleesbaar', fouten: ['Er staat geen versienummer van Schoolschrift in.'] };
  }
  if (data.versie > VERSIE) return { status: 'te-nieuw' };
  try {
    data = migreer(data);
  } catch {
    return { status: 'onleesbaar', fouten: [`Versie ${data.versie} kan niet omgezet worden.`] };
  }
  const fouten = controleerVorm(data);
  return fouten.length ? { status: 'onleesbaar', fouten } : { status: 'ok', staat: data };
}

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
