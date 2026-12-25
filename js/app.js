/* Houdt de stand bij en verbindt de weergaven, de opslag en de knoppen. */
import { download, el, metFocus, vraag } from './dom.js';
import { maakInvullen } from './invullen.js';
import * as m from './model.js';
import { maakOpslag, ontleed, SLEUTEL } from './opslag.js';
import { maakVergelijking } from './tabel.js';

const vind = (id) => document.getElementById(id);
const opslag = maakOpslag(() => window.localStorage);
const concepten = new Map(); // ongeldige invoer die nog verbeterd moet worden

let staat = m.legeStaat();
let probleem = null; // null, 'vol', 'onbeschikbaar', 'onleesbaar' of 'te-nieuw'

/* ---------- Scherm: hoe je kijkt, los van de gegevens en nooit in de export ---------- */

const SCHERMSLEUTEL = 'schoolschrift-scherm';
const beginScherm = () => ({
  weergave: 'invullen',
  schoolId: null,
  open: ['gegevens', 'studieaanbod'],
  enkelVerschillen: false,
  belangrijkBoven: false,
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
  try {
    sessionStorage.setItem(SCHERMSLEUTEL, JSON.stringify(scherm));
  } catch { /* niet erg */ }
}

/* ---------- Bewaren ---------- */

function bewaar() {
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
  onbeschikbaar: ['Je gegevens worden niet bewaard.', 'Deze browser laat niet toe dat we iets bewaren. Misschien staat privémodus aan. Sluit je de pagina, dan is alles weg.'],
  vol: ['Je laatste wijzigingen zijn niet bewaard.', 'De opslagruimte van deze browser is vol. Sluit je de pagina, dan zijn je laatste wijzigingen weg.'],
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
      geblokkeerd && [
        el('button', { type: 'button', class: 'knop', onclick: () => download('schoolschrift-oude-gegevens.txt', opslag.ruweTekst() ?? '', 'text/plain') }, 'Download de oude gegevens'),
        el('button', { type: 'button', class: 'knop', onclick: beginOpnieuw }, 'Begin opnieuw'),
      ]),
  );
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
  vergelijken: maakVergelijking(vind('vergelijken'), ctx),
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

/* ---------- Andere tabbladen ---------- */

function kijkElders() {
  // Onze eigen wijzigingen raakten niet bewaard: gooi ze niet weg voor die van een ander tabblad.
  if (probleem === 'vol') return;
  const r = opslag.gewijzigdElders();
  if (!r) return;
  if (r.status === 'onleesbaar' || r.status === 'te-nieuw') return zetProbleem(r.status);
  staat = r.status === 'ok' ? r.staat : m.legeStaat();
  zetProbleem(null);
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
