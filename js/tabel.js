/* De weergave Vergelijken: de tabel op een breed scherm, op een smal scherm en op papier. */
import { el, meld } from './dom.js';
import * as m from './model.js';
import { kiesPaar, maakGroepen, nietMeegeteld, wijzigPaar } from './vergelijk.js';

function celInhoud(cel) {
  if (cel.leeg) return el('span', { class: 'leeg' }, 'Nog niet ingevuld');
  if (cel.items) {
    return el('ul', { class: 'cellijst' }, cel.items.map((x) => el('li', {}, x.tekst,
      x.label && [' ', el('span', { class: `label label-${x.label}` }, x.label === 'alle' ? 'bij alle scholen opgeschreven' : 'alleen hier opgeschreven')])));
  }
  if (cel.ontbreekt?.length) {
    return [el('strong', {}, cel.tekst), el('span', { class: 'onvolledig' }, `Nog niet alles ingevuld. Dit ontbreekt: ${cel.ontbreekt.join(', ')}.`)];
  }
  return cel.ontbreekt ? el('strong', {}, cel.tekst) : cel.tekst;
}

/* scholen: [{ school, index }] met de plaats in de volledige lijst, want die bepaalt de letter. */
function schoolkop({ school, index }, vorm) {
  const naam = m.schoolNaam(school, index);
  const adres = vorm === 'breed' && m.veiligeLink(school.website);
  return [
    el('span', { class: 'schoolkop' }, el('span', { class: 'chip letter' }, m.schoolLetter(index)), ' ', el('span', { class: 'school-naam' }, naam)),
    vorm !== 'smal' && school.gemeente.trim() && el('span', { class: 'gemeente' }, school.gemeente.trim()),
    adres && el('a', { href: adres, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Website van ${naam}, opent in een nieuw tabblad` }, 'Website'),
    vorm === 'breed' && !adres && school.website.trim() && el('span', { class: 'gemeente' }, school.website.trim()),
  ];
}

/* vorm: 'breed', 'smal' of 'druk'. wisselBelangrijk ontbreekt op papier. */
function bouwTabel({ groepen, scholen, vorm, uitleg, wisselBelangrijk }) {
  const smal = vorm === 'smal';
  const criteriumkop = (rij) => [
    el('span', { class: 'criterium' }, rij.label),
    rij.totaal && uitleg && el('span', { class: 'hint' }, uitleg),
    !rij.totaal && wisselBelangrijk && el('button', {
      type: 'button',
      id: `belangrijk-${rij.id}`,
      class: 'belangrijk',
      'aria-pressed': String(rij.belangrijk),
      'aria-label': `Belangrijk voor ons: ${rij.label}`,
      onclick: () => wisselBelangrijk(rij),
    }, 'Belangrijk'),
    !wisselBelangrijk && rij.belangrijk && el('span', { class: 'hint' }, 'Belangrijk voor ons'),
  ];

  const kop = el('thead', {}, el('tr', {},
    !smal && el('th', { scope: 'col', class: 'hoek' }, 'Criterium'),
    scholen.map((s) => el('th', { scope: 'col', id: smal && `kolom-${s.school.id}`, 'data-kleur': m.schoolKleur(s.school) }, schoolkop(s, vorm)))));

  const cellen = (rij, hoofding) => rij.cellen.map((cel, i) => el('td', {
    headers: hoofding && `${hoofding} kolom-${scholen[i].school.id}`,
  }, celInhoud(cel)));
  const klasse = (rij) => rij.totaal && 'totaal';

  let lijven;
  if (smal) {
    // Het criterium staat op een eigen regel boven de antwoorden. De cellen verwijzen er met
    // `headers` naar, zodat een schermlezer toch categorie, criterium en school noemt.
    lijven = groepen.flatMap((g) => [
      el('tbody', {}, el('tr', { class: 'categorie' }, el('th', { id: `groep-${g.id}`, colspan: 2, scope: 'rowgroup' }, g.naam))),
      ...g.rijen.map((rij) => el('tbody', { class: klasse(rij) },
        el('tr', { class: 'criteriumregel' }, el('th', { id: `rij-${rij.id}`, colspan: 2, scope: 'rowgroup', abbr: rij.label },
          el('div', { class: 'criteriumkop' }, criteriumkop(rij)))),
        el('tr', {}, cellen(rij, `groep-${g.id} rij-${rij.id}`)))),
    ]);
  } else {
    lijven = groepen.map((g) => el('tbody', {},
      el('tr', { class: 'categorie' }, el('th', { colspan: scholen.length + 1, scope: 'rowgroup' }, el('span', { class: 'plak' }, g.naam))),
      g.rijen.map((rij) => el('tr', { class: klasse(rij) }, el('th', { scope: 'row', abbr: rij.label }, criteriumkop(rij)), cellen(rij)))));
  }
  const namen = scholen.map(({ school, index }) => m.schoolNaam(school, index)).join(', ');
  return el('table', { class: `vergelijking ${vorm}`, 'data-scholen': scholen.length },
    el('caption', { class: 'onzichtbaar' }, `Vergelijking van ${namen}`), kop, lijven);
}

export function maakVergelijking(houder, afdruk, ctx) {
  // Dezelfde grens als in css/stijl.css.
  const smalScherm = window.matchMedia('(max-width: 699.98px)');
  let kader = null;

  const genummerd = () => ctx.staat().scholen.map((school, index) => ({ school, index }));
  const isLeeg = () => ctx.staat().scholen.every((s) => m.telIngevuld(ctx.staat(), s).ingevuld === 0);
  const reken = (scholen) => maakGroepen(ctx.staat(), scholen.map((s) => s.school), ctx.scherm());

  function totaalUitleg() {
    const buiten = nietMeegeteld(ctx.staat());
    return `De som van de bedragen per jaar.${buiten.length ? ` Telt niet mee: ${buiten.join(', ')}.` : ''}`;
  }

  function schakelaar(id, veld, tekst) {
    const invoer = el('input', {
      type: 'checkbox', id, checked: ctx.scherm()[veld],
      onchange: () => {
        ctx.zetScherm({ [veld]: invoer.checked });
        ctx.teken();
        meld(houder.querySelector('.filterstand')?.textContent || (invoer.checked ? `${tekst}: aan` : `${tekst}: uit`));
      },
    });
    return el('label', { class: 'keuze' }, invoer, el('span', {}, tekst));
  }

  function paarkiezer(alle, paar) {
    const lijst = (plaats, tekst) => {
      const id = `paar-${plaats}`;
      const invoer = el('select', {
        id,
        onchange: () => {
          ctx.zetScherm({ paar: wijzigPaar(paar, plaats, invoer.value) });
          ctx.teken();
          const namen = kiesPaar(ctx.staat().scholen, ctx.scherm().paar)
            .map((x) => alle.find((s) => s.school.id === x)).map((s) => m.schoolNaam(s.school, s.index));
          meld(`Je ziet nu ${namen.join(' en ')}`);
        },
      }, alle.map(({ school, index }) => el('option', { value: school.id }, `${m.schoolLetter(index)}. ${m.schoolNaam(school, index)}`)));
      invoer.value = paar[plaats];
      return el('div', { class: 'veld' }, el('label', { for: id }, tekst), invoer);
    };
    return el('div', { class: 'paar' }, lijst(0, 'Links'), lijst(1, 'Rechts'));
  }

  function standTekst({ weggelaten }) {
    const { enkelVerschillen, belangrijkBoven } = ctx.scherm();
    const delen = [];
    if (enkelVerschillen && ctx.staat().scholen.length > 1) {
      delen.push(weggelaten === 0 ? 'Er is niets verborgen: elke rij heeft een verschil of een leeg antwoord.'
        : weggelaten === 1 ? '1 rij met overal hetzelfde antwoord is verborgen.'
          : `${weggelaten} rijen met overal hetzelfde antwoord zijn verborgen.`);
    }
    if (belangrijkBoven && ctx.staat().belangrijk.length === 0) delen.push('Je hebt nog niets als belangrijk aangeduid.');
    return delen.join(' ');
  }

  const GEEN_RIJEN = 'Er zijn geen verschillen: bij alles wat je toont, hebben de scholen hetzelfde antwoord.';

  /* De afdruk toont altijd alle scholen, met dezelfde schakelaars als op het scherm. */
  function tekenAfdruk() {
    const kop = el('h1', {}, 'Schoolschrift: vergelijking van secundaire scholen');
    if (isLeeg()) {
      afdruk.replaceChildren(kop, el('p', {}, 'Er is nog niets ingevuld om te vergelijken.'));
      return;
    }
    const scholen = genummerd();
    const resultaat = reken(scholen);
    const dag = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    const stand = standTekst(resultaat);
    afdruk.replaceChildren(
      kop,
      el('p', {}, `Afgedrukt op ${dag}.${stand && ` ${stand}`}`),
      resultaat.groepen.length
        ? bouwTabel({ groepen: resultaat.groepen, scholen, vorm: 'druk', uitleg: totaalUitleg() })
        : el('p', {}, GEEN_RIJEN),
    );
  }

  function teken() {
    const scroll = kader && [kader.scrollLeft, kader.scrollTop];
    kader = null;
    const titel = el('h2', {}, 'Vergelijken');
    if (isLeeg()) {
      houder.replaceChildren(titel,
        el('p', {}, 'Er is nog niets om te vergelijken. Vul bij minstens één school een antwoord in, dan verschijnt hier de tabel.'),
        el('button', { type: 'button', class: 'knop hoofdknop', onclick: () => ctx.toonWeergave('invullen') }, 'Naar invullen'));
      return;
    }
    const alle = genummerd();
    const smal = smalScherm.matches;
    const paar = kiesPaar(ctx.staat().scholen, ctx.scherm().paar);
    const scholen = smal ? paar.map((id) => alle.find((s) => s.school.id === id)) : alle;
    const resultaat = reken(scholen);
    const stand = standTekst(resultaat);

    const balk = el('div', { class: 'gereedschap' },
      schakelaar('enkel-verschillen', 'enkelVerschillen', 'Toon enkel verschillen'),
      schakelaar('belangrijk-boven', 'belangrijkBoven', 'Zet wat belangrijk is bovenaan'),
      el('button', { type: 'button', id: 'afdrukken', class: 'knop', onclick: () => { tekenAfdruk(); window.print(); } }, 'Afdrukken'));

    const tabel = resultaat.groepen.length > 0 && bouwTabel({
      groepen: resultaat.groepen,
      scholen,
      vorm: smal ? 'smal' : 'breed',
      uitleg: totaalUitleg(),
      wisselBelangrijk: (rij) => {
        ctx.wijzig((s) => m.wissel(s, 'belangrijk', rij.id));
        ctx.teken();
      },
    });
    // Op een breed scherm scrolt de tabel in een eigen kader met een vaste hoogte. Enkel zo blijven
    // de schoolnamen én de eerste kolom staan, ook als vier scholen niet naast elkaar passen.
    if (tabel && !smal) kader = el('div', { class: 'tabelkader', role: 'region', 'aria-label': 'Vergelijking, scrol om alles te zien', tabindex: '0' }, tabel);

    houder.replaceChildren(...[
      titel,
      alle.length === 1 && el('p', {}, 'Je hebt nu één school. Voeg bij Invullen een tweede school toe om te vergelijken.'),
      balk,
      smal && alle.length > 2 && paarkiezer(alle, paar),
      smal && alle.length > 2 && el('p', { class: 'hint' }, '"Bij alle scholen opgeschreven", "alleen hier opgeschreven" en de verschillen gaan enkel over de twee scholen die je nu ziet.'),
      stand && el('p', { class: 'filterstand hint' }, stand),
      kader ?? (tabel || el('p', {}, GEEN_RIJEN)),
    ].filter(Boolean));
    if (kader && scroll) [kader.scrollLeft, kader.scrollTop] = scroll;
  }

  smalScherm.addEventListener('change', () => { if (ctx.scherm().weergave === 'vergelijken') ctx.teken(); });

  return { teken, tekenAfdruk };
}
