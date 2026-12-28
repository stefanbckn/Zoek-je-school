/*
 * De gegevens en de regels errond. Zuiver: geen DOM, geen opslag. Elke functie die iets verandert,
 * geeft een nieuwe stand terug en laat de oude ongemoeid.
 */
import { CATEGORIEEN, KLEUREN } from './criteria.js';

export const VERSIE = 1;
export const MAX_SCHOLEN = 4;
export const MAX_EIGEN_CRITERIA = 50;
export const MAX_OPTIES = 20;
export const MAX_TEKST = 2000;
export const MAX_TAG = 200;
export const MAX_TAGS = 100;
export const MAX_LABEL = 100;
export const MAX_SCHOOLVELD = { naam: 200, gemeente: 200, website: 500 };
const MAX_GETAL = 1e9;

export const TYPES = [
  { id: 'tekst', label: 'Tekst' },
  { id: 'getal', label: 'Getal' },
  { id: 'bedrag', label: 'Bedrag in euro' },
  { id: 'tijd', label: 'Tijd' },
  { id: 'datum', label: 'Datum' },
  { id: 'janee', label: 'Ja of nee' },
  { id: 'keuze', label: 'Keuzelijst (één antwoord)' },
  { id: 'meerkeuze', label: 'Keuzelijst (meer antwoorden)' },
  { id: 'tags', label: 'Lijst die je zelf aanvult' },
  { id: 'score', label: 'Score van 1 tot 5' },
];

export const heeftOpties = (type) => type === 'keuze' || type === 'meerkeuze';

export const VERBODEN_IDS = new Set(['__proto__', 'constructor', 'prototype']);
export const isVeiligId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id) && !VERBODEN_IDS.has(id);

/* crypto.randomUUID bestaat niet op een gewone http-pagina, getRandomValues wel. */
export function nieuwId(voorvoegsel) {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `${voorvoegsel}-${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
}

/* Maakt teksten vergelijkbaar: hoofdletters en extra spaties tellen niet. */
export const normaliseer = (tekst) => tekst.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('nl-BE');

/* ---------- Scholen ---------- */

export function nieuweSchool(kleur) {
  return { id: nieuwId('school'), naam: '', gemeente: '', website: '', kleur, waarden: {} };
}

export function vrijeKleur(scholen) {
  const gebruikt = new Set(scholen.map((s) => s.kleur));
  return (KLEUREN.find((k) => !gebruikt.has(k.id)) ?? KLEUREN[0]).id;
}

export function legeStaat() {
  const eerste = nieuweSchool(vrijeKleur([]));
  return {
    versie: VERSIE,
    scholen: [eerste, nieuweSchool(vrijeKleur([eerste]))],
    eigenCriteria: [],
    verborgen: [],
    belangrijk: [],
  };
}

export const schoolLetter = (index) => 'ABCD'[index];
export const schoolNaam = (school, index) => school.naam.trim() || `School ${schoolLetter(index)}`;
export const schoolKleur = (school) => (KLEUREN.some((k) => k.id === school.kleur) ? school.kleur : KLEUREN[0].id);

export function voegSchoolToe(staat) {
  if (staat.scholen.length >= MAX_SCHOLEN) return staat;
  return { ...staat, scholen: [...staat.scholen, nieuweSchool(vrijeKleur(staat.scholen))] };
}

export function verwijderSchool(staat, id) {
  if (staat.scholen.length <= 1) return staat;
  return { ...staat, scholen: staat.scholen.filter((s) => s.id !== id) };
}

/* Welke school toon je nadat die op `plaats` weg is? `staat` is de stand na het verwijderen. */
export const schoolNaVerwijderen = (staat, plaats) => staat.scholen[Math.min(Math.max(0, plaats - 1), staat.scholen.length - 1)];

export function verplaatsSchool(staat, id, stap) {
  const van = staat.scholen.findIndex((s) => s.id === id);
  const naar = van + stap;
  if (van < 0 || naar < 0 || naar >= staat.scholen.length) return staat;
  const scholen = [...staat.scholen];
  [scholen[van], scholen[naar]] = [scholen[naar], scholen[van]];
  return { ...staat, scholen };
}

const metSchool = (staat, id, fn) => ({ ...staat, scholen: staat.scholen.map((s) => (s.id === id ? fn(s) : s)) });

/* Een andere naam of gemeente kan een andere school zijn. Dan klopt het overgenomen adres misschien niet meer. */
export const wijzigSchool = (staat, id, veld, waarde) => metSchool(staat, id, (s) => {
  const nieuw = { ...s, [veld]: waarde };
  const anders = ['naam', 'gemeente'].includes(veld) && normaliseer(s[veld]) !== normaliseer(waarde);
  return anders && s.herkomst ? { ...nieuw, herkomst: { ...herkomstVan(s), adres: '' } } : nieuw;
});

/* ---------- Antwoorden ---------- */

export const isLeeg = (w) => w === undefined || w === null || (typeof w === 'string' && w.trim() === '') || (Array.isArray(w) && w.length === 0);

export const isSchooljaar = (x) => typeof x === 'string' && /^20\d\d-20\d\d$/.test(x);

/*
 * Wat van Zoek je school komt: { adres, velden } met per criterium het schooljaar ('' als dat niet
 * gekend is). Altijd bruikbaar, ook als er niets of iets vreemds bewaard staat.
 */
export function herkomstVan(school) {
  const h = school.herkomst;
  const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
  if (!isObject(h)) return { adres: '', velden: {} };
  const velden = isObject(h.velden) ? Object.entries(h.velden) : [];
  return {
    adres: typeof h.adres === 'string' && h.adres.length <= MAX_SCHOOLVELD.naam ? h.adres : '',
    velden: Object.fromEntries(velden.filter(([id, jaar]) => Object.hasOwn(school.waarden, id) && (jaar === '' || isSchooljaar(jaar)))),
  };
}

/* 'Dorpstraat 1, Testdorp', of enkel de gemeente als we het adres niet kennen. */
export const schoolPlaats = (school) => [herkomstVan(school).adres, school.gemeente.trim()].filter(Boolean).join(', ');

/*
 * Wat Zoek je school berekent vanaf het gekozen vertrekpunt. Daar hoort geen schooljaar bij.
 * Het uur komt uit volgendeSchooldagOchtend in src/lib/ov.ts.
 */
const BEREKEND = new Map([
  ['afstand', 'automatisch berekend in vogelvlucht'],
  ['reistijd-fiets', 'automatisch berekend'],
  ['reistijd-ov', 'automatisch berekend om tegen 8.30 uur aan te komen'],
]);

/* 'Van Zoek je school, schooljaar 2026-2027', of null als het gezin dit zelf invulde. */
export function herkomstTekst(school, criteriumId) {
  const { velden } = herkomstVan(school);
  if (!Object.hasOwn(velden, criteriumId)) return null;
  const uitleg = BEREKEND.get(criteriumId) ?? (velden[criteriumId] && `schooljaar ${velden[criteriumId]}`);
  return `Van Zoek je school${uitleg && `, ${uitleg}`}`;
}

/* Een leeg antwoord heeft geen sleutel. 0 en false zijn wel antwoorden. */
export function zetWaarde(staat, schoolId, criteriumId, waarde) {
  return metSchool(staat, schoolId, (s) => {
    const { [criteriumId]: _oud, ...rest } = s.waarden;
    const nieuw = { ...s, waarden: isLeeg(waarde) ? rest : { ...rest, [criteriumId]: waarde } };
    if (!s.herkomst) return nieuw;
    // Wie een antwoord aanpast, maakt het zijn eigen antwoord.
    const { adres, velden } = herkomstVan(s);
    const { [criteriumId]: _weg, ...over } = velden;
    return { ...nieuw, herkomst: { adres, velden: over } };
  });
}

function isDatum(w) {
  const d = /^(20\d\d|2100)-(\d\d)-(\d\d)$/.exec(w);
  if (!d) return false;
  const datum = new Date(Date.UTC(+d[1], +d[2] - 1, +d[3]));
  return datum.getUTCMonth() === +d[2] - 1 && datum.getUTCDate() === +d[3];
}

const isGetal = (w) => typeof w === 'number' && Number.isFinite(w) && w >= 0 && w <= MAX_GETAL && Math.round(w * 100) / 100 === w;
const isTekstlijst = (w) => Array.isArray(w) && w.every((x) => typeof x === 'string');

/* Klopt het soort gegeven? Of een gekozen optie nog bestaat, staat hier los van. */
export function heeftJuistType(criterium, w) {
  switch (criterium.type) {
    case 'tekst': return typeof w === 'string' && w.length <= MAX_TEKST;
    case 'getal':
    case 'bedrag': return isGetal(w);
    case 'tijd': return typeof w === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(w);
    case 'datum': return typeof w === 'string' && isDatum(w);
    case 'janee': return typeof w === 'boolean';
    case 'keuze': return typeof w === 'string';
    case 'meerkeuze': return isTekstlijst(w);
    case 'tags': return isTekstlijst(w) && w.length <= MAX_TAGS && w.every((t) => t.trim() !== '' && t.length <= MAX_TAG);
    case 'score': return Number.isInteger(w) && w >= 1 && w <= 5;
    default: return false;
  }
}

/* Het antwoord van een school, of undefined als er geen (bruikbaar) antwoord is. */
export function antwoord(school, criterium) {
  if (!Object.hasOwn(school.waarden, criterium.id)) return undefined;
  const w = school.waarden[criterium.id];
  if (isLeeg(w) || !heeftJuistType(criterium, w)) return undefined;
  if (criterium.type === 'keuze') return criterium.opties.some((o) => o.id === w) ? w : undefined;
  if (criterium.type === 'meerkeuze') {
    const gekozen = criterium.opties.filter((o) => w.includes(o.id)).map((o) => o.id);
    return gekozen.length ? gekozen : undefined;
  }
  return w;
}

/* ---------- Invoer lezen en waarden tonen ---------- */

function leesGetal(tekst, isBedrag) {
  const voorbeeld = isBedrag ? 'Schrijf bijvoorbeeld 12,50.' : 'Schrijf bijvoorbeeld 25 of 3,5.';
  const t = (isBedrag ? tekst.replace(/^€/, '') : tekst).trim().replace(/\u00a0/g, ' ');
  if (/^-/.test(t)) return { ok: false, fout: 'Vul 0 of meer in. Een getal onder nul kan hier niet.' };
  let kaal;
  if (/^[1-9]\d{0,2}([. ]\d{3})+(,\d+)?$/.test(t)) kaal = t.replace(/[. ]/g, '').replace(',', '.');
  else if (/^\d+([.,]\d+)?$/.test(t)) kaal = t.replace(',', '.');
  else return { ok: false, fout: `Dit is geen geldig ${isBedrag ? 'bedrag' : 'getal'}. ${voorbeeld}` };
  if ((kaal.split('.')[1] ?? '').length > 2) return { ok: false, fout: `Gebruik hoogstens twee cijfers na de komma. ${voorbeeld}` };
  const waarde = Number(kaal);
  if (!isGetal(waarde)) return { ok: false, fout: 'Dit getal is te groot.' };
  return { ok: true, waarde };
}

/* Zet getypte tekst om naar een waarde: { ok, waarde } of { ok: false, fout }. */
export function leesInvoer(criterium, ruw) {
  if (ruw.trim() === '') return { ok: true, waarde: undefined };
  if (criterium.type === 'getal' || criterium.type === 'bedrag') return leesGetal(ruw.trim(), criterium.type === 'bedrag');
  if (heeftJuistType(criterium, ruw)) return { ok: true, waarde: ruw };
  const fout = {
    tijd: 'Dit is geen geldige tijd. Schrijf bijvoorbeeld 08:25.',
    datum: 'Dit is geen geldige datum. Kijk de dag, de maand en het jaar na.',
    tekst: `Deze tekst is te lang (${ruw.length} tekens). Er passen hoogstens ${MAX_TEKST} tekens in.`,
  }[criterium.type];
  return { ok: false, fout: fout ?? 'Dit antwoord past hier niet.' };
}

/* De tekst voor in het invulvak. */
export function naarInvoer(criterium, w) {
  if (w === undefined) return '';
  if (criterium.type === 'bedrag' && !Number.isInteger(w)) return w.toFixed(2).replace('.', ',');
  if (typeof w === 'number') return String(w).replace('.', ',');
  return w;
}

const getalOpmaak = new Intl.NumberFormat('nl-BE', { maximumFractionDigits: 2 });
const datumOpmaak = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function toonBedrag(w) {
  const cijfers = Number.isInteger(w) ? 0 : 2;
  return `€\u00a0${new Intl.NumberFormat('nl-BE', { minimumFractionDigits: cijfers, maximumFractionDigits: cijfers }).format(w)}`;
}

export function toonWaarde(criterium, w) {
  switch (criterium.type) {
    case 'getal': return getalOpmaak.format(w) + (criterium.eenheid ? `\u00a0${criterium.eenheid}` : '');
    case 'bedrag': return toonBedrag(w);
    case 'datum': return datumOpmaak.format(new Date(`${w}T00:00:00Z`));
    case 'janee': return w ? 'Ja' : 'Nee';
    case 'score': return `${w} op 5`;
    case 'keuze': return criterium.opties.find((o) => o.id === w).label;
    case 'meerkeuze': return criterium.opties.filter((o) => w.includes(o.id)).map((o) => o.label).join(', ');
    case 'tags': return w.join(', ');
    default: return w;
  }
}

export function voegTagToe(tags, ruw) {
  const tag = ruw.trim().replace(/\s+/g, ' ');
  if (tag.length > MAX_TAG) return { ok: false, fout: `Dit is te lang. Er passen hoogstens ${MAX_TAG} tekens in.` };
  if (tags.length >= MAX_TAGS) return { ok: false, fout: `Je kunt hier hoogstens ${MAX_TAGS} dingen toevoegen.` };
  if (tags.some((t) => normaliseer(t) === normaliseer(tag))) return { ok: false, fout: `"${tag}" staat er al bij.` };
  return { ok: true, tags: [...tags, tag] };
}

/* Geeft een veilig http(s)-adres, of null als het gewone tekst moet blijven. */
export function veiligeLink(website) {
  const t = (website ?? '').trim();
  let adres;
  if (/^https?:\/\/[^\s]+$/i.test(t)) adres = t;
  else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#]\S*)?$/i.test(t)) adres = `https://${t}`;
  else return null;
  try {
    const url = new URL(adres);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

/* ---------- Criteria ---------- */

/* 'totaal' is de berekende rij in de vergelijking: dat id mag een eigen criterium niet hebben. */
export const INGEBOUWDE_IDS = new Set(['totaal', ...CATEGORIEEN.flatMap((c) => c.criteria.map((k) => k.id))]);

/* Alle categorieën met de ingebouwde en eigen criteria, ook de verborgen. */
export function alleCategorieen(staat) {
  const lijst = CATEGORIEEN.map((c) => ({
    id: c.id,
    naam: c.naam,
    hulp: c.hulp,
    criteria: [...c.criteria, ...staat.eigenCriteria.filter((e) => e.categorie === c.id)],
  }));
  const wezen = staat.eigenCriteria.filter((e) => !CATEGORIEEN.some((c) => c.id === e.categorie));
  if (wezen.length) lijst.push({ id: 'andere-criteria', naam: 'Andere', criteria: wezen });
  return lijst;
}

export const alleCriteria = (staat) => alleCategorieen(staat).flatMap((c) => c.criteria);

/* Enkel wat getoond wordt. Lege categorieën vallen weg. */
export function zichtbareCategorieen(staat) {
  return alleCategorieen(staat)
    .map((c) => ({ ...c, criteria: c.criteria.filter((k) => !staat.verborgen.includes(k.id)) }))
    .filter((c) => c.criteria.length);
}

export function telIngevuld(staat, school, categorieId) {
  const criteria = zichtbareCategorieen(staat)
    .filter((c) => categorieId === undefined || c.id === categorieId)
    .flatMap((c) => c.criteria);
  return { ingevuld: criteria.filter((k) => antwoord(school, k) !== undefined).length, totaal: criteria.length };
}

/* ---------- Doorselecteren ---------- */

/* Overgenomen scholen waar het gezin nog niets bij schreef: dan leggen we uit wat de volgende stap is. */
export const isNetOvergenomen = (staat) => staat.scholen.some((s) => s.herkomst)
  && staat.scholen.every((s) => Object.keys(s.waarden).every((id) => Object.hasOwn(herkomstVan(s).velden, id)));

/* Wat kind en ouders over een school kozen, zonder wat verborgen is: [{ wie, id, label }]. */
export function keuzes(staat, school) {
  const criteria = new Map(zichtbareCategorieen(staat).flatMap((c) => c.criteria).map((c) => [c.id, c]));
  return [['Kind', 'keuze-kind'], ['Ouders', 'keuze-ouders']].filter(([, id]) => criteria.has(id)).map(([wie, id]) => {
    const w = antwoord(school, criteria.get(id));
    return { wie, id: w ?? null, label: w === undefined ? 'nog niet gekozen' : toonWaarde(criteria.get(id), w).toLowerCase() };
  });
}

/* Pas als iedereen "valt af" koos. Zijn ze het niet eens, dan blijft de school gewoon staan. */
export function valtAf(staat, school) {
  const lijst = keuzes(staat, school);
  return lijst.length > 0 && lijst.every((k) => k.id === 'valt-af');
}

/* Staat er iets in dat verloren kan gaan? */
export const heeftInhoud = (staat) => [staat.eigenCriteria, staat.verborgen, staat.belangrijk].some((lijst) => lijst.length > 0)
  || staat.scholen.some((s) => s.naam.trim() || s.gemeente.trim() || s.website.trim() || Object.keys(s.waarden).length);

/* Zet een criterium in of uit de lijst 'verborgen' of 'belangrijk'. */
export function wissel(staat, lijst, id) {
  const nu = staat[lijst];
  return { ...staat, [lijst]: nu.includes(id) ? nu.filter((x) => x !== id) : [...nu, id] };
}

/* invoer: { label, categorie, type, opties: [tekst], teltMee }. Bij een fout staat in `veld` waar. */
export function voegCriteriumToe(staat, invoer) {
  const fout = (veld, tekst) => ({ ok: false, veld, fout: tekst });
  const label = invoer.label.trim().replace(/\s+/g, ' ');
  if (!label) return fout('label', 'Geef je criterium een naam.');
  if (label.length > MAX_LABEL) return fout('label', `De naam is te lang. Er passen hoogstens ${MAX_LABEL} tekens in.`);
  if (staat.eigenCriteria.length >= MAX_EIGEN_CRITERIA) return fout('label', `Je kunt hoogstens ${MAX_EIGEN_CRITERIA} eigen criteria toevoegen.`);
  const criterium = { id: nieuwId('eigen'), categorie: invoer.categorie, label, type: invoer.type };
  if (heeftOpties(invoer.type)) {
    let labels = [];
    for (const optie of invoer.opties ?? []) {
      if (!optie.trim()) continue;
      const r = voegTagToe(labels, optie);
      if (r.ok) labels = r.tags;
      else if (optie.trim().length > MAX_TAG) return fout('opties', r.fout);
    }
    if (labels.length < 2) return fout('opties', 'Geef minstens twee verschillende keuzes, elk op een eigen regel.');
    if (labels.length > MAX_OPTIES) return fout('opties', `Geef hoogstens ${MAX_OPTIES} keuzes.`);
    criterium.opties = labels.map((l, i) => ({ id: `o${i + 1}`, label: l }));
  }
  if (invoer.type === 'bedrag' && invoer.teltMee) criterium.teltMee = true;
  return { ok: true, criterium, staat: { ...staat, eigenCriteria: [...staat.eigenCriteria, criterium] } };
}

export function verwijderCriterium(staat, id) {
  let nieuw = staat;
  for (const s of staat.scholen) nieuw = zetWaarde(nieuw, s.id, id, undefined);
  return {
    ...nieuw,
    eigenCriteria: staat.eigenCriteria.filter((c) => c.id !== id),
    verborgen: staat.verborgen.filter((x) => x !== id),
    belangrijk: staat.belangrijk.filter((x) => x !== id),
  };
}
