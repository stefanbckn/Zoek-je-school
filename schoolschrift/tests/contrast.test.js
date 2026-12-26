import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KLEUREN } from '../js/criteria.js';

// Schoolschrift neemt de kleuren van de site over (`--grond: var(--c-grond)`), dus lees ze samen.
const css = ['../../src/index.css', '../css/stijl.css'].map((pad) => readFileSync(new URL(pad, import.meta.url), 'utf8'));
/* Alle waarden uit de blokken met precies deze selector. */
const blok = (selector) => Object.assign({}, ...css.flatMap((bron) => bron.split('@media print')[0].split(`\n${selector} {`).slice(1)
  .map((deel) => Object.fromEntries([...deel.slice(0, deel.indexOf('}')).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((r) => [r[1], r[2]])))));
const vulIn = (k) => Object.fromEntries(Object.entries(k).map(([naam, w]) => [naam, k[/^var\(--([\w-]+)\)$/.exec(w)?.[1]] ?? w]));
const licht = blok(':root');
const donker = { ...licht, ...blok(':root[data-theme="dark"]') };
const thema = { licht: vulIn(licht), donker: vulIn(donker) };

test('het donkere thema is hetzelfde via het toestel als via de knop', () => {
  assert.deepEqual({ ...licht, ...blok('  :root:not([data-theme="light"])') }, donker);
});

const helderheid = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [helderheid(a), helderheid(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

for (const [naam, k] of Object.entries(thema)) {
  test(`contrast in het ${naam} thema haalt AA`, () => {
    const paren = [['op-accent', 'accent', 4.5], ['alle', 'alle-vlak', 4.5], ['enkel', 'enkel-vlak', 4.5]];
    for (const vlak of ['grond', 'vlak', 'vlak-zacht']) {
      for (const t of ['tekst', 'tekst-zacht', 'accent', 'fout']) paren.push([t, vlak, 4.5]);
      paren.push(['rand', vlak, 3]);
    }
    for (const { id } of KLEUREN) paren.push([`k-${id}`, `k-${id}-vlak`, 4.5]);
    for (const [a, b, min] of paren) {
      const c = contrast(k[a], k[b]);
      assert.ok(c >= min, `${a} op ${b}: ${c.toFixed(2)}`);
    }
  });
}
