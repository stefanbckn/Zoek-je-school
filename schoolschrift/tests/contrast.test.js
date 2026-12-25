import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KLEUREN } from '../js/criteria.js';

const css = readFileSync(new URL('../css/stijl.css', import.meta.url), 'utf8');
const lees = (tekst) => Object.fromEntries([...tekst.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((r) => [r[1], r[2]]));
const [voor, na] = css.split('@media (prefers-color-scheme: dark)');
const thema = { licht: lees(voor), donker: lees(na) };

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
    const paren = [['op-accent', 'accent', 4.5], ['kop-tekst', 'kop', 4.5], ['signaal', 'kop', 4.5], ['alle', 'alle-vlak', 4.5], ['enkel', 'enkel-vlak', 4.5]];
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
