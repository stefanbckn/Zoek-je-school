import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIEEN, KLEUREN } from '../js/criteria.js';
import * as m from '../js/model.js';

const crit = (id) => CATEGORIEEN.flatMap((c) => c.criteria).find((c) => c.id === id);

test('de configuratie klopt: unieke ids, gekende types, opties waar nodig', () => {
  const alle = CATEGORIEEN.flatMap((c) => c.criteria);
  assert.equal(new Set(alle.map((c) => c.id)).size, alle.length);
  for (const c of alle) {
    assert.ok(m.isVeiligId(c.id), c.id);
    assert.ok(m.TYPES.some((t) => t.id === c.type), c.id);
    assert.equal(Array.isArray(c.opties), m.heeftOpties(c.type), c.id);
  }
});

test('begint met twee lege scholen in een verschillende kleur', () => {
  const s = m.legeStaat();
  assert.equal(s.versie, 1);
  assert.equal(s.scholen.length, 2);
  assert.notEqual(s.scholen[0].kleur, s.scholen[1].kleur);
  assert.notEqual(s.scholen[0].id, s.scholen[1].id);
  assert.deepEqual(s.scholen[0].waarden, {});
});

test('maximaal vier en minimaal een school', () => {
  let s = m.legeStaat();
  for (let i = 0; i < 5; i++) s = m.voegSchoolToe(s);
  assert.equal(s.scholen.length, 4);
  assert.equal(new Set(s.scholen.map((x) => x.kleur)).size, 4);
  for (let i = 0; i < 6; i++) s = m.verwijderSchool(s, s.scholen[0].id);
  assert.equal(s.scholen.length, 1);
});

test('scholen wisselen van plaats en stoppen aan de rand', () => {
  const s = m.legeStaat();
  const [a, b] = s.scholen.map((x) => x.id);
  assert.deepEqual(m.verplaatsSchool(s, a, 1).scholen.map((x) => x.id), [b, a]);
  assert.deepEqual(m.verplaatsSchool(s, a, -1).scholen.map((x) => x.id), [a, b]);
  assert.deepEqual(s.scholen.map((x) => x.id), [a, b]);
});

test('naam van een school valt terug op de letter', () => {
  assert.equal(m.schoolNaam({ naam: '  ' }, 2), 'School C');
  assert.equal(m.schoolNaam({ naam: ' Linde ' }, 0), 'Linde');
});

test('leeg wist de sleutel, 0 en false blijven', () => {
  let s = m.legeStaat();
  const id = s.scholen[0].id;
  s = m.zetWaarde(s, id, 'kost-boeken', 0);
  s = m.zetWaarde(s, id, 'laptop-nodig', false);
  s = m.zetWaarde(s, id, 'gsm', 'in de kluis');
  assert.deepEqual(s.scholen[0].waarden, { 'kost-boeken': 0, 'laptop-nodig': false, gsm: 'in de kluis' });
  assert.equal(m.telIngevuld(s, s.scholen[0]).ingevuld, 3);
  s = m.zetWaarde(s, id, 'gsm', '   ');
  s = m.zetWaarde(s, id, 'kost-boeken', undefined);
  s = m.zetWaarde(s, id, 'pluspunten', []);
  assert.deepEqual(Object.keys(s.scholen[0].waarden), ['laptop-nodig']);
});

test('bedragen en getallen met komma, punt en duizendtallen', () => {
  const lees = (t, c = 'kost-boeken') => m.leesInvoer(crit(c), t);
  for (const [t, w] of [['12,50', 12.5], ['12.50', 12.5], ['€ 380', 380], ['1.250', 1250], ['1.250,75', 1250.75],
    ['1 250', 1250], ['0', 0], ['0,5', 0.5], [' 7 ', 7]]) {
    assert.deepEqual(lees(t), { ok: true, waarde: w }, t);
  }
  assert.deepEqual(lees(''), { ok: true, waarde: undefined });
  for (const t of ['abc', '-5', '12 50', '1,234', '12,', '1e5', '0.125', '99999999999', 'Infinity', '1,2,3']) {
    const r = lees(t);
    assert.equal(r.ok, false, t);
    assert.ok(r.fout.length > 5);
  }
});

test('invoer en weergave zijn elkaars omgekeerde', () => {
  for (const w of [0, 0.5, 12.5, 1250, 1250.75]) {
    assert.equal(m.leesInvoer(crit('kost-boeken'), m.naarInvoer(crit('kost-boeken'), w)).waarde, w);
    assert.equal(m.leesInvoer(crit('afstand'), m.naarInvoer(crit('afstand'), w)).waarde, w);
  }
});

test('tijd, datum en lange tekst worden gecontroleerd', () => {
  assert.equal(m.leesInvoer(crit('beginuur'), '08:25').waarde, '08:25');
  assert.equal(m.leesInvoer(crit('beginuur'), '25:00').ok, false);
  assert.equal(m.leesInvoer(crit('opendeurdag'), '2028-02-29').waarde, '2028-02-29');
  assert.equal(m.leesInvoer(crit('opendeurdag'), '2027-02-29').ok, false);
  assert.equal(m.leesInvoer(crit('opendeurdag'), '0002-03-01').ok, false);
  assert.equal(m.leesInvoer(crit('gsm'), 'x'.repeat(m.MAX_TEKST + 1)).ok, false);
});

test('een opgeslagen waarde van het verkeerde type telt als leeg', () => {
  const school = { waarden: { beginuur: 5, finaliteit: ['bestaat-niet'], 'score-kind': 6 } };
  for (const id of Object.keys(school.waarden)) assert.equal(m.antwoord(school, crit(id)), undefined, id);
  assert.equal(m.antwoord({ waarden: {} }, { id: 'constructor', type: 'tekst' }), undefined);
});

test('verborgen criteria tellen niet mee en houden hun antwoord', () => {
  let s = m.legeStaat();
  const id = s.scholen[0].id;
  s = m.zetWaarde(s, id, 'beginuur', '08:25');
  const voor = m.telIngevuld(s, s.scholen[0], 'schooldag');
  assert.deepEqual(voor, { ingevuld: 1, totaal: 6 });
  s = m.wissel(s, 'verborgen', 'beginuur');
  assert.deepEqual(m.telIngevuld(s, s.scholen[0], 'schooldag'), { ingevuld: 0, totaal: 5 });
  assert.equal(s.scholen[0].waarden.beginuur, '08:25');
  s = m.wissel(s, 'verborgen', 'beginuur');
  assert.deepEqual(s.verborgen, []);
});

test('eigen criteria toevoegen en verwijderen', () => {
  let s = m.legeStaat();
  assert.equal(m.voegCriteriumToe(s, { label: ' ', categorie: 'sfeer', type: 'tekst' }).ok, false);
  assert.equal(m.voegCriteriumToe(s, { label: 'X', categorie: 'sfeer', type: 'keuze', opties: ['een'] }).ok, false);
  const r = m.voegCriteriumToe(s, { label: 'Zwembad', categorie: 'sfeer', type: 'keuze', opties: ['Ja', ' ja', '', 'Misschien'] });
  assert.equal(r.ok, true);
  s = r.staat;
  const c = s.eigenCriteria[0];
  assert.deepEqual(c.opties.map((o) => o.label), ['Ja', 'Misschien']);
  assert.ok(m.alleCategorieen(s).find((k) => k.id === 'sfeer').criteria.some((x) => x.id === c.id));
  s = m.zetWaarde(s, s.scholen[0].id, c.id, c.opties[0].id);
  s = m.wissel(m.wissel(s, 'belangrijk', c.id), 'verborgen', c.id);
  s = m.verwijderCriterium(s, c.id);
  assert.deepEqual([s.eigenCriteria, s.belangrijk, s.verborgen, s.scholen[0].waarden], [[], [], [], {}]);
});

test('teltMee enkel bij een bedrag', () => {
  const s = m.legeStaat();
  assert.equal(m.voegCriteriumToe(s, { label: 'Bus', categorie: 'kosten', type: 'bedrag', teltMee: true }).staat.eigenCriteria[0].teltMee, true);
  assert.equal('teltMee' in m.voegCriteriumToe(s, { label: 'Bus', categorie: 'kosten', type: 'tekst', teltMee: true }).staat.eigenCriteria[0], false);
});

test('een eigen criterium in een verdwenen categorie blijft zichtbaar', () => {
  const s = { ...m.legeStaat(), eigenCriteria: [{ id: 'eigen-1', categorie: 'weg', label: 'Oud', type: 'tekst' }] };
  assert.equal(m.alleCategorieen(s).at(-1).criteria[0].label, 'Oud');
});

test('tags: opkuisen en dubbels weigeren', () => {
  assert.deepEqual(m.voegTagToe(['Latijn'], '  Moderne   talen '), { ok: true, tags: ['Latijn', 'Moderne talen'] });
  assert.equal(m.voegTagToe(['Latijn'], 'latijn ').ok, false);
  assert.equal(m.voegTagToe([], 'x'.repeat(m.MAX_TAG + 1)).ok, false);
});

test('enkel http en https worden een link', () => {
  assert.equal(m.veiligeLink('https://school.example/a'), 'https://school.example/a');
  assert.equal(m.veiligeLink('www.school.example'), 'https://www.school.example/');
  for (const t of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'ftp://a.be',
    'https://bank.be@slecht.be', '//slecht.be', 'geen idee', '', undefined, 'https://']) {
    assert.equal(m.veiligeLink(t), null, String(t));
  }
});

test('waarden in gewone taal', () => {
  const t = (id, w) => m.toonWaarde(crit(id), w).replace(/\u00a0/g, ' ');
  assert.equal(t('kost-boeken', 12.5), '€ 12,50');
  assert.equal(t('kost-boeken', 0), '€ 0');
  assert.equal(t('afstand', 3.5), '3,5 km');
  assert.equal(t('laptop-nodig', false), 'Nee');
  assert.equal(t('opendeurdag', '2027-03-14'), '14 maart 2027');
  assert.equal(t('score-kind', 4), '4 op 5');
  assert.equal(t('laptop-systeem', 'huren'), 'Huren');
  assert.equal(t('finaliteit', ['dubbel', 'doorstroom']), 'Doorstroom (verder studeren), Dubbel (verder studeren of werken)');
});

test('kleuren hebben een naam', () => {
  assert.ok(KLEUREN.length >= m.MAX_SCHOLEN && KLEUREN.every((k) => k.label));
});

test('ook enkel verborgen of belangrijke criteria zijn inhoud die verloren kan gaan', () => {
  const s = m.legeStaat();
  assert.equal(m.heeftInhoud(s), false);
  assert.equal(m.heeftInhoud(m.wissel(s, 'verborgen', 'gsm')), true);
  assert.equal(m.heeftInhoud(m.wissel(s, 'belangrijk', 'gsm')), true);
});

test('na verwijderen kom je bij de school ervoor, ook als er elders al scholen weg zijn', () => {
  const s = { scholen: [{ id: 'a' }, { id: 'b' }] };
  assert.equal(m.schoolNaVerwijderen(s, 0).id, 'a');
  assert.equal(m.schoolNaVerwijderen(s, 1).id, 'a');
  assert.equal(m.schoolNaVerwijderen(s, 2).id, 'b');
  assert.equal(m.schoolNaVerwijderen(s, 3).id, 'b');
});
