import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { MEETSCRIPT_CODE, MEETSCRIPT_URL } from '../../scripts/meetscript.ts';

const map = new URL('../', import.meta.url);
const lees = (pad) => readFileSync(new URL(pad, map), 'utf8');
const js = readdirSync(new URL('js/', map)).map((f) => [f, lees(`js/${f}`)]);
const html = lees('index.html');

test('geen enkel script zet HTML uit tekst op de pagina', () => {
  for (const [f, bron] of js) {
    assert.doesNotMatch(bron, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|DOMParser|setHTML/, f);
  }
});

test('geen eigen requests, cookies of inline code', () => {
  for (const [f, bron] of js) assert.doesNotMatch(bron, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie/, f);
  // Enkel dit mag: het tellen van bezoeken, en gewone links die niets ophalen tot je klikt.
  const mag = ['https://queue.simpleanalyticscdn.com;', 'https://scripts.simpleanalyticscdn.com;', `src="${MEETSCRIPT_URL}"`, '<a class="badge" href="https://www.simpleanalytics.com/?utm_source=schoolschrift.zoekjeschool.be&amp;utm_content=badge"',
    '<a href="https://zoekjeschool.be/">', '<a href="https://github.com/stefanbckn/Zoek-je-school">'];
  assert.doesNotMatch(mag.reduce((h, link) => h.replaceAll(link, ''), html), /https?:\/\//);
  assert.doesNotMatch(html, /\sstyle=|\son\w+=|<style|<script(?![^>]*\bsrc=)/);
  for (const f of readdirSync(new URL('css/', map))) assert.doesNotMatch(lees(`css/${f}`), /@import|url\((?!"\.\.\/fonts\/)/, f);
});

test('de strikte CSP staat in de pagina', () => {
  assert.ok(html.includes(`content="default-src 'none'; script-src 'self' https://scripts.simpleanalyticscdn.com; connect-src https://queue.simpleanalyticscdn.com; style-src 'self'; img-src 'self' https://queue.simpleanalyticscdn.com; font-src 'self'; base-uri 'none'; form-action 'none'"`));
});

test('het enige externe script is de vaste versie van het meetscript, met controlecode', () => {
  const extern = [...html.matchAll(/<script[^>]*src="https?:[^>]*>/g)].map((r) => r[0]);
  // Exact deze tag: elk extra attribuut (mode, detect-404, auto-collect ...) kan meer laten versturen.
  assert.deepEqual(extern, [`<script async src="${MEETSCRIPT_URL}" integrity="${MEETSCRIPT_CODE}" crossorigin="anonymous" data-ignore-metrics="querykeys">`]);
  // Hiermee zou het script knopteksten, eigen gegevens of het deel achter het # kunnen doorsturen.
  for (const [f, bron] of [...js, ['index.html', html]]) assert.doesNotMatch(bron, /simple-event|\bsa_\w+|data-mode/, f);
});
