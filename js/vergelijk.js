/*
 * Rekent uit wat er in de vergelijking staat. Zuiver: geen DOM.
 * Hier komt bewust geen totaalscore, gemiddelde of winnaar in: het gezin beslist.
 */
import { TOTAAL_IN_CATEGORIE } from './criteria.js';
import { antwoord, normaliseer, toonBedrag, toonWaarde, zichtbareCategorieen } from './model.js';

/* Twee antwoorden met dezelfde sleutel gelden als hetzelfde antwoord. */
function sleutel(criterium, w) {
  if (criterium.type === 'tekst') return normaliseer(w);
  if (Array.isArray(w)) return JSON.stringify([...new Set(w.map(normaliseer))].sort());
  return String(w);
}

/* Alles gelijk en overal ingevuld? Dan geen verschil. Ontbreekt er iets, dan weten we het niet. */
function verschillen(sleutels) {
  return sleutels.length < 2 || sleutels.some((s) => s === null || s !== sleutels[0]);
}

export function heeftVerschil(criterium, scholen) {
  return verschillen(scholen.map((s) => {
    const w = antwoord(s, criterium);
    return w === undefined ? null : sleutel(criterium, w);
  }));
}

/* De onderdelen van een lijst, met label 'alle', 'enkel' of null als we dat (nog) niet weten. */
export function lijstItems(criterium, scholen, index) {
  const lijsten = scholen.map((s) => antwoord(s, criterium));
  const tekst = (x) => (criterium.opties ? criterium.opties.find((o) => o.id === x).label : x);
  const volledig = lijsten.length > 1 && lijsten.every((l) => l !== undefined);
  return lijsten[index].map((x) => {
    const aantal = lijsten.filter((l) => l?.some((y) => normaliseer(y) === normaliseer(x))).length;
    const label = !volledig ? null : aantal === lijsten.length ? 'alle' : aantal === 1 ? 'enkel' : null;
    return { tekst: tekst(x), label };
  });
}

const zichtbareBedragen = (staat) => zichtbareCategorieen(staat).flatMap((c) => c.criteria).filter((c) => c.type === 'bedrag');

/* De labels van bedragen die bewust niet in het totaal zitten. */
export const nietMeegeteld = (staat) => zichtbareBedragen(staat).filter((c) => !c.teltMee).map((c) => c.label);

/* { status: 'leeg' | 'onvolledig' | 'volledig', totaal, ontbreekt }, of null als niets meetelt. */
export function totaleKost(staat, school) {
  const criteria = zichtbareBedragen(staat).filter((c) => c.teltMee);
  if (!criteria.length) return null;
  const ontbreekt = criteria.filter((c) => antwoord(school, c) === undefined).map((c) => c.label);
  // Tel in centen, anders geeft 0,1 + 0,2 geen 0,3.
  const centen = criteria.reduce((som, c) => som + Math.round((antwoord(school, c) ?? 0) * 100), 0);
  const status = ontbreekt.length === 0 ? 'volledig' : ontbreekt.length === criteria.length ? 'leeg' : 'onvolledig';
  return { status, totaal: centen / 100, ontbreekt };
}

function maakRij(staat, scholen, criterium) {
  const cellen = scholen.map((s, i) => {
    const w = antwoord(s, criterium);
    if (w === undefined) return { leeg: true };
    return Array.isArray(w) ? { items: lijstItems(criterium, scholen, i) } : { tekst: toonWaarde(criterium, w) };
  });
  return {
    id: criterium.id,
    label: criterium.label,
    ruim: Boolean(criterium.lang) || criterium.type === 'tags', // meer schrijfruimte op het invulblad
    belangrijk: staat.belangrijk.includes(criterium.id),
    verschil: heeftVerschil(criterium, scholen),
    cellen,
  };
}

function maakTotaalrij(staat, scholen) {
  const totalen = scholen.map((s) => totaleKost(staat, s));
  if (totalen.includes(null)) return null;
  return {
    id: 'totaal',
    label: 'Totale kost per jaar',
    totaal: true,
    verschil: verschillen(totalen.map((t) => (t.status === 'volledig' ? String(t.totaal) : null))),
    cellen: totalen.map((t) => (t.status === 'leeg' ? { leeg: true } : {
      tekst: `${t.status === 'onvolledig' ? 'minstens ' : ''}${toonBedrag(t.totaal)}`,
      ontbreekt: t.ontbreekt,
    })),
  };
}

/*
 * Alle rijen, per groep, voor de scholen die je toont.
 * Geeft { groepen: [{ id, naam, rijen }], weggelaten } met het aantal rijen zonder verschil.
 */
export function maakGroepen(staat, scholen, { enkelVerschillen = false, belangrijkBoven = false } = {}) {
  let groepen = zichtbareCategorieen(staat).map((c) => ({
    id: c.id,
    naam: c.naam,
    rijen: c.criteria.map((k) => maakRij(staat, scholen, k)),
  }));
  const totaal = maakTotaalrij(staat, scholen);
  if (totaal) {
    const thuis = groepen.find((g) => g.id === TOTAAL_IN_CATEGORIE);
    if (thuis) thuis.rijen.push(totaal);
    else groepen.push({ id: 'groep-totaal', naam: 'Totaal', rijen: [totaal] });
  }
  if (belangrijkBoven) {
    const boven = groepen.flatMap((g) => g.rijen.filter((r) => r.belangrijk));
    groepen = [
      { id: 'groep-belangrijk', naam: 'Belangrijk voor ons', rijen: boven },
      ...groepen.map((g) => ({ ...g, rijen: g.rijen.filter((r) => !r.belangrijk) })),
    ];
  }
  const aantal = () => groepen.reduce((som, g) => som + g.rijen.length, 0);
  const voor = aantal();
  if (enkelVerschillen) groepen = groepen.map((g) => ({ ...g, rijen: g.rijen.filter((r) => r.verschil) }));
  const weggelaten = voor - aantal();
  return { groepen: groepen.filter((g) => g.rijen.length), weggelaten };
}

/* Welke twee scholen staan er op een smal scherm? Nooit twee keer dezelfde. */
export function kiesPaar(scholen, paar) {
  const ids = scholen.map((s) => s.id);
  return [...new Set([...paar.filter((id) => ids.includes(id)), ...ids])].slice(0, 2);
}

/* Kies je links de school die rechts al staat, dan wisselen ze van plaats. */
export function wijzigPaar(paar, plaats, id) {
  const nieuw = [...paar];
  if (nieuw[1 - plaats] === id) nieuw[1 - plaats] = paar[plaats];
  nieuw[plaats] = id;
  return nieuw;
}
