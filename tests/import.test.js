import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../js/model.js';
import { controleerImport, exporteer, MAX_IMPORT } from '../js/opslag.js';

/* Een stand met elk type antwoord. */
function volleStand() {
  let s = m.voegSchoolToe(m.voegSchoolToe(m.legeStaat()));
  s = m.voegCriteriumToe(s, { label: 'Zwembad <b>', categorie: 'sfeer', type: 'keuze', opties: ['Ja', 'Nee'] }).staat;
  s = m.voegCriteriumToe(s, { label: 'Bus', categorie: 'kosten', type: 'bedrag', teltMee: true }).staat;
  const w = {
    gsm: '<img src=x onerror=alert(1)>\n"regel 2"', afstand: 3.5, 'kost-boeken': 0, beginuur: '08:25', opendeurdag: '2027-03-14',
    'laptop-nodig': false, 'laptop-systeem': 'huren', finaliteit: ['doorstroom', 'dubbel'], pluspunten: ['Latijn', 'é'], 'score-kind': 5,
    [s.eigenCriteria[0].id]: 'o2', [s.eigenCriteria[1].id]: 12.5,
  };
  s = m.wijzigSchool(m.wijzigSchool(s, s.scholen[0].id, 'naam', 'Linde'), s.scholen[0].id, 'website', 'javascript:alert(1)');
  for (const [id, x] of Object.entries(w)) s = m.zetWaarde(s, s.scholen[0].id, id, x);
  return m.wissel(m.wissel(s, 'belangrijk', 'gsm'), 'verborgen', 'zorg');
}
const verander = (fn) => {
  const s = JSON.parse(JSON.stringify(volleStand()));
  fn(s);
  return controleerImport(JSON.stringify(s));
};

test('export en import geven precies hetzelfde', () => {
  const s = volleStand();
  assert.deepEqual(controleerImport(exporteer(s)), { ok: true, staat: s, weggelaten: [] });
  assert.equal(controleerImport(`\uFEFF${exporteer(s)}`).ok, true);
});

test('foute bestanden worden geweigerd met uitleg', () => {
  for (const t of ['', 'hallo', '[]', 'null', '42', '{}', '{"versie":1}', '{"versie":"1"}', '{"versie":1,"scholen":[]}', '['.repeat(200000)]) {
    const r = controleerImport(t);
    assert.equal(r.ok, false, t.slice(0, 30));
    assert.ok(r.fouten.length && r.fouten.every((f) => f.length > 10));
  }
  assert.match(controleerImport('{"versie":99}').fouten[0], /nieuwere versie/);
  assert.match(controleerImport(' '.repeat(MAX_IMPORT + 1)).fouten[0], /te groot/);
});

test('te veel scholen of dubbele ids', () => {
  assert.match(verander((s) => s.scholen.push({ ...s.scholen[0], id: 'vijf' })).fouten[0], /5 scholen/);
  assert.equal(verander((s) => { s.scholen[1].id = s.scholen[0].id; }).ok, false);
  assert.equal(verander((s) => { s.eigenCriteria[1].id = s.eigenCriteria[0].id; }).ok, false);
  assert.equal(verander((s) => { s.eigenCriteria[0].id = 'gsm'; }).ok, false);
  assert.equal(verander((s) => { s.eigenCriteria[0].id = 'totaal'; }).ok, false);
});

const BESCHADIGD = ['Dit bestand is beschadigd of komt niet van Schoolschrift. Kies een andere kopie.'];

test('een antwoord dat niet past, valt weg en wordt gemeld, de rest blijft', () => {
  const fout = {
    gsm: 5, afstand: '3', 'kost-boeken': -1, beginuur: '8u', opendeurdag: '2027-13-01', 'laptop-nodig': 'nee',
    'laptop-systeem': 3, finaliteit: 'dubbel', pluspunten: [1], 'score-kind': 6, 'score-ouders': 2.5, zorg: null,
    platform: 'x'.repeat(m.MAX_TEKST + 1), minpunten: { a: 1 },
  };
  for (const [id, w] of Object.entries(fout)) {
    const r = verander((s) => { s.scholen[0].waarden[id] = w; s.scholen[0].waarden.woensdag = 'blijft'; });
    assert.equal(r.ok, true, id);
    assert.equal(id in r.staat.scholen[0].waarden, false, id);
    assert.equal(r.staat.scholen[0].waarden.woensdag, 'blijft');
    assert.equal(r.weggelaten.length, 1);
    assert.match(r.weggelaten[0], /^Linde: het antwoord bij ".+" klopt niet\.$/);
  }
});

test('fouten in de structuur weigeren het hele bestand', () => {
  for (const fn of [
    (s) => { s.eigenCriteria[0].type = 'html'; },
    (s) => { s.eigenCriteria[0].opties = []; },
    (s) => { s.eigenCriteria[1].teltMee = 'ja'; },
    (s) => { s.scholen[0].naam = 5; },
    (s) => { s.scholen[0].waarden = []; },
    (s) => { delete s.belangrijk; },
  ]) assert.deepEqual(verander(fn).fouten, BESCHADIGD);
  assert.match(verander((s) => { s.scholen[0].naam = 'x'.repeat(201); }).fouten[0], /te lang/);
  assert.match(verander((s) => { s.eigenCriteria[0].label = 'x'.repeat(101); }).fouten[0], /te lang/);
});

test('foutteksten bevatten geen technische woorden', () => {
  for (const t of ['', 'hallo', '[]', '{}', '{"versie":1}', '{"versie":1,"scholen":[]}']) {
    assert.deepEqual(controleerImport(t).fouten, BESCHADIGD, t);
  }
});

test('onbekende velden vallen weg en worden gemeld', () => {
  const r = verander((s) => {
    s.extra = 1;
    s.scholen[0].telefoon = '09';
    s.scholen[0].waarden.onbekend = 'x';
    s.scholen[0].waarden['laptop-systeem'] = 'leasen';
    s.scholen[0].waarden.finaliteit = ['doorstroom', 'iets'];
    s.scholen[1].kleur = 'red;x';
    s.eigenCriteria[0].onclick = 'x';
    s.verborgen.push('weg');
  });
  assert.equal(r.ok, true);
  assert.deepEqual(r.weggelaten, [
    'Linde: een keuze bij "Hoe kom je aan de laptop?" kennen we niet.',
    'Linde: een keuze bij "Finaliteit" kennen we niet.',
    'School B: de kleur kennen we niet. De school krijgt een andere kleur.',
    'Een deel van het bestand kennen we niet. Dat nemen we niet over.',
  ]);
  assert.equal('extra' in r.staat, false);
  assert.equal('telefoon' in r.staat.scholen[0], false);
  assert.equal('onbekend' in r.staat.scholen[0].waarden, false);
  assert.equal('laptop-systeem' in r.staat.scholen[0].waarden, false);
  assert.deepEqual(r.staat.scholen[0].waarden.finaliteit, ['doorstroom']);
  assert.equal(m.schoolKleur(r.staat.scholen[1]), r.staat.scholen[1].kleur);
  assert.equal('onclick' in r.staat.eigenCriteria[0], false);
  assert.deepEqual(r.staat.verborgen, ['zorg']);
});

test('gevaarlijke namen worden geweigerd', () => {
  const basis = exporteer(volleStand());
  for (const t of [
    basis.replace('"waarden": {', '"waarden": {"__proto__": {"vuil": 1},'),
    basis.replace('"waarden": {', '"waarden": {"constructor": "x",'),
    basis.replace('{', '{"prototype": 1,'),
  ]) {
    assert.notEqual(t, basis);
    assert.equal(controleerImport(t).ok, false);
  }
  for (const id of ['__proto__', 'constructor', 'prototype', 'a b', '"><b>', '']) {
    assert.equal(verander((s) => { s.scholen[0].id = id; }).ok, false, id);
    assert.equal(verander((s) => { s.eigenCriteria[0].id = id; }).ok, false, id);
    assert.equal(verander((s) => { s.eigenCriteria[0].opties[0].id = id; }).ok, false, id);
  }
  assert.equal({}.vuil, undefined);
});
