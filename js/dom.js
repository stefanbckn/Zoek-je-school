/*
 * Kleine hulpjes om de pagina op te bouwen. Tekst komt er altijd als tekst in, nooit als HTML:
 * zo kan invoer of een geïmporteerd bestand nooit code uitvoeren.
 */

/* el('p', { class: 'hint', onclick: fn }, 'tekst', anderElement) */
export function el(naam, eigenschappen = {}, ...kinderen) {
  const node = document.createElement(naam);
  for (const [sleutel, waarde] of Object.entries(eigenschappen)) {
    if (waarde === undefined || waarde === null || waarde === false) continue;
    if (typeof waarde === 'function') node.addEventListener(sleutel.slice(2), waarde);
    else node.setAttribute(sleutel, waarde === true ? '' : String(waarde));
  }
  node.append(...kinderen.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return node;
}

let bezig = false;
/* Zijn we de pagina aan het hertekenen? Dan zijn blur-events geen echte handeling. */
export const isHertekenen = () => bezig;

/* Voert teken() uit en zet daarna de focus, de cursor en half getypte tekst terug. */
export function metFocus(teken) {
  const oud = document.activeElement;
  const id = oud?.id;
  const typt = oud?.matches?.('textarea, input[type="text"]') ?? false;
  const bewaard = typt && { waarde: oud.value, van: oud.selectionStart, tot: oud.selectionEnd };
  bezig = true;
  try {
    teken();
    if (!id || document.activeElement === oud) return;
    const nieuw = document.getElementById(id);
    if (!nieuw) return;
    if (bewaard && nieuw.value !== bewaard.waarde) nieuw.value = bewaard.waarde;
    nieuw.focus();
    if (bewaard) nieuw.setSelectionRange(bewaard.van, bewaard.tot);
  } finally {
    bezig = false;
  }
}

let muisIngedrukt = false;
window.addEventListener('pointerdown', () => { muisIngedrukt = true; }, true);
for (const soort of ['pointerup', 'pointercancel']) window.addEventListener(soort, () => { muisIngedrukt = false; }, true);

// Bij een rechtermuisklik kan pointerup uitblijven. Wie daarna typt, heeft de muis losgelaten.
window.addEventListener('keydown', () => { muisIngedrukt = false; }, true);

/*
 * Voert fn uit, maar wacht als er net een muisknop ingedrukt is tot na de klik. Anders verschuift of
 * verdwijnt de knop onder de muis tussen indrukken en loslaten, en gaat de klik verloren.
 */
export function naKlik(fn) {
  if (!muisIngedrukt) return void fn();
  const klaar = () => {
    window.removeEventListener('pointerup', klaar, true);
    window.removeEventListener('pointercancel', klaar, true);
    setTimeout(fn, 0);
  };
  window.addEventListener('pointerup', klaar, true);
  window.addEventListener('pointercancel', klaar, true);
}

/* Laat een schermlezer een korte boodschap voorlezen. */
export function meld(tekst) {
  const plek = document.getElementById('melding');
  plek.textContent = '';
  setTimeout(() => { plek.textContent = tekst; }, 50);
}

/* Toont een venster en geeft true als de gebruiker bevestigt. Zonder `nee` is er maar één knop. */
export function vraag({ titel, inhoud, ja, nee = null }) {
  const venster = document.getElementById('venster');
  const sluit = (antwoord) => () => venster.close(antwoord);
  const nodes = inhoud.map((deel) => (typeof deel === 'string' ? el('p', {}, deel) : deel));
  const neeKnop = nee && el('button', { type: 'button', class: 'knop', onclick: sluit('') }, nee);
  const jaKnop = el('button', { type: 'button', class: 'knop hoofdknop', onclick: sluit('ja') }, ja);
  venster.replaceChildren(
    el('h2', { id: 'venster-titel' }, titel),
    el('div', { class: 'venster-inhoud' }, nodes),
    el('div', { class: 'knoppen' }, neeKnop, jaKnop),
  );
  venster.returnValue = '';
  return new Promise((klaar) => {
    venster.addEventListener('close', () => klaar(venster.returnValue === 'ja'), { once: true });
    venster.showModal();
    (neeKnop || jaKnop).focus();
  });
}

/* Laat de browser een tekst als bestand opslaan. */
export function download(naam, tekst, soort) {
  const adres = URL.createObjectURL(new Blob([tekst], { type: soort }));
  const link = el('a', { href: adres, download: naam });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(adres), 60_000);
}
