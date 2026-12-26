/* De weergave Invullen: één school tegelijk, per categorie. */
import { CATEGORIEEN, KLEUREN } from './criteria.js';
import { el, isHertekenen, meld, naKlik, vraag } from './dom.js';
import * as m from './model.js';

const label = (c) => {
  const eenheid = c.type === 'bedrag' ? 'euro' : c.eenheid;
  return eenheid ? `${c.label} (${eenheid})` : c.label;
};
const telTekst = ({ ingevuld, totaal }) => `${ingevuld} van ${totaal} ingevuld`;

/* ctx komt uit app.js: staat(), scherm(), wijzig(fn), teken(), concepten. */
export function maakInvullen(houder, ctx) {
  let velden = [];
  let tellers = [];
  let vorm = '';

  const index = () => Math.max(0, ctx.staat().scholen.findIndex((s) => s.id === ctx.scherm().schoolId));
  const school = () => ctx.staat().scholen[index()];
  const naam = () => m.schoolNaam(school(), index());

  function werkTellersBij() {
    for (const werkBij of tellers) werkBij();
  }

  /* ---------- Eén veld per criterium ---------- */

  function maakVeld(criterium) {
    const schoolId = school().id;
    const id = `v-${schoolId}-${criterium.id}`;
    const basis = {
      criterium,
      id,
      sleutel: `${schoolId}|${criterium.id}`,
      hint: criterium.hulp && el('p', { class: 'hint', id: `${id}-hint` }, criterium.hulp),
      fout: el('p', { class: 'fout', id: `${id}-fout`, hidden: true }),
      lees: () => {
        const s = ctx.staat().scholen.find((x) => x.id === schoolId);
        return s && m.antwoord(s, criterium);
      },
      zet: (w) => {
        ctx.wijzig((staat) => m.zetWaarde(staat, schoolId, criterium.id, w));
        werkTellersBij();
      },
      beschrijving: [criterium.hulp && `${id}-hint`, `${id}-fout`].filter(Boolean).join(' '),
    };
    basis.toonFout = (tekst, invoer) => {
      basis.fout.textContent = tekst;
      basis.fout.hidden = !tekst;
      if (tekst) invoer.setAttribute('aria-invalid', 'true');
      else invoer.removeAttribute('aria-invalid');
    };
    const maker = criterium.knoppen ? rondjes : { janee: rondjes, score: rondjes, keuze: keuzelijst, meerkeuze: vakjes, tags: lijst }[criterium.type] ?? invulvak;
    const veld = maker(basis);
    veld.node.addEventListener('focusout', (e) => {
      if (isHertekenen() || veld.node.contains(e.relatedTarget)) return;
      naKlik(() => { if (veld.node.isConnected && !veld.node.contains(document.activeElement)) veld.ververs(); });
    });
    veld.ververs(true);
    const bron = el('p', { class: 'hint herkomst' });
    veld.node.append(bron);
    tellers.push(() => {
      const s = ctx.staat().scholen.find((x) => x.id === schoolId);
      const tekst = s && m.herkomstTekst(s, criterium.id);
      bron.textContent = tekst || '';
      bron.hidden = !tekst;
    });
    return veld;
  }

  function invulvak({ criterium, id, sleutel, hint, fout, lees, zet, beschrijving, toonFout }) {
    const native = { tijd: 'time', datum: 'date' }[criterium.type];
    const isGetal = criterium.type === 'getal' || criterium.type === 'bedrag';
    const invoer = criterium.lang
      ? el('textarea', { id, rows: 3, 'aria-describedby': beschrijving })
      : el('input', {
        id,
        type: native ?? 'text',
        inputmode: isGetal && 'decimal',
        autocomplete: 'off',
        'aria-describedby': beschrijving,
        class: (native || isGetal) && 'kort',
      });
    const ververs = () => {
      const concept = ctx.concepten.get(sleutel);
      invoer.value = concept && !native ? concept.tekst : m.naarInvoer(criterium, lees());
      toonFout(concept?.fout ?? '', invoer);
      // Een half ingevulde datum kunnen we niet terugzetten, enkel melden.
      if (concept && native) ctx.concepten.delete(sleutel);
    };
    const verwerk = () => {
      const r = invoer.validity?.badInput
        ? { ok: false, fout: `Deze ${criterium.type} is niet volledig en is niet bewaard.` }
        : m.leesInvoer(criterium, invoer.value);
      if (r.ok) {
        ctx.concepten.delete(sleutel);
        toonFout('', invoer);
        zet(r.waarde);
      } else {
        ctx.concepten.set(sleutel, { tekst: invoer.value, fout: r.fout.includes('niet bewaard') ? r.fout : `${r.fout} Dit is nog niet bewaard.` });
        if (!fout.hidden) toonFout(ctx.concepten.get(sleutel).fout, invoer);
      }
    };
    invoer.addEventListener('input', verwerk);
    invoer.addEventListener('blur', () => {
      if (isHertekenen()) return;
      if (invoer.validity?.badInput || ctx.concepten.has(sleutel)) verwerk();
    });
    return {
      node: el('div', { class: 'veld' }, el('label', { for: id }, label(criterium)), hint, invoer, fout),
      ververs: (stil = false) => {
        const concept = ctx.concepten.get(sleutel);
        // Laat een half ingevulde datum gewoon staan zolang het veld op het scherm is.
        if (concept && native && invoer.validity?.badInput) toonFout(concept.fout, invoer);
        else ververs();
        if (concept && !stil) meld(`${criterium.label}: ${concept.fout}`);
      },
    };
  }

  function rondjes({ criterium, id, hint, lees, zet }) {
    const keuzes = criterium.type === 'janee'
      ? [[true, 'Ja'], [false, 'Nee']]
      : criterium.type === 'keuze' ? criterium.opties.map((o) => [o.id, o.label])
        : [1, 2, 3, 4, 5].map((n) => [n, String(n)]);
    const rondje = keuzes.map(([w, tekst], i) => {
      const invoer = el('input', { type: 'radio', name: id, id: `${id}-${i}`, value: String(w), onchange: () => { zet(w); ververs(); } });
      return { w, invoer, node: el('label', { class: 'keuze' }, invoer, el('span', {}, tekst)) };
    });
    const wis = el('button', {
      type: 'button',
      class: 'knop stil',
      'aria-label': `Wis antwoord: ${criterium.label}`,
      onclick: () => {
        zet(undefined);
        ververs();
        rondje[0].invoer.focus();
        meld(`${criterium.label}: antwoord gewist`);
      },
    }, 'Wis antwoord');
    const ververs = () => {
      const w = lees();
      for (const r of rondje) r.invoer.checked = r.w === w;
      wis.hidden = w === undefined;
    };
    return {
      node: el('fieldset', { class: 'veld', 'aria-describedby': hint && `${id}-hint` },
        el('legend', {}, label(criterium)), hint, el('div', { class: 'keuzes' }, rondje.map((r) => r.node), wis)),
      ververs,
    };
  }

  function keuzelijst({ criterium, id, hint, lees, zet }) {
    const invoer = el('select', { class: 'keuzelijst', id, 'aria-describedby': hint && `${id}-hint`, onchange: () => zet(invoer.value || undefined) },
      el('option', { value: '' }, 'Nog niet ingevuld'),
      criterium.opties.map((o) => el('option', { value: o.id }, o.label)));
    return {
      node: el('div', { class: 'veld' }, el('label', { for: id }, label(criterium)), hint, invoer),
      ververs: () => { invoer.value = lees() ?? ''; },
    };
  }

  function vakjes({ criterium, id, hint, lees, zet }) {
    const vakje = criterium.opties.map((o) => {
      const invoer = el('input', {
        type: 'checkbox',
        id: `${id}-${o.id}`,
        onchange: () => zet(vakje.filter((v) => v.invoer.checked).map((v) => v.id)),
      });
      return { id: o.id, invoer, node: el('label', { class: 'keuze' }, invoer, el('span', {}, o.label)) };
    });
    return {
      node: el('fieldset', { class: 'veld', 'aria-describedby': hint && `${id}-hint` },
        el('legend', {}, label(criterium)), hint, el('div', { class: 'keuzes' }, vakje.map((v) => v.node))),
      ververs: () => {
        const w = lees() ?? [];
        for (const v of vakje) v.invoer.checked = w.includes(v.id);
      },
    };
  }

  function lijst({ criterium, id, hint, fout, lees, zet, beschrijving, toonFout }) {
    const items = el('ul', { class: 'tags', 'aria-label': criterium.label });
    const voegToe = () => {
      if (!invoer.value.trim()) return;
      const r = m.voegTagToe(lees() ?? [], invoer.value);
      naKlik(() => toonFout(r.ok ? '' : r.fout, invoer));
      if (!r.ok) return meld(r.fout);
      const tag = r.tags.at(-1);
      invoer.value = '';
      zet(r.tags);
      naKlik(tekenItems);
      meld(`${tag} toegevoegd`);
    };
    const invoer = el('input', {
      id,
      type: 'text',
      autocomplete: 'off',
      enterkeyhint: 'done',
      'aria-describedby': beschrijving,
      'data-tag': true,
      oninput: () => toonFout('', invoer),
      // Ook wie vergeet op Enter te drukken, raakt zijn tekst niet kwijt.
      onchange: () => { if (!isHertekenen()) voegToe(); },
      onkeydown: (e) => {
        if (e.key !== 'Enter' || e.isComposing) return;
        e.preventDefault();
        voegToe();
      },
    });
    const maakItem = (tag) => {
      const knop = el('button', {
        type: 'button',
        class: 'weg',
        'aria-label': `Verwijder ${tag}`,
        onclick: () => {
          const plaats = [...items.querySelectorAll('button')].indexOf(knop);
          zet((lees() ?? []).filter((t) => t !== tag));
          tekenItems();
          const knoppen = items.querySelectorAll('button');
          (knoppen[Math.min(plaats, knoppen.length - 1)] ?? invoer).focus();
          meld(`${tag} verwijderd`);
        },
      }, '×');
      return el('li', {}, el('span', {}, tag), knop);
    };
    /*
     * Raakt enkel aan wat veranderd is. Safari geeft een knop bij een klik geen focus: hertekenen we
     * hier de hele lijst, dan verdwijnt de knop onder de muis en doet de klik niets.
     */
    let getoond = [];
    const tekenItems = () => {
      const tags = lees() ?? [];
      const nieuw = tags.map((tag) => getoond.find((g) => g.tag === tag) ?? { tag, node: maakItem(tag) });
      const oud = getoond;
      getoond = nieuw; // eerst: een knop met focus weghalen geeft een focusout, en die komt hier opnieuw
      for (const g of oud) if (!nieuw.includes(g)) g.node.remove();
      const over = oud.filter((g) => nieuw.includes(g));
      if (over.every((g, i) => g === nieuw[i])) items.append(...nieuw.slice(over.length).map((g) => g.node));
      else items.replaceChildren(...nieuw.map((g) => g.node)); // andere volgorde, uit een ander tabblad
      items.hidden = tags.length === 0;
    };
    return {
      node: el('div', { class: 'veld' },
        el('label', { for: id }, label(criterium)),
        hint,
        el('div', { class: 'tag-invoer' }, invoer,
          el('button', { type: 'button', class: 'knop', 'aria-label': `Voeg toe: ${criterium.label}`, onclick: () => { voegToe(); invoer.focus(); } }, 'Voeg toe')),
        fout,
        items),
      ververs: tekenItems,
    };
  }

  /* ---------- Inklapbaar blok ---------- */

  function blok(id, titel, teller, ...inhoud) {
    const node = el('details', { class: 'blok', id: `blok-${id}` },
      el('summary', { id: `kop-${id}` }, el('h3', {}, titel), teller), el('div', { class: 'blok-inhoud' }, inhoud));
    node.open = ctx.scherm().open.includes(id);
    node.addEventListener('toggle', () => {
      const open = ctx.scherm().open.filter((x) => x !== id);
      ctx.zetScherm({ open: node.open ? [...open, id] : open });
    });
    return node;
  }

  /* ---------- Scholen kiezen, toevoegen, verplaatsen, verwijderen ---------- */

  function tekenKiezer() {
    const { scholen } = ctx.staat();
    const knoppen = scholen.map((s, i) => {
      const naamPlek = el('span', { class: 'school-naam' });
      const gemeentePlek = el('span', { class: 'gemeente' });
      const telPlek = el('span', { class: 'teller' });
      const keuzePlek = el('span', { class: 'stand' });
      tellers.push(() => {
        const nu = ctx.staat().scholen[i];
        naamPlek.textContent = m.schoolNaam(nu, i);
        gemeentePlek.textContent = m.schoolPlaats(nu);
        gemeentePlek.hidden = !m.schoolPlaats(nu);
        telPlek.textContent = telTekst(m.telIngevuld(ctx.staat(), nu));
        const gekozen = m.keuzes(ctx.staat(), nu).filter((k) => k.id);
        keuzePlek.textContent = gekozen.map((k) => `${k.wie}: ${k.label}`).join('. ');
        keuzePlek.hidden = !gekozen.length;
        knop.dataset.kleur = m.schoolKleur(nu);
        knop.toggleAttribute('data-valt-af', m.valtAf(ctx.staat(), nu));
      });
      const knop = el('button', {
        type: 'button',
        id: `kies-${s.id}`,
        class: 'school-knop',
        'aria-current': i === index() && 'true',
        onclick: () => {
          ctx.zetScherm({ schoolId: s.id });
          ctx.teken();
          meld(`Je vult nu ${naam()} in`);
        },
      },
      el('span', { class: 'kaartkop' }, naamPlek, ' ', el('span', { class: 'chip letter' }, m.schoolLetter(i))), ' ', gemeentePlek, ' ', telPlek, ' ', keuzePlek,
      i === index() && el('span', { class: 'kaartvoet', 'aria-hidden': 'true' }, '✓ Deze school vul je nu in'));
      return el('li', {}, knop);
    });
    const voegToe = scholen.length < m.MAX_SCHOLEN && el('button', {
      type: 'button',
      class: 'knop',
      onclick: () => {
        ctx.wijzig(m.voegSchoolToe);
        const nieuw = ctx.staat().scholen.at(-1);
        ctx.zetScherm({ schoolId: nieuw.id, open: [...new Set([...ctx.scherm().open, 'gegevens'])] });
        ctx.teken();
        document.getElementById(`naam-${nieuw.id}`).focus();
      },
    }, 'School toevoegen');
    return el('div', { class: 'kiezer' }, el('h2', {}, 'Welke school vul je in?'), el('ul', { class: 'scholen' }, knoppen), voegToe);
  }

  function schoolveld(veld, tekst, extra = {}) {
    const schoolId = school().id;
    const id = `${veld}-${schoolId}`;
    const invoer = el('input', {
      id, type: 'text', autocomplete: 'off', maxlength: m.MAX_SCHOOLVELD[veld], ...extra,
      oninput: () => {
        ctx.wijzig((s) => m.wijzigSchool(s, schoolId, veld, invoer.value));
        werkTellersBij();
      },
    });
    const node = el('div', { class: 'veld' }, el('label', { for: id }, tekst), invoer);
    velden.push({ node, ververs: () => { invoer.value = school()[veld]; } });
    invoer.value = school()[veld];
    return node;
  }

  function tekenGegevens() {
    const { scholen } = ctx.staat();
    const schoolId = school().id;
    const i = index();

    const link = el('p', { class: 'hint' });
    tellers.push(() => {
      const { website } = school();
      const adres = m.veiligeLink(website);
      link.replaceChildren(...(adres
        ? [el('a', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, 'Open de website in een nieuw tabblad')]
        : website.trim() ? ['Dit lijkt geen volledig webadres. We tonen het als gewone tekst.'] : []));
    });

    const kleuren = KLEUREN.map((k) => {
      const invoer = el('input', {
        type: 'radio', name: `kleur-${schoolId}`, id: `kleur-${schoolId}-${k.id}`,
        onchange: () => {
          ctx.wijzig((s) => m.wijzigSchool(s, schoolId, 'kleur', k.id));
          werkTellersBij();
        },
      });
      return { k, invoer, node: el('label', { class: 'keuze', 'data-kleur': k.id }, invoer, el('span', { class: 'chip' }, k.label)) };
    });
    const kleurveld = el('fieldset', { class: 'veld' }, el('legend', {}, 'Kleur'), el('div', { class: 'keuzes' }, kleuren.map((x) => x.node)));
    const zetKleur = () => { for (const x of kleuren) x.invoer.checked = x.k.id === m.schoolKleur(school()); };
    zetKleur();
    velden.push({ node: kleurveld, ververs: zetKleur });

    const schuif = (stap, tekst, id, kan) => el('button', {
      type: 'button', id, class: 'knop', 'aria-disabled': !kan && 'true',
      onclick: () => {
        if (!kan) return;
        ctx.wijzig((s) => m.verplaatsSchool(s, schoolId, stap));
        ctx.teken();
        meld(`${naam()} staat nu op plaats ${index() + 1} van ${scholen.length}`);
      },
    }, tekst);

    const verwijder = async () => {
      const wie = naam();
      const zeker = await vraag({
        titel: `${wie} verwijderen?`,
        inhoud: ['Alles wat je bij deze school invulde, is dan weg. Ook de antwoorden bij criteria die je verborgen hebt. Je kunt dit niet ongedaan maken.'],
        ja: 'Verwijder deze school',
        nee: 'Niet verwijderen',
      });
      if (!zeker) return;
      // Terwijl het venster openstond, kan een ander tabblad scholen verwijderd hebben.
      const plaats = ctx.staat().scholen.findIndex((s) => s.id === schoolId);
      if (plaats >= 0 && ctx.staat().scholen.length === 1) {
        await vraag({ titel: `${wie} blijft staan`, inhoud: ['Dit is nu je enige school. Die kun je niet verwijderen.'], ja: 'Sluiten' });
        return;
      }
      if (plaats >= 0) {
        ctx.wijzig((s) => m.verwijderSchool(s, schoolId));
        ctx.zetScherm({ schoolId: m.schoolNaVerwijderen(ctx.staat(), plaats).id });
      }
      ctx.teken();
      document.getElementById(`kies-${school().id}`).focus();
      meld(plaats >= 0 ? `${wie} is verwijderd` : `${wie} was al verwijderd`);
    };

    const bron = el('p', { class: 'hint' });
    tellers.push(() => {
      const { adres, velden: overgenomen } = m.herkomstVan(school());
      bron.hidden = !adres;
      bron.textContent = adres && `Overgenomen uit je vergelijking. Het studieaanbod is dat van alle scholen op dit adres: ${adres}.${Object.hasOwn(overgenomen, 'leerlingen') ? ' Het aantal leerlingen telt alle adressen van de school samen.' : ''}`;
    });
    return blok('gegevens', 'Gegevens van de school', null,
      bron,
      schoolveld('naam', 'Naam van de school'),
      schoolveld('gemeente', 'Gemeente'),
      schoolveld('website', 'Website', { inputmode: 'url', autocapitalize: 'off', spellcheck: 'false' }),
      link,
      kleurveld,
      el('div', { class: 'knoppen' },
        scholen.length > 1 && [
          schuif(-1, 'Schuif naar voren', 'naar-voren', i > 0),
          schuif(1, 'Schuif naar achteren', 'naar-achteren', i < scholen.length - 1),
          el('button', { type: 'button', id: 'verwijder-school', class: 'knop', onclick: verwijder }, 'Verwijder deze school'),
        ]));
  }

  /* ---------- Criteria kiezen en toevoegen ---------- */

  const formulier = maakFormulier();

  function maakFormulier() {
    const foutPlek = (id) => el('p', { class: 'fout', id, hidden: true });
    const naamVak = el('input', { id: 'nieuw-label', type: 'text', autocomplete: 'off', 'aria-describedby': 'nieuw-label-fout' });
    const categorie = el('select', { class: 'keuzelijst', id: 'nieuw-categorie' }, CATEGORIEEN.map((c) => el('option', { value: c.id }, c.naam)));
    const type = el('select', { class: 'keuzelijst', id: 'nieuw-type', onchange: () => pasAan() }, m.TYPES.map((t) => el('option', { value: t.id }, t.label)));
    const opties = el('textarea', { id: 'nieuw-opties', rows: 4, 'aria-describedby': 'nieuw-opties-hint nieuw-opties-fout' });
    const teltMee = el('input', { type: 'checkbox', id: 'nieuw-telt-mee' });
    const fouten = { label: foutPlek('nieuw-label-fout'), opties: foutPlek('nieuw-opties-fout') };
    const vakken = { label: naamVak, opties };
    const optiesVeld = el('div', { class: 'veld' }, el('label', { for: 'nieuw-opties' }, 'Keuzes'),
      el('p', { class: 'hint', id: 'nieuw-opties-hint' }, 'Zet elke keuze op een eigen regel.'), opties, fouten.opties);
    const teltMeeVeld = el('div', { class: 'veld' }, el('label', { class: 'keuze' }, teltMee, el('span', {}, 'Telt mee in de kost per jaar')));
    const pasAan = () => {
      optiesVeld.hidden = !m.heeftOpties(type.value);
      teltMeeVeld.hidden = type.value !== 'bedrag';
    };
    const toonFout = (veld, tekst) => {
      for (const v of Object.keys(fouten)) {
        fouten[v].textContent = v === veld ? tekst : '';
        fouten[v].hidden = v !== veld;
        if (v === veld) vakken[v].setAttribute('aria-invalid', 'true');
        else vakken[v].removeAttribute('aria-invalid');
      }
    };
    const verstuur = (e) => {
      e.preventDefault();
      const r = m.voegCriteriumToe(ctx.staat(), {
        label: naamVak.value, categorie: categorie.value, type: type.value, opties: opties.value.split('\n'), teltMee: teltMee.checked,
      });
      toonFout(r.ok ? null : r.veld, r.fout);
      if (!r.ok) {
        vakken[r.veld].focus();
        meld(r.fout);
        return;
      }
      ctx.wijzig(() => r.staat);
      form.reset();
      pasAan();
      ctx.teken();
      naamVak.focus();
      meld(`${r.criterium.label} is toegevoegd bij ${CATEGORIEEN.find((c) => c.id === r.criterium.categorie).naam}`);
    };
    const form = el('form', { novalidate: true, onsubmit: verstuur },
      el('h4', {}, 'Eigen criterium toevoegen'),
      el('div', { class: 'veld' }, el('label', { for: 'nieuw-label' }, 'Naam'), naamVak, fouten.label),
      el('div', { class: 'veld' }, el('label', { for: 'nieuw-categorie' }, 'Categorie'), categorie),
      el('div', { class: 'veld' }, el('label', { for: 'nieuw-type' }, 'Soort antwoord'), type),
      optiesVeld,
      teltMeeVeld,
      el('button', { type: 'submit', class: 'knop hoofdknop' }, 'Voeg criterium toe'));
    form.addEventListener('leeg', () => { pasAan(); toonFout(null); });
    pasAan();
    return form;
  }

  function tekenBeheer() {
    const staat = ctx.staat();
    const eigen = new Set(staat.eigenCriteria.map((c) => c.id));
    const regel = (c) => {
      const invoer = el('input', {
        type: 'checkbox', id: `toon-${c.id}`, checked: !staat.verborgen.includes(c.id),
        onchange: () => {
          ctx.wijzig((s) => m.wissel(s, 'verborgen', c.id));
          ctx.teken();
        },
      });
      const verwijder = async () => {
        const zeker = await vraag({
          titel: `"${c.label}" verwijderen?`,
          inhoud: ['Ook de antwoorden bij dit criterium zijn dan weg, bij alle scholen. Wil je het enkel niet meer zien? Vink het dan uit.'],
          ja: 'Verwijder dit criterium',
          nee: 'Niet verwijderen',
        });
        if (!zeker) return;
        ctx.wijzig((s) => m.verwijderCriterium(s, c.id));
        ctx.teken();
        document.getElementById('kop-beheer').focus();
        meld(`${c.label} is verwijderd`);
      };
      return el('li', {}, el('label', { class: 'keuze' }, invoer, el('span', {}, c.label)),
        eigen.has(c.id) && el('button', { type: 'button', id: `weg-${c.id}`, class: 'knop stil', 'aria-label': `Verwijder ${c.label}`, onclick: verwijder }, 'Verwijder'));
    };
    return blok('beheer', 'Criteria kiezen en toevoegen', null,
      el('p', { class: 'hint' }, 'Vink uit wat voor jullie niet telt. De antwoorden blijven bewaard. Je keuze geldt voor alle scholen.'),
      m.alleCategorieen(staat).map((c) => el('fieldset', { class: 'veld' }, el('legend', {}, c.naam), el('ul', { class: 'beheerlijst' }, c.criteria.map(regel)))),
      formulier);
  }

  /* ---------- Het geheel ---------- */

  const bepaalVorm = () => {
    const s = ctx.staat();
    return JSON.stringify([school().id, s.scholen.map((x) => x.id), s.eigenCriteria, s.verborgen]);
  };

  function teken() {
    velden = [];
    tellers = [];
    vorm = bepaalVorm();
    const kiezer = tekenKiezer();
    const gegevens = tekenGegevens();
    const titel = el('h2', {});
    tellers.push(() => { titel.textContent = naam(); });
    const categorieen = m.zichtbareCategorieen(ctx.staat()).map((c) => {
      const teller = el('span', { class: 'teller' });
      tellers.push(() => { teller.textContent = telTekst(m.telIngevuld(ctx.staat(), school(), c.id)); });
      const eigenVelden = c.criteria.map(maakVeld);
      velden.push(...eigenVelden);
      return blok(c.id, c.naam, teller, c.hulp && el('p', { class: 'hint' }, c.hulp), eigenVelden.map((v) => v.node));
    });
    const beheer = tekenBeheer();
    werkTellersBij();
    const start = m.isNetOvergenomen(ctx.staat()) && el('div', { class: 'melding-start', id: 'start' },
      el('p', {}, el('strong', {}, 'Je scholen staan klaar.'), ' Tik op een onderwerp om te noteren wat je hoort op de infodag. Kies pas na je bezoek of een school overblijft. Met de terugknop van je browser ga je terug naar je vergelijking.'),
      el('p', {}, 'Bij "Vergelijken" zie je alles naast elkaar. Daar druk je ook een blad af om mee te nemen naar de infodag.'));
    const leeg = !m.heeftInhoud(ctx.staat()) && el('div', { class: 'melding-start', id: 'begin' },
      el('p', {}, el('strong', {}, 'Begin met de naam van een school.'), ' Daarna noteer je per onderwerp wat je hoort of ziet.'),
      el('p', {}, 'Nog geen scholen gevonden? ', el('a', { href: '/' }, 'Zoek ze eerst in je buurt'), ', vergelijk er minstens 2 en klik op "Verder in Schoolschrift". Dan staan de naam en het studieaanbod er al in.'));
    houder.replaceChildren(kiezer, el('div', { class: 'formulier' }, start || leeg || '', titel, gegevens, categorieen, beheer));
  }

  /* Na een wijziging in een ander tabblad: laat het veld waarin iemand bezig is met rust. */
  function ververs() {
    if (vorm !== bepaalVorm()) return ctx.teken();
    for (const v of velden) if (!v.node.contains(document.activeElement)) v.ververs();
    werkTellersBij();
  }

  /* Ook wat nog half in het formulier staat, moet weg bij 'Alles wissen'. */
  const maakFormulierLeeg = () => {
    formulier.reset();
    formulier.dispatchEvent(new Event('leeg'));
  };

  return { teken, ververs, maakFormulierLeeg };
}
