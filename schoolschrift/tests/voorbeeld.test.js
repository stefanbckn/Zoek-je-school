import { test } from 'node:test';
import assert from 'node:assert/strict';
import { telIngevuld } from '../js/model.js';
import { controleerImport, exporteer } from '../js/opslag.js';
import { totaleKost } from '../js/vergelijk.js';
import { maakVoorbeeld } from '../js/voorbeeld.js';

test('het voorbeeld is geldig volgens dezelfde controle als een import', () => {
  const v = maakVoorbeeld();
  assert.deepEqual(controleerImport(exporteer(v)), { ok: true, staat: v, weggelaten: [] });
});

test('de scholen zijn duidelijk verzonnen en niet allemaal volledig', () => {
  const v = maakVoorbeeld();
  for (const s of v.scholen) assert.match(s.naam, /verzonnen/i);
  for (const s of v.scholen) assert.equal(s.website, '');
  const { ingevuld, totaal } = telIngevuld(v, v.scholen[2]);
  assert.ok(ingevuld > 5 && ingevuld < totaal);
  assert.deepEqual(new Set(v.scholen.map((s) => totaleKost(v, s).status)), new Set(['volledig', 'onvolledig']));
});
