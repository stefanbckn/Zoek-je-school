import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../js/model.js';
import { heeftVerschil, kiesPaar, lijstItems, maakGroepen, nietMeegeteld, totaleKost, wijzigPaar } from '../js/vergelijk.js';

/* Maakt een stand met een school per object met antwoorden. */
function met(...antwoorden) {
  return {
    ...m.legeStaat(),
    scholen: antwoorden.map((waarden, i) => ({ id: `s${i}`, naam: '', gemeente: '', website: '', kleur: 'blauw', waarden })),
  };
}
const crit = (staat, id) => m.alleCriteria(staat).find((c) => c.id === id);
const verschil = (id, ...w) => {
  const s = met(...w.map((x) => (x === undefined ? {} : { [id]: x })));
  return heeftVerschil(crit(s, id), s.scholen);
};
const rijen = (staat, opties = {}) => maakGroepen(staat, staat.scholen, opties).groepen.flatMap((g) => g.rijen);
const rij = (staat, id, opties) => rijen(staat, opties).find((r) => r.id === id);
const spatie = (t) => t.replace(/\u00a0/g, ' ');

test('hoofdletters, spaties en volgorde tellen niet als verschil', () => {
  assert.equal(verschil('gsm', 'In de kluis', ' in  de KLUIS '), false);
  assert.equal(verschil('pluspunten', ['Latijn', 'Sport'], ['sport ', 'latijn']), false);
  assert.equal(verschil('finaliteit', ['dubbel', 'doorstroom'], ['doorstroom', 'dubbel']), false);
  assert.equal(verschil('kost-boeken', 0, 0), false);
  assert.equal(verschil('laptop-nodig', false, false), false);
});

test('echte verschillen, ook tussen 0 en leeg en tussen nee en leeg', () => {
  assert.equal(verschil('gsm', 'a', 'b'), true);
  assert.equal(verschil('pluspunten', ['a'], ['a', 'b']), true);
  assert.equal(verschil('pluspunten', ['a', 'b'], ['a b']), true);
  assert.equal(verschil('kost-boeken', 0, undefined), true);
  assert.equal(verschil('laptop-nodig', false, undefined), true);
  assert.equal(verschil('gsm', undefined, undefined), true);
  assert.equal(verschil('gsm', 'a', 'a', 'a', 'b'), true);
  assert.equal(verschil('gsm', 'a', 'a', 'a', undefined), true);
  assert.equal(verschil('gsm', 'a', 'a', 'a', 'a'), false);
});

test('met een school valt er niets te vergelijken: alles blijft staan', () => {
  assert.equal(verschil('gsm', 'a'), true);
});

test('lijsten: gedeeld door alle scholen of enkel hier', () => {
  const s = met({ pluspunten: ['Latijn', 'Sport'] }, { pluspunten: ['latijn', 'Kunst'] }, { pluspunten: ['Latijn', 'Kunst'] });
  const c = crit(s, 'pluspunten');
  assert.deepEqual(lijstItems(c, s.scholen, 0), [{ tekst: 'Latijn', label: 'alle' }, { tekst: 'Sport', label: 'enkel' }]);
  assert.deepEqual(lijstItems(c, s.scholen, 1), [{ tekst: 'latijn', label: 'alle' }, { tekst: 'Kunst', label: null }]);
});

test('lijsten: geen label zolang een andere school leeg is, of bij een school', () => {
  let s = met({ finaliteit: ['doorstroom'] }, { finaliteit: ['doorstroom'] }, {});
  assert.deepEqual(lijstItems(crit(s, 'finaliteit'), s.scholen, 0), [{ tekst: 'Doorstroom (verder studeren)', label: null }]);
  s = met({ finaliteit: ['doorstroom'] });
  assert.deepEqual(lijstItems(crit(s, 'finaliteit'), s.scholen, 0), [{ tekst: 'Doorstroom (verder studeren)', label: null }]);
});

const VOL = { 'kost-boeken': 0.1, 'kost-laptop': 0.2, 'kost-uitstappen': 100, 'kost-kledij': 0, 'kost-andere': 50 };

test('totale kost: volledig, onvolledig en leeg', () => {
  const s = met(VOL, { 'kost-boeken': 200, 'laptop-prijs': 900, 'uitstappen-prijs': 400 }, { 'laptop-prijs': 900 }, { 'kost-boeken': 0 });
  const t = s.scholen.map((x) => totaleKost(s, x));
  assert.deepEqual(t[0], { status: 'volledig', totaal: 150.3, ontbreekt: [] });
  assert.equal(t[1].status, 'onvolledig');
  assert.equal(t[1].totaal, 200);
  assert.deepEqual(t[1].ontbreekt, ['Laptop per jaar', 'Uitstappen per jaar', 'Kledij', 'Andere kosten']);
  assert.equal(t[2].status, 'leeg');
  assert.deepEqual([t[3].status, t[3].totaal], ['onvolledig', 0]);
});

test('totale kost: eigen bedragen enkel met teltMee, verborgen criteria nooit', () => {
  let s = met(VOL);
  s = m.voegCriteriumToe(s, { label: 'Bus', categorie: 'bereikbaarheid', type: 'bedrag', teltMee: true }).staat;
  s = m.voegCriteriumToe(s, { label: 'Fiets', categorie: 'bereikbaarheid', type: 'bedrag' }).staat;
  assert.deepEqual(totaleKost(s, s.scholen[0]).ontbreekt, ['Bus']);
  assert.deepEqual(nietMeegeteld(s), ['Prijs van de laptop', 'Prijs van de uitstappen', 'Fiets']);
  s = m.zetWaarde(s, 's0', s.eigenCriteria[0].id, 10);
  s = m.zetWaarde(s, 's0', s.eigenCriteria[1].id, 999);
  assert.equal(totaleKost(s, s.scholen[0]).totaal, 160.3);
  s = m.wissel(s, 'verborgen', 'kost-uitstappen');
  assert.equal(totaleKost(s, s.scholen[0]).totaal, 60.3);
  for (const id of ['kost-boeken', 'kost-laptop', 'kost-kledij', 'kost-andere', s.eigenCriteria[0].id]) s = m.wissel(s, 'verborgen', id);
  assert.equal(totaleKost(s, s.scholen[0]), null);
  assert.equal(rij(s, 'totaal'), undefined);
});

test('de rij met het totaal', () => {
  const s = met(VOL, { 'kost-boeken': 200 }, {});
  const r = rij(s, 'totaal');
  assert.equal(spatie(r.cellen[0].tekst), '€ 150,30');
  assert.deepEqual(r.cellen[2], { leeg: true });
  assert.equal(spatie(r.cellen[1].tekst), 'minstens € 200');
  assert.equal(r.cellen[1].ontbreekt.length, 4);
  const kosten = maakGroepen(s, s.scholen).groepen.find((g) => g.id === 'kosten');
  assert.equal(kosten.rijen.at(-1).id, 'totaal');
});

test('een gelijk maar onvolledig totaal blijft staan bij enkel verschillen', () => {
  const half = { 'kost-boeken': 200 };
  assert.ok(rij(met(half, half), 'totaal', { enkelVerschillen: true }));
  assert.equal(rij(met(VOL, VOL), 'totaal', { enkelVerschillen: true }), undefined);
});

test('lege velden worden nooit 0 of nee', () => {
  const s = met({ 'laptop-nodig': false, 'kost-boeken': 0 }, {});
  assert.deepEqual(rij(s, 'laptop-nodig').cellen, [{ tekst: 'Nee' }, { leeg: true }]);
  assert.equal(spatie(rij(s, 'kost-boeken').cellen[0].tekst), '€ 0');
  assert.deepEqual(rij(s, 'kost-boeken').cellen[1], { leeg: true });
});

test('enkel verschillen telt wat verborgen is en laat lege groepen weg', () => {
  const s = met({ gsm: 'a', beginuur: '08:25' }, { gsm: 'A', beginuur: '08:30' });
  const r = maakGroepen(s, s.scholen, { enkelVerschillen: true });
  assert.equal(r.weggelaten, 1);
  assert.equal(rij(s, 'gsm', { enkelVerschillen: true }), undefined);
  assert.ok(rij(s, 'beginuur', { enkelVerschillen: true }));
  assert.ok(r.groepen.every((g) => g.rijen.length));
});

test('belangrijke rijen bovenaan, zonder dubbels', () => {
  let s = met({}, {});
  s = m.wissel(m.wissel(s, 'belangrijk', 'route'), 'belangrijk', 'gsm');
  const { groepen } = maakGroepen(s, s.scholen, { belangrijkBoven: true });
  assert.deepEqual(groepen[0].rijen.map((r) => r.id), ['gsm', 'route']);
  const ids = groepen.flatMap((g) => g.rijen.map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, rijen(s).length);
  assert.equal(rij(s, 'gsm').belangrijk, true);
  assert.notEqual(maakGroepen(s, s.scholen).groepen[0].id, 'belangrijk');
});

test('verborgen criteria staan niet in de vergelijking', () => {
  const s = m.wissel(met({ gsm: 'a' }, {}), 'verborgen', 'gsm');
  assert.equal(rij(s, 'gsm'), undefined);
});

test('op een smal scherm: altijd twee verschillende scholen', () => {
  const s = ['a', 'b', 'c'].map((id) => ({ id }));
  assert.deepEqual(kiesPaar(s, []), ['a', 'b']);
  assert.deepEqual(kiesPaar(s, ['c', 'weg']), ['c', 'a']);
  assert.deepEqual(kiesPaar(s, ['b', 'b']), ['b', 'a']);
  assert.deepEqual(kiesPaar(s.slice(0, 1), ['b']), ['a']);
  assert.deepEqual(wijzigPaar(['a', 'b'], 0, 'c'), ['c', 'b']);
  assert.deepEqual(wijzigPaar(['a', 'b'], 0, 'b'), ['b', 'a']);
});
