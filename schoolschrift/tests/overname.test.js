import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../js/model.js';
import { controleerImport, exporteer } from '../js/opslag.js';
import { bekijkOvername, isOvername, leesOvername, neemOver } from '../js/overname.js';

const school = (extra = {}) => ({
  naam: 'Sint-Één', adres: 'Dorpstraat 1', gemeente: 'Testdorp', website: 'https://www.voorbeeld.be', aanbod: '2026-2027',
  r1: ['1ste leerjaar A'], r2: ['Latijn ASO', 'latijn aso'], r3: [], fin: ['doorstroom'], leerlingen: 640, telling: '2024-2025', ...extra,
});
const link = (data) => `#scholen=${Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)).toString('base64url')}`;
const lees = (...scholen) => leesOvername(link({ v: 1, scholen })).scholen;

/* Dezelfde tekst staat in src/lib/schoolschrift.test.ts bij Zoek je school: zo lopen de twee niet uiteen. */
export const AFSPRAAK = '#scholen=eyJ2IjoxLCJzY2hvbGVuIjpbeyJuYWFtIjoiU2Nob29sIMOpw6luIiwiYWRyZXMiOiJEb3Jwc3RyYWF0IDEiLCJnZW1lZW50ZSI6IlRlc3Rkb3JwIiwid2Vic2l0ZSI6Imh0dHBzOi8vd3d3LnZvb3JiZWVsZC5iZSIsImFhbmJvZCI6IjIwMjYtMjAyNyIsInIxIjpbIjFzdGUgbGVlcmphYXIgQSJdLCJyMiI6WyJMYXRpam4gQVNPIl0sInIzIjpbXSwiZmluIjpbImRvb3JzdHJvb20iXSwibGVlcmxpbmdlbiI6NjQwLCJ0ZWxsaW5nIjoiMjAyNC0yMDI1In1dfQ';

test('een link zoals Zoek je school ze maakt', () => {
  assert.equal(isOvername(AFSPRAAK), true);
  assert.deepEqual(leesOvername(AFSPRAAK), { ok: true, scholen: [{
    naam: 'School één', gemeente: 'Testdorp', website: 'https://www.voorbeeld.be',
    waarden: { 'richtingen-1': ['1ste leerjaar A'], 'richtingen-2': ['Latijn ASO'], finaliteit: ['doorstroom'], leerlingen: 640 },
    herkomst: { adres: 'Dorpstraat 1', velden: { 'richtingen-1': '2026-2027', 'richtingen-2': '2026-2027', finaliteit: '2026-2027', leerlingen: '2024-2025' } },
  }] });
});

/* Versie 2, met reisgegevens. Ook deze staat in src/lib/schoolschrift.test.ts. */
const AFSPRAAK_REIS = '#scholen=eyJ2IjoyLCJzY2hvbGVuIjpbeyJuYWFtIjoiU2Nob29sIMOpw6luIiwiYWRyZXMiOiJEb3Jwc3RyYWF0IDEiLCJnZW1lZW50ZSI6IlRlc3Rkb3JwIiwid2Vic2l0ZSI6Imh0dHBzOi8vd3d3LnZvb3JiZWVsZC5iZSIsImFhbmJvZCI6IjIwMjYtMjAyNyIsInIxIjpbIjFzdGUgbGVlcmphYXIgQSJdLCJyMiI6WyJMYXRpam4gQVNPIl0sInIzIjpbXSwiZmluIjpbImRvb3JzdHJvb20iXSwibGVlcmxpbmdlbiI6NjQwLCJ0ZWxsaW5nIjoiMjAyNC0yMDI1IiwiYWZzdGFuZCI6Mi4zLCJmaWV0cyI6MTQsIm92IjpudWxsfV19';
const leesReis = (...scholen) => leesOvername(link({ v: 2, scholen })).scholen;
const reis = { afstand: 2.3, fiets: 14, ov: 25 };

test('een link met reisgegevens vult de afstand en de bekende reistijden in', () => {
  const r = leesOvername(AFSPRAAK_REIS);
  assert.equal(r.ok, true);
  const [s] = r.scholen;
  assert.equal(s.waarden.afstand, 2.3);
  assert.equal(s.waarden['reistijd-fiets'], 14);
  assert.equal('reistijd-ov' in s.waarden, false);
  assert.equal('reistijd-ov' in s.herkomst.velden, false);
  assert.equal(s.waarden.leerlingen, 640);
});

test('0 km is een afstand, en versie 1 kent geen reisgegevens', () => {
  assert.equal(leesReis(school({ ...reis, afstand: 0 }))[0].waarden.afstand, 0);
  assert.equal('afstand' in lees(school(reis))[0].waarden, false);
});

test('foute reisgegevens weigeren de hele link', () => {
  for (const fout of [{ afstand: '2' }, { afstand: -1 }, { afstand: 2.345 }, { fiets: [14] }, { ov: true }]) {
    assert.equal(leesOvername(link({ v: 2, scholen: [school({ ...reis, ...fout })] })).ok, false, JSON.stringify(fout));
  }
});

test('bij reisgegevens staat dat ze berekend zijn, ook na een kopie', () => {
  const s = neemOver(m.legeStaat(), leesReis(school(reis), school({ ...reis, naam: 'Twee' }))).staat;
  const terug = controleerImport(exporteer(s));
  assert.deepEqual(terug, { ok: true, staat: s, weggelaten: [] });
  for (const { scholen: [een] } of [s, terug.staat]) {
    assert.equal(m.herkomstTekst(een, 'afstand'), 'Van Zoek je school, automatisch berekend in vogelvlucht');
    assert.equal(m.herkomstTekst(een, 'reistijd-fiets'), 'Van Zoek je school, automatisch berekend');
    assert.equal(m.herkomstTekst(een, 'reistijd-ov'), 'Van Zoek je school, automatisch berekend om tegen 8.30 uur aan te komen');
    assert.equal(m.herkomstTekst(een, 'leerlingen'), 'Van Zoek je school, schooljaar 2024-2025');
  }
});

test('een eigen afstand of reistijd blijft staan', () => {
  let s = neemOver(m.legeStaat(), lees(school())).staat;
  const { id } = s.scholen[0];
  s = m.zetWaarde(m.zetWaarde(s, id, 'afstand', 4), id, 'reistijd-fiets', 0);
  const [na] = neemOver(s, leesReis(school(reis))).staat.scholen;
  assert.equal(na.waarden.afstand, 4);
  assert.equal(na.waarden['reistijd-fiets'], 0);
  assert.equal(na.waarden['reistijd-ov'], 25);
  assert.equal(m.herkomstTekst(na, 'afstand'), null);
  assert.notEqual(m.herkomstTekst(na, 'reistijd-ov'), null);
});

test('dubbele richtingen vallen samen', () => assert.deepEqual(lees(school())[0].waarden['richtingen-2'], ['Latijn ASO']));

test('een andere hash is geen overname', () => {
  for (const h of ['', '#inhoud', '#bewaren', '#scholen']) assert.equal(isOvername(h), false);
});

test('een kapotte of aangepaste link neemt niets over', () => {
  const stuk = [
    '#scholen=', '#scholen=%%%', '#scholen=abc', AFSPRAAK.slice(0, -40), link('null'), link('[]'), link({ v: 1 }), link({ v: '1', scholen: [school()] }),
    link({ v: 1, scholen: [] }), link({ v: 1, scholen: Array(5).fill(school()) }), link({ v: 1, scholen: [school(), null] }),
    `#scholen=${'A'.repeat(200000)}`,
  ];
  const fouteVelden = { naam: ' ', adres: 5, gemeente: null, website: 'x'.repeat(501), aanbod: 'nu', telling: 2024, r1: 'A', r2: [1], r3: ['x'.repeat(201)], fin: ['winnaar'], leerlingen: -1 };
  for (const [k, w] of Object.entries(fouteVelden)) stuk.push(link({ v: 1, scholen: [school(), school({ [k]: w })] }));
  for (const h of stuk) {
    const r = leesOvername(h);
    assert.equal(r.ok, false, h.slice(0, 60));
    assert.match(r.fout, /Verder in Schoolschrift/);
  }
  assert.match(leesOvername(link({ v: 3 })).fout, /oudere versie/);
});

test('onbekende velden komen niet mee', () => {
  const [s] = lees(school({ thuis: 'Geheimstraat 3', id: 'x', __proto__: { a: 1 } }));
  assert.deepEqual(Object.keys(s).sort(), ['gemeente', 'herkomst', 'naam', 'waarden', 'website']);
});

test('lege scholen maken plaats, met een eigen kleur en id', () => {
  const begin = m.legeStaat();
  const r = neemOver(begin, lees(school(), school({ naam: 'Twee' }), school({ naam: 'Drie' })));
  assert.deepEqual(r.staat.scholen.map((s) => s.naam), ['Sint-Één', 'Twee', 'Drie']);
  assert.equal(new Set(r.staat.scholen.map((s) => s.kleur)).size, 3);
  assert.equal(r.eersteId, begin.scholen[0].id);
  assert.equal(begin.scholen[0].naam, '');
});

test('eigen antwoorden blijven, enkel wat leeg is wordt aangevuld', () => {
  let s = m.wijzigSchool(m.legeStaat(), 'x', 'naam', '');
  const id = s.scholen[0].id;
  s = m.wijzigSchool(m.wijzigSchool(s, id, 'naam', 'sint-één '), id, 'gemeente', 'Testdorp');
  s = m.zetWaarde(m.zetWaarde(s, id, 'leerlingen', 1), id, 'gsm', 'In de kluis');
  const r = neemOver(s, lees(school()));
  const na = r.staat.scholen[0];
  assert.equal(r.staat.scholen.length, 2);
  assert.equal(na.naam, 'sint-één ');
  assert.equal(na.waarden.leerlingen, 1);
  assert.equal(na.waarden.gsm, 'In de kluis');
  assert.deepEqual(na.waarden['richtingen-2'], ['Latijn ASO']);
  assert.equal(m.herkomstTekst(na, 'leerlingen'), null);
  assert.equal(m.herkomstTekst(na, 'richtingen-2'), 'Van Zoek je school, schooljaar 2026-2027');
  assert.deepEqual(neemOver(r.staat, lees(school())).staat, r.staat);
});

test('dezelfde naam op een ander adres is een andere school', () => {
  const r = neemOver(m.legeStaat(), lees(school(), school({ adres: 'Kerkstraat 9' })));
  assert.equal(r.staat.scholen.length, 2);
  assert.deepEqual(r.staat.scholen.map((s) => s.herkomst.adres), ['Dorpstraat 1', 'Kerkstraat 9']);
});

test('nooit meer dan vier scholen, en niets verdwijnt', () => {
  const vol = neemOver(m.legeStaat(), lees(...['A', 'B', 'C'].map((naam) => school({ naam })))).staat;
  const nieuw = lees(school({ naam: 'B' }), school({ naam: 'D' }), school({ naam: 'E' }));
  assert.deepEqual(bekijkOvername(vol, nieuw).scholen.map((x) => x.bestaat), [true, false, false]);
  assert.equal(bekijkOvername(vol, nieuw).vrij, 1);
  const r = neemOver(vol, nieuw);
  assert.deepEqual(r.staat.scholen.map((s) => s.naam), ['A', 'B', 'C', 'D']);
  assert.deepEqual(r.geweigerd.map((s) => s.naam), ['E']);
});

test('wie een overgenomen antwoord aanpast, maakt het zijn eigen antwoord', () => {
  const s = neemOver(m.legeStaat(), lees(school())).staat;
  const na = m.zetWaarde(s, s.scholen[0].id, 'leerlingen', 700);
  assert.equal(m.herkomstTekst(na.scholen[0], 'leerlingen'), null);
  assert.notEqual(m.herkomstTekst(na.scholen[0], 'finaliteit'), null);
});

test('de herkomst overleeft een kopie, en rommel erin niet', () => {
  const s = neemOver(m.legeStaat(), lees(school(), school({ naam: 'Twee' }))).staat;
  assert.deepEqual(controleerImport(exporteer(s)), { ok: true, staat: s, weggelaten: [] });
  for (const herkomst of [5, null, [], { adres: 3, velden: 'x' }, { adres: '', velden: { leerlingen: '<b>', gsm: '2026-2027' } }]) {
    const kopie = structuredClone(s);
    kopie.scholen[0].herkomst = herkomst;
    const r = controleerImport(JSON.stringify(kopie));
    assert.equal(r.ok, true);
    assert.deepEqual(r.staat.scholen[0].herkomst, { adres: '', velden: {} });
    assert.equal(m.herkomstTekst(kopie.scholen[0], 'leerlingen'), null);
  }
});

test('een school valt pas af als kind en ouders dat allebei kiezen', () => {
  let s = m.legeStaat();
  const { id } = s.scholen[0];
  assert.equal(m.valtAf(s, s.scholen[0]), false);
  s = m.zetWaarde(s, id, 'keuze-kind', 'valt-af');
  assert.equal(m.valtAf(s, s.scholen[0]), false);
  assert.deepEqual(m.keuzes(s, s.scholen[0]).map((k) => `${k.wie}: ${k.label}`), ['Kind: valt af', 'Ouders: nog niet gekozen']);
  assert.equal(m.valtAf(m.wissel(s, 'verborgen', 'keuze-ouders'), s.scholen[0]), true);
  s = m.zetWaarde(s, id, 'keuze-ouders', 'valt-af');
  assert.equal(m.valtAf(s, s.scholen[0]), true);
  s = m.zetWaarde(s, id, 'keuze-ouders', 'twijfel');
  assert.equal(m.valtAf(s, s.scholen[0]), false);
});

test('een andere naam of gemeente haalt het overgenomen adres weg, een spatie niet', () => {
  const s = neemOver(m.legeStaat(), lees(school())).staat;
  const { id, naam } = s.scholen[0];
  assert.equal(m.schoolPlaats(s.scholen[0]), 'Dorpstraat 1, Testdorp');
  assert.equal(m.schoolPlaats(m.wijzigSchool(s, id, 'naam', `${naam} `).scholen[0]), 'Dorpstraat 1, Testdorp');
  assert.equal(m.schoolPlaats(m.wijzigSchool(s, id, 'gemeente', 'Elders').scholen[0]), 'Elders');
  const na = m.wijzigSchool(s, id, 'naam', 'Andere school').scholen[0];
  assert.equal(m.schoolPlaats(na), 'Testdorp');
  assert.notEqual(m.herkomstTekst(na, 'leerlingen'), null);
});

test('de uitleg na het overnemen verdwijnt zodra het gezin iets invult', () => {
  assert.equal(m.isNetOvergenomen(m.legeStaat()), false);
  const s = neemOver(m.legeStaat(), lees(school())).staat;
  assert.equal(m.isNetOvergenomen(s), true);
  assert.equal(m.isNetOvergenomen(m.zetWaarde(s, s.scholen[0].id, 'gsm', 'In de kluis')), false);
});
