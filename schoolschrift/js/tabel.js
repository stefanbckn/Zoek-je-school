/* De weergave Vergelijken: de tabel op een breed scherm, op een smal scherm en op papier. */
import { el, meld } from './dom.js';
import * as m from './model.js';
import { kiesPaar, maakGroepen, nietMeegeteld, wijzigPaar } from './vergelijk.js';

function celInhoud(cel, invulblad, ruim) {
  if (cel.leeg && invulblad) return [el('span', { class: ruim ? 'schrijflijn ruim' : 'schrijflijn' }), el('span', { class: 'onzichtbaar' }, 'Nog niet ingevuld')];
  if (cel.leeg) return el('span', { class: 'leeg' }, 'Nog niet ingevuld');
  if (cel.items) {
    return el('ul', { class: 'cellijst' }, cel.items.map((x) => el('li', {}, x.tekst,
      x.label && !invulblad && [' ', el('span', { class: `label label-${x.label}` }, x.label === 'alle' ? 'bij alle scholen opgeschreven' : 'alleen hier opgeschreven')])));
  }
  if (cel.ontbreekt?.length) {
    return [el('strong', {}, cel.tekst), el('span', { class: 'onvolledig' }, `Nog niet alles ingevuld. Dit ontbreekt: ${cel.ontbreekt.join(', ')}.`)];
  }
  return cel.ontbreekt ? el('strong', {}, cel.tekst) : cel.tekst;
}

const metHerkomst = (school, rij, inhoud) => [inhoud, !rij.totaal && m.herkomstTekst(school, rij.id) && el('span', { class: 'hint herkomst' }, m.herkomstTekst(school, rij.id))];

/* scholen: [{ school, index }] met de plaats in de volledige lijst, want die bepaalt de letter. */
function schoolkop({ school, index, keuzes, dubbel }, vorm) {
  const naam = m.schoolNaam(school, index);
  const adres = vorm === 'breed' && m.veiligeLink(school.website);
  return [
    el('span', { class: 'schoolkop' }, el('span', { class: 'chip letter' }, m.schoolLetter(index)), ' ', el('span', { class: 'school-naam' }, naam)),
    (vorm !== 'smal' || dubbel) && m.schoolPlaats(school) && el('span', { class: 'gemeente' }, m.schoolPlaats(school)),
    keuzes.some((k) => k.id) && el('span', { class: 'stand' }, keuzes.map((k) => `${k.wie}: ${k.label}`).join('. ')),
    adres && el('a', { href: adres, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Website van ${naam}, opent in een nieuw tabblad` }, 'Website'),
    vorm === 'breed' && !adres && school.website.trim() && el('span', { class: 'gemeente' }, school.website.trim()),
  ];
}

/* vorm: 'breed', 'smal' of 'druk'. wisselBelangrijk ontbreekt op papier. */
function bouwTabel({ groepen, scholen, vorm, uitleg, wisselBelangrijk, invulblad }) {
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
  }, metHerkomst(scholen[i].school, rij, celInhoud(cel, invulblad, rij.ruim))));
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
  let invulblad = false; // drukken we een blad om op te schrijven?

  /* dubbel: een andere school heeft dezelfde naam. Dan staat de plaats er ook op een smal scherm bij. */
  const alleScholen = () => {
    const { scholen } = ctx.staat();
    const zelfde = (a, b) => m.normaliseer(a.naam) === m.normaliseer(b.naam);
    return scholen.map((school, index) => ({
      school, index, keuzes: m.keuzes(ctx.staat(), school), dubbel: scholen.some((s) => s !== school && zelfde(s, school)),
    }));
  };
  const afgevallen = () => ctx.staat().scholen.filter((s) => m.valtAf(ctx.staat(), s)).length;
  /* Vallen ze allemaal af, dan tonen we ze toch: een lege tabel helpt niemand. */
  const verbergt = () => ctx.scherm().zonderAfgevallen && afgevallen() > 0 && afgevallen() < ctx.staat().scholen.length;
  const genummerd = () => (verbergt() ? alleScholen().filter((s) => !m.valtAf(ctx.staat(), s.school)) : alleScholen());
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
        class: 'keuzelijst',
        id,
        onchange: () => {
          ctx.zetScherm({ paar: wijzigPaar(paar, plaats, invoer.value) });
          ctx.teken();
          const namen = kiesPaar(alle.map((s) => s.school), ctx.scherm().paar)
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
    if (verbergt()) delen.push(afgevallen() === 1 ? '1 school die afvalt, is verborgen.' : `${afgevallen()} scholen die afvallen, zijn verborgen.`);
    else if (ctx.scherm().zonderAfgevallen && afgevallen() > 0) delen.push('Alle scholen vallen af. Daarom zie je ze hier toch.');
    if (enkelVerschillen && genummerd().length > 1) {
      delen.push(weggelaten === 0 ? 'Er is niets verborgen: elke rij heeft een verschil of een leeg antwoord.'
        : weggelaten === 1 ? '1 rij met overal hetzelfde antwoord is verborgen.'
          : `${weggelaten} rijen met overal hetzelfde antwoord zijn verborgen.`);
    }
    if (belangrijkBoven && ctx.staat().belangrijk.length === 0) delen.push('Je hebt nog niets als belangrijk aangeduid.');
    return delen.join(' ');
  }

  const GEEN_RIJEN = 'Er zijn geen verschillen: bij alles wat je toont, hebben de scholen hetzelfde antwoord.';

  /* De afdruk volgt de schakelaars op het scherm. Het invulblad niet: daar moet alles op staan. */
  function tekenAfdruk() {
    if (invulblad) return tekenInvulblad();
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

  /* Alle vragen voor alle scholen, met lijnen om op te schrijven waar nog niets staat. */
  function tekenInvulblad() {
    const scholen = alleScholen();
    afdruk.replaceChildren(
      el('h1', {}, 'Schoolschrift: blad voor de infodag'),
      el('p', {}, 'Wat je al weet, staat ingevuld. Schrijf de rest op de lijnen.'),
      bouwTabel({ groepen: maakGroepen(ctx.staat(), scholen.map((s) => s.school)).groepen.map((g) => ({ ...g, rijen: g.rijen.filter((r) => !r.totaal) })).filter((g) => g.rijen.length), scholen, vorm: 'druk', invulblad: true }),
    );
  }

  function drukAf(alsInvulblad) {
    invulblad = alsInvulblad;
    tekenAfdruk();
    window.print();
  }
  window.addEventListener('afterprint', () => { invulblad = false; });

  const bladknop = () => el('button', { type: 'button', id: 'invulblad', class: 'knop', onclick: () => drukAf(true) }, 'Blad voor de infodag afdrukken');

  function teken() {
    const scroll = kader && [kader.scrollLeft, kader.scrollTop];
    kader = null;
    const titel = el('h2', {}, 'Vergelijken');
    if (isLeeg()) {
      houder.replaceChildren(titel,
        el('p', {}, 'Er is nog niets om te vergelijken. Vul bij minstens één school een antwoord in, dan verschijnt hier de tabel.'),
        el('div', { class: 'knoppen' },
          el('button', { type: 'button', class: 'knop hoofdknop', onclick: () => ctx.toonWeergave('invullen') }, 'Naar invullen'), bladknop()));
      return;
    }
    const alle = genummerd();
    const smal = smalScherm.matches;
    const paar = kiesPaar(alle.map((s) => s.school), ctx.scherm().paar);
    const scholen = smal ? paar.map((id) => alle.find((s) => s.school.id === id)) : alle;
    const resultaat = reken(scholen);
    const stand = standTekst(resultaat);

    const balk = el('div', { class: 'gereedschap' },
      schakelaar('enkel-verschillen', 'enkelVerschillen', 'Toon enkel verschillen'),
      (afgevallen() > 0 || ctx.scherm().zonderAfgevallen) && schakelaar('zonder-afgevallen', 'zonderAfgevallen', 'Verberg scholen die afvallen'),
      schakelaar('belangrijk-boven', 'belangrijkBoven', 'Zet wat belangrijk is bovenaan'),
      el('button', { type: 'button', id: 'afdrukken', class: 'knop', onclick: () => drukAf(false) }, 'Afdrukken'),
      bladknop());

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
      ctx.staat().scholen.length === 1 && el('p', {}, 'Je hebt nu één school. Voeg bij Invullen een tweede school toe om te vergelijken.'),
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
