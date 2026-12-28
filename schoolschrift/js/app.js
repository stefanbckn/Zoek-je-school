/* Houdt de stand bij en verbindt de weergaven, de opslag en de knoppen. */
import { download, el, meld, metFocus, vraag } from './dom.js';
import { maakInvullen } from './invullen.js';
import * as m from './model.js';
import { controleerImport, exporteer, maakOpslag, MAX_IMPORT, ontleed, SLEUTEL, TE_GROOT } from './opslag.js';
import { bekijkOvername, isOvername, leesOvername, neemOver } from './overname.js';
import { maakVergelijking } from './tabel.js';
import { maakVoorbeeld } from './voorbeeld.js';

const vind = (id) => document.getElementById(id);
const opslag = maakOpslag(() => window.localStorage);
const concepten = new Map(); // ongeldige invoer die nog verbeterd moet worden

let staat = m.legeStaat();
let eigen = null; // tijdens het voorbeeld: { staat, scherm, concepten } van de gebruiker zelf
let probleem = null; // null, 'vol', 'onbeschikbaar', 'onleesbaar' of 'te-nieuw'

/* ---------- Scherm: hoe je kijkt, los van de gegevens en nooit in de export ---------- */

const SCHERMSLEUTEL = 'schoolschrift-scherm';
const beginScherm = () => ({
  weergave: 'invullen',
  schoolId: null,
  open: ['gegevens', 'studieaanbod', 'keuze'],
  enkelVerschillen: false,
  belangrijkBoven: false,
  zonderAfgevallen: false,
  paar: [],
});

function leesScherm() {
  const scherm = beginScherm();
  try {
    const bewaard = JSON.parse(sessionStorage.getItem(SCHERMSLEUTEL)) ?? {};
    for (const [sleutel, standaard] of Object.entries(scherm)) {
      const w = bewaard[sleutel];
      const past = Array.isArray(standaard) ? Array.isArray(w) : standaard === null ? typeof w === 'string' : typeof w === typeof standaard;
      if (past) scherm[sleutel] = w;
    }
    if (scherm.weergave !== 'vergelijken') scherm.weergave = 'invullen';
  } catch { /* zonder sessionStorage begin je gewoon opnieuw */ }
  return scherm;
}

let scherm = leesScherm();

function zetScherm(deel) {
  scherm = { ...scherm, ...deel };
  if (eigen) return;
  try {
    sessionStorage.setItem(SCHERMSLEUTEL, JSON.stringify(scherm));
  } catch { /* niet erg */ }
}

/* ---------- Bewaren ---------- */

function bewaar() {
  if (eigen) return; // het voorbeeld bestaat enkel in het geheugen
  const r = opslag.bewaar(staat);
  if (r.ok) zetProbleem(null);
  else if (r.reden !== 'geblokkeerd') zetProbleem(r.reden);
  else if (probleem !== 'onleesbaar' && probleem !== 'te-nieuw') zetProbleem(ontleed(opslag.ruweTekst() ?? '').status);
}

function wijzig(fn) {
  staat = fn(staat);
  bewaar();
}

const PROBLEMEN = {
  onbeschikbaar: ['Je gegevens worden niet bewaard.', 'Deze browser laat niet toe dat we iets bewaren. Misschien staat privémodus aan. Sluit je de pagina, dan is alles weg. Bewaar dus een kopie voor je stopt.'],
  vol: ['Je laatste wijzigingen zijn niet bewaard.', 'De opslagruimte van deze browser is vol. Sluit je de pagina, dan zijn je laatste wijzigingen weg. Bewaar dus een kopie.'],
  onleesbaar: ['We kunnen je bewaarde gegevens niet lezen.', 'Er staan gegevens in deze browser, maar ze zijn beschadigd. We laten ze staan. Wat je nu invult, wordt niet bewaard tot je hieronder kiest.'],
  'te-nieuw': ['Je bewaarde gegevens komen uit een nieuwere versie.', 'Herlaad de pagina, misschien krijg je dan de nieuwste versie. We laten de gegevens staan. Wat je nu invult, wordt niet bewaard tot je hieronder kiest.'],
};

function zetProbleem(nieuw) {
  if (nieuw === probleem) return;
  probleem = nieuw;
  const plek = vind('opslagmelding');
  if (!nieuw) return void plek.replaceChildren();
  const [titel, uitleg] = PROBLEMEN[nieuw];
  const geblokkeerd = nieuw === 'onleesbaar' || nieuw === 'te-nieuw';
  plek.replaceChildren(
    el('p', {}, el('strong', {}, titel), ` ${uitleg}`),
    el('div', { class: 'knoppen' },
      el('button', { type: 'button', class: 'knop', onclick: exporteerNu }, geblokkeerd ? 'Bewaar wat je nu ziet' : 'Bewaar een kopie'),
      geblokkeerd && [
        el('button', { type: 'button', class: 'knop', onclick: () => download('schoolschrift-oude-gegevens.txt', opslag.ruweTekst() ?? '', 'text/plain') }, 'Download de oude gegevens'),
        el('button', { type: 'button', class: 'knop', onclick: beginOpnieuw }, 'Begin opnieuw'),
      ]),
  );
  zetKnoppen();
}

/* In het voorbeeld werken export, import, wissen en de knoppen bij een opslagmelding niet. */
function zetKnoppen() {
  const uit = eigen !== null;
  for (const id of ['exporteer', 'importeer', 'wis']) vind(id).disabled = uit;
  for (const knop of vind('opslagmelding').querySelectorAll('button')) knop.disabled = uit;
  vind('bewaren-uit').hidden = !uit;
}

async function beginOpnieuw() {
  const zeker = await vraag({
    titel: 'Opnieuw beginnen?',
    inhoud: ['De oude gegevens verdwijnen dan uit deze browser. Download ze eerst als je ze nog wilt bekijken. Wat je nu op het scherm hebt, wordt vanaf nu bewaard.'],
    ja: 'Begin opnieuw',
    nee: 'Oude gegevens laten staan',
  });
  if (!zeker) return;
  opslag.geefVrij();
  bewaar();
  vind('inhoud').focus();
}

/* ---------- Tekenen ---------- */

const ctx = { staat: () => staat, scherm: () => scherm, zetScherm, wijzig, teken, toonWeergave, concepten };
const weergaven = {
  invullen: maakInvullen(vind('invullen'), ctx),
  vergelijken: maakVergelijking(vind('vergelijken'), vind('afdruk'), ctx),
};

function teken() {
  metFocus(() => {
    for (const id of Object.keys(weergaven)) {
      vind(id).hidden = id !== scherm.weergave;
      if (id === scherm.weergave) vind(`toon-${id}`).setAttribute('aria-current', 'page');
      else vind(`toon-${id}`).removeAttribute('aria-current');
    }
    document.documentElement.dataset.weergave = scherm.weergave;
    weergaven[scherm.weergave].teken();
  });
}

function toonWeergave(weergave) {
  zetScherm({ weergave });
  teken();
  vind(`toon-${weergave}`).focus();
}

for (const id of Object.keys(weergaven)) vind(`toon-${id}`).addEventListener('click', () => toonWeergave(id));

/* ---------- Export, import en wissen ---------- */

function exporteerNu() {
  const nu = new Date();
  const dag = [nu.getFullYear(), nu.getMonth() + 1, nu.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  download(`schoolschrift-${dag}.json`, exporteer(staat), 'application/json');
  meld('Je kopie staat bij je downloads');
}

/* Toont hoogstens tien regels, zodat het venster leesbaar blijft. */
function opsomming(regels) {
  const rest = regels.length - 10;
  return el('ul', {}, regels.slice(0, 10).map((r) => el('li', {}, r)), rest > 0 && el('li', {}, `en nog ${rest}`));
}

const weigerImport = (fouten) => vraag({
  titel: 'Dit bestand kunnen we niet gebruiken',
  inhoud: [fouten.length === 1 ? fouten[0] : opsomming(fouten), 'Er is niets veranderd aan je gegevens.'],
  ja: 'Sluiten',
});

async function importeer(bestand) {
  if (bestand.size > MAX_IMPORT) return weigerImport([TE_GROOT]);
  let tekst;
  try {
    tekst = await bestand.text();
  } catch {
    return weigerImport(['We konden dit bestand niet openen. Probeer het opnieuw of kies een andere kopie.']);
  }
  const r = controleerImport(tekst);
  if (!r.ok) return weigerImport(r.fouten);

  const vervangt = m.heeftInhoud(staat) || probleem === 'onleesbaar' || probleem === 'te-nieuw';
  const aantalEigen = r.staat.eigenCriteria.length;
  const zeker = await vraag({
    titel: vervangt ? 'Je gegevens vervangen?' : 'Deze kopie terugzetten?',
    inhoud: [
      'Dit staat in de kopie:',
      opsomming([
        ...r.staat.scholen.map((s, i) => `${m.schoolNaam(s, i)}: ${m.telIngevuld(r.staat, s).ingevuld} ingevuld`),
        ...(aantalEigen ? [aantalEigen === 1 ? '1 eigen criterium' : `${aantalEigen} eigen criteria`] : []),
      ]),
      ...(r.weggelaten.length ? ['Dit kunnen we niet overnemen:', opsomming(r.weggelaten)] : []),
      ...(vervangt ? ['Alles wat nu in deze browser bewaard is, wordt vervangen. Je kunt dat niet ongedaan maken.'] : []),
    ],
    ja: vervangt ? 'Vervang mijn gegevens' : 'Zet de kopie terug',
    nee: 'Niets veranderen',
  });
  if (!zeker) return;
  staat = r.staat;
  concepten.clear();
  zetScherm({ schoolId: null, paar: [] });
  opslag.geefVrij();
  bewaar();
  toonWeergave(scherm.weergave);
  meld('Je kopie is teruggezet');
}

async function wisAlles() {
  const zeker = await vraag({
    titel: 'Alles wissen?',
    inhoud: ['Alle scholen, antwoorden en eigen criteria verdwijnen uit deze browser. Je kunt dat niet ongedaan maken. Bewaar eerst een kopie als je iets wilt bijhouden.'],
    ja: 'Wis alles',
    nee: 'Niets wissen',
  });
  if (!zeker) return;
  const r = opslag.wis();
  staat = m.legeStaat();
  concepten.clear();
  weergaven.invullen.maakFormulierLeeg();
  zetScherm(beginScherm());
  zetProbleem(r.ok ? null : r.reden);
  toonWeergave('invullen');
  meld('Alles is gewist');
}

vind('exporteer').addEventListener('click', exporteerNu);
vind('importeer').addEventListener('click', () => vind('bestand').click());
vind('bestand').addEventListener('change', () => {
  const [bestand] = vind('bestand').files;
  if (bestand) importeer(bestand);
  vind('bestand').value = ''; // zo kun je hetzelfde bestand nog eens kiezen
});
vind('wis').addEventListener('click', wisAlles);

/* ---------- Overnemen van Zoek je school ---------- */

/* Een lijst met vakjes. Zodra het schrift vol is, kun je er geen meer bij aanvinken. */
function keuzeVanScholen({ scholen, vrij }) {
  let over = vrij;
  const regels = scholen.map(({ school, bestaat }, i) => {
    const aan = bestaat || over > 0;
    if (aan && !bestaat) over -= 1;
    const invoer = el('input', { type: 'checkbox', id: `neem-${i}`, checked: aan, onchange: () => pasAan() });
    const node = el('li', {}, el('label', { class: 'keuze' }, invoer, el('span', {}, el('strong', {}, school.naam), el('span', { class: 'gemeente' },
      [school.herkomst.adres, school.gemeente].filter(Boolean).join(', ')),
    bestaat && el('span', { class: 'hint' }, 'Staat al in je schrift. We vullen enkel aan wat nog leeg is.'))));
    return { school, bestaat, invoer, node };
  });
  const pasAan = () => {
    const aantal = regels.filter((r) => !r.bestaat && r.invoer.checked).length;
    for (const r of regels) r.invoer.disabled = !r.bestaat && !r.invoer.checked && aantal >= vrij;
  };
  pasAan();
  return { node: el('ul', { class: 'overname' }, regels.map((r) => r.node)), gekozen: () => regels.filter((r) => r.invoer.checked).map((r) => r.school) };
}

let laatsteLink = 0;

async function verwerkLink() {
  if (!isOvername(location.hash)) return;
  const nummer = ++laatsteLink;
  const gelezen = leesOvername(location.hash);
  // Meteen uit de adresbalk: zo neem je bij herladen of delen niet per ongeluk hetzelfde mee.
  history.replaceState(null, '', location.pathname + location.search);
  if (eigen) wisselVoorbeeld(false);
  const venster = vind('venster');
  if (venster.open) {
    // Het close-event komt pas later. Zonder te wachten zou het volgende venster het opvangen als "nee".
    const dicht = new Promise((klaar) => { venster.addEventListener('close', klaar, { once: true }); });
    venster.close('');
    await dicht;
    if (nummer !== laatsteLink) return; // intussen kwam er nog een link
  }
  if (!gelezen.ok) {
    await vraag({ titel: 'We konden de scholen niet overnemen', inhoud: [gelezen.fout, 'Er is niets veranderd aan je gegevens.'], ja: 'Sluiten' });
    return;
  }
  const plan = bekijkOvername(staat, gelezen.scholen);
  const nieuw = plan.scholen.filter((s) => !s.bestaat).length;
  if (plan.vrij === 0 && nieuw === plan.scholen.length) {
    await vraag({
      titel: 'Je schrift is vol',
      inhoud: [`Er staan al ${m.MAX_SCHOLEN} scholen in. Verwijder er eerst een bij "Gegevens van de school". Ga daarna met de terugknop naar je vergelijking en klik opnieuw op "Verder in Schoolschrift".`, 'Er is niets veranderd aan je gegevens.'],
      ja: 'Sluiten',
    });
    return;
  }
  const keuze = keuzeVanScholen(plan);
  const heeft = (...ids) => gelezen.scholen.some((s) => ids.some((id) => Object.hasOwn(s.waarden, id)));
  const reis = [heeft('afstand') && 'de afstand in vogelvlucht', heeft('reistijd-fiets', 'reistijd-ov') && 'de reistijden die al berekend zijn'].filter(Boolean);
  const zeker = await vraag({
    titel: 'Deze scholen in je schrift zetten?',
    inhoud: [
      keuze.node,
      ...(nieuw > plan.vrij ? [plan.vrij === 0 ? 'Er is geen plaats meer voor een nieuwe school.' : `Er is nog plaats voor ${plan.vrij === 1 ? '1 nieuwe school' : `${plan.vrij} nieuwe scholen`}.`] : []),
      'De naam, de gemeente, de website, het studieaanbod en soms het aantal leerlingen zijn dan al ingevuld. Staan er meerdere scholen op een adres, dan is het studieaanbod dat van allemaal samen. Wat jullie zelf schreven, blijft staan.',
      ...(reis.length ? [
        `We vullen ook ${reis.join(' en ')} in. Dat staat dan ook op een afdruk en in een kopie. Wie het leest, kan ongeveer afleiden waar je woont.`,
        'Cijfers die al in je schrift staan, veranderen niet. Koos je nu een andere vertrekplek? Kies "Niet overnemen", maak die velden leeg en klik in je vergelijking opnieuw op "Verder in Schoolschrift".',
      ] : []),
      'Alles wordt enkel in deze browser bewaard. Wie dezelfde computer en browser gebruikt, kan het lezen. Onderaan de pagina kun je alles wissen.',
    ],
    ja: 'Zet in mijn schrift',
    nee: 'Niet overnemen',
  });
  const gekozen = keuze.gekozen();
  if (!zeker || !gekozen.length) return;
  // Terwijl het venster openstond, kan een ander tabblad iets veranderd hebben: reken opnieuw.
  const r = neemOver(staat, gekozen);
  wijzig(() => r.staat);
  if (r.eersteId) zetScherm({ schoolId: r.eersteId });
  toonWeergave('invullen');
  const aantal = gekozen.length - r.geweigerd.length;
  meld(aantal === 1 ? '1 school staat in je schrift' : `${aantal} scholen staan in je schrift`);
  if (r.geweigerd.length) {
    await vraag({ titel: 'Niet alles is overgenomen', inhoud: ['Er was geen plaats meer voor:', opsomming(r.geweigerd.map((s) => s.naam))], ja: 'Sluiten' });
  }
}

window.addEventListener('hashchange', verwerkLink);

/* ---------- Voorbeeld ---------- */

function wisselVoorbeeld(aan) {
  concepten.clear();
  if (aan) {
    staat = maakVoorbeeld();
    scherm = { ...beginScherm(), weergave: 'vergelijken' };
  } else {
    ({ staat, scherm } = eigen);
    for (const [sleutel, concept] of eigen.concepten) concepten.set(sleutel, concept);
    eigen = null;
  }
  vind('voorbeeldbalk').hidden = !aan;
  vind('toon-voorbeeld').hidden = aan;
  document.documentElement.toggleAttribute('data-voorbeeld', aan);
  zetKnoppen();
  teken();
  window.scrollTo(0, 0);
}

vind('toon-voorbeeld').addEventListener('click', () => {
  eigen = { staat, scherm, concepten: new Map(concepten) };
  wisselVoorbeeld(true);
  vind('toon-vergelijken').focus();
  meld('Je bekijkt nu een voorbeeld met verzonnen scholen');
});
vind('stop-voorbeeld').addEventListener('click', () => {
  wisselVoorbeeld(false);
  vind('toon-voorbeeld').focus();
  meld('Je bent terug bij je eigen scholen');
});

// Ook wie via het menu van de browser afdrukt, krijgt de vergelijking met de laatste gegevens.
window.addEventListener('beforeprint', () => weergaven.vergelijken.tekenAfdruk());

/* ---------- Andere tabbladen ---------- */

function kijkElders() {
  // Onze eigen wijzigingen raakten niet bewaard: gooi ze niet weg voor die van een ander tabblad.
  if (probleem === 'vol') return;
  const r = opslag.gewijzigdElders();
  if (!r) return;
  if (r.status === 'onleesbaar' || r.status === 'te-nieuw') return zetProbleem(r.status);
  const nieuw = r.status === 'ok' ? r.staat : m.legeStaat();
  zetProbleem(null);
  if (eigen) {
    eigen.staat = nieuw;
    return;
  }
  staat = nieuw;
  if (scherm.weergave === 'invullen') weergaven.invullen.ververs();
  else teken();
}

window.addEventListener('storage', (e) => { if (e.key === null || e.key === SLEUTEL) kijkElders(); });
// Een tabblad dat sliep, kan een storage-event gemist hebben.
window.addEventListener('pageshow', (e) => { if (e.persisted) kijkElders(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') return kijkElders();
  // Op een gsm kan de pagina hierna verdwijnen: bewaar wat half in een lijst getypt staat.
  const veld = document.activeElement;
  if (veld?.dataset?.tag !== undefined) veld.dispatchEvent(new Event('change'));
});

/* ---------- Start ---------- */

const begin = opslag.laad();
if (begin.status === 'ok') staat = begin.staat;
else if (begin.status !== 'leeg') zetProbleem(begin.status);
if (begin.schrijffout && !probleem) zetProbleem(begin.schrijffout);
vind('laadmelding').remove();
vind('weergaven').hidden = false;
vind('bewaren').hidden = false;
teken();
verwerkLink();
