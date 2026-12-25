import { test } from 'node:test';
import assert from 'node:assert/strict';
import { legeStaat, zetWaarde, wijzigSchool } from '../js/model.js';
import { maakOpslag, migreer, ontleed, SLEUTEL } from '../js/opslag.js';

function nepStorage(begin = {}) {
  const d = new Map(Object.entries(begin));
  return {
    d,
    getItem: (k) => (d.has(k) ? d.get(k) : null),
    setItem: (k, v) => void d.set(k, String(v)),
    removeItem: (k) => void d.delete(k),
  };
}
const gevuld = () => {
  const s = legeStaat();
  return zetWaarde(wijzigSchool(s, s.scholen[0].id, 'naam', 'Linde'), s.scholen[0].id, 'kost-boeken', 0);
};

test('bewaren en opnieuw laden geeft hetzelfde', () => {
  const st = nepStorage();
  assert.equal(maakOpslag(() => st).laad().status, 'leeg');
  const s = gevuld();
  assert.equal(maakOpslag(() => st).bewaar(s).ok, true);
  assert.deepEqual(maakOpslag(() => st).laad(), { status: 'ok', staat: s });
});

test('de proef bij het laden laat niets achter', () => {
  const st = nepStorage();
  maakOpslag(() => st).laad();
  assert.equal(st.d.size, 0);
});

test('geblokkeerde opslag crasht niet en wordt gemeld', () => {
  const o = maakOpslag(() => { throw new Error('SecurityError'); });
  assert.equal(o.laad().status, 'onbeschikbaar');
  assert.deepEqual(o.bewaar(legeStaat()), { ok: false, reden: 'onbeschikbaar' });
  assert.equal(o.wis().ok, false);
});

test('lezen lukt maar schrijven niet: gegevens komen mee met een melding', () => {
  const s = gevuld();
  const st = nepStorage({ [SLEUTEL]: JSON.stringify(s) });
  st.setItem = () => { throw Object.assign(new Error('vol'), { name: 'QuotaExceededError' }); };
  const o = maakOpslag(() => st);
  assert.deepEqual(o.laad(), { status: 'ok', staat: s, schrijffout: 'vol' });
  assert.deepEqual(o.bewaar(s), { ok: false, reden: 'vol' });
});

for (const [naam, tekst, status] of [
  ['kapotte JSON', '{"versie":1', 'onleesbaar'],
  ['geen scholen', '{"versie":1}', 'onleesbaar'],
  ['null', 'null', 'onleesbaar'],
  ['geen versie', '{"scholen":[]}', 'onleesbaar'],
  ['te nieuwe versie', '{"versie":99,"iets":true}', 'te-nieuw'],
]) {
  test(`${naam} wordt nooit overschreven`, () => {
    const st = nepStorage({ [SLEUTEL]: tekst });
    const o = maakOpslag(() => st);
    const r = o.laad();
    assert.equal(r.status, status);
    assert.equal(r.tekst, tekst);
    assert.deepEqual(o.bewaar(gevuld()), { ok: false, reden: 'geblokkeerd' });
    assert.equal(st.getItem(SLEUTEL), tekst);
    o.geefVrij();
    assert.equal(o.bewaar(gevuld()).ok, true);
    assert.notEqual(st.getItem(SLEUTEL), tekst);
  });
}

test('een ander tabblad zet nieuwere gegevens neer: niet overschrijven', () => {
  const st = nepStorage();
  const o = maakOpslag(() => st);
  o.laad();
  o.bewaar(gevuld());
  st.setItem(SLEUTEL, '{"versie":99}');
  assert.equal(o.bewaar(gevuld()).reden, 'geblokkeerd');
  assert.equal(st.getItem(SLEUTEL), '{"versie":99}');
});

test('wijziging uit een ander tabblad wordt herkend en overgenomen', () => {
  const st = nepStorage();
  const a = maakOpslag(() => st);
  a.laad();
  a.bewaar(legeStaat());
  assert.equal(a.gewijzigdElders(), null);
  const s = gevuld();
  maakOpslag(() => st).bewaar(s);
  assert.deepEqual(a.gewijzigdElders(), { status: 'ok', staat: s });
  assert.equal(a.gewijzigdElders(), null);
  st.removeItem(SLEUTEL);
  assert.equal(a.gewijzigdElders().status, 'leeg');
});

test('gegevens bij een verdwenen criterium blijven bewaard bij het laden', () => {
  const s = gevuld();
  s.scholen[0].waarden['oud-criterium'] = 'iets';
  assert.equal(ontleed(JSON.stringify(s)).staat.scholen[0].waarden['oud-criterium'], 'iets');
});

test('migraties lopen stap voor stap', () => {
  const stappen = { 1: (d) => ({ ...d, a: 1 }), 2: (d) => ({ ...d, b: d.a + 1 }) };
  assert.deepEqual(migreer({ versie: 1 }, 3, stappen), { versie: 3, a: 1, b: 2 });
  assert.throws(() => migreer({ versie: 1 }, 3, { 1: (d) => d }));
});
