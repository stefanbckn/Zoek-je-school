import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { MEETSCRIPT_CODE, MEETSCRIPT_URL, SCHRIFT_CSP } from '../../scripts/meetscript.ts';

const map = new URL('../', import.meta.url);
const lees = (pad) => readFileSync(new URL(pad, map), 'utf8');
const js = readdirSync(new URL('js/', map)).map((f) => [f, lees(`js/${f}`)]);
const html = lees('index.html');

test('geen enkel script zet HTML uit tekst op de pagina', () => {
  for (const [f, bron] of js) {
    assert.doesNotMatch(bron, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|DOMParser|setHTML/, f);
  }
});

test('geen eigen requests, cookies, plaatjes, scripts of inline code', () => {
  for (const [f, bron] of js) {
    assert.doesNotMatch(bron, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie|new Image|['"](img|script|iframe)['"]|simpleanalytics/, f);
  }
  assert.doesNotMatch(html, /\sstyle=|\son\w+=|<style|<script(?![^>]*\bsrc=)|(src|srcset)="https?:/);
  for (const f of readdirSync(new URL('css/', map))) assert.doesNotMatch(lees(`css/${f}`).replace('@import "../../src/index.css";', ''), /@import|url\(/, f);
});

test('van buitenaf mag enkel het vastgezette meetscript, op de hele site', () => {
  assert.match(MEETSCRIPT_CODE, /^sha512-/);
  const site = /Content-Security-Policy = "([^"]+)"/.exec(lees('../netlify.toml'))[1];
  for (const csp of [site, SCHRIFT_CSP]) {
    assert.equal(csp.split('; ').find((r) => r.startsWith('script-src')), `script-src 'self' ${MEETSCRIPT_URL}`);
  }
  // Schoolschrift mag enkel het telbericht versturen, anders dan de rest van de site.
  assert.ok(SCHRIFT_CSP.startsWith("default-src 'none'; "));
  assert.ok(SCHRIFT_CSP.includes('; connect-src https://queue.simpleanalyticscdn.com; '));
});

test('niets laat het meetscript meer versturen dan het bezoek', () => {
  // Hiermee zou het script knopteksten, eigen gegevens of het deel achter het # kunnen doorsturen.
  for (const [f, bron] of [...js, ['index.html', html], ['vite.config.ts', lees('../vite.config.ts')]]) assert.doesNotMatch(bron, /simple-event|\bsa_\w+|data-mode/, f);
});
