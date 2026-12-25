import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const map = new URL('../', import.meta.url);
const lees = (pad) => readFileSync(new URL(pad, map), 'utf8');
const js = readdirSync(new URL('js/', map)).map((f) => [f, lees(`js/${f}`)]);
const html = lees('index.html');

test('geen enkel script zet HTML uit tekst op de pagina', () => {
  for (const [f, bron] of js) {
    assert.doesNotMatch(bron, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|DOMParser|setHTML/, f);
  }
});

test('geen externe requests, cookies of inline code', () => {
  for (const [f, bron] of js) assert.doesNotMatch(bron, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie/, f);
  // Enkel deze gewone links mogen, want die halen niets op tot je klikt.
  const mag = ["img-src 'self' https://queue.simpleanalyticscdn.com;", '<a class="badge" href="https://www.simpleanalytics.com/?utm_source=schoolschrift.zoekjeschool.be&amp;utm_content=badge"',
    '<a href="https://zoekjeschool.be/">', '<a href="https://github.com/stefanbckn/Zoek-je-school">'];
  assert.doesNotMatch(mag.reduce((h, link) => h.replaceAll(link, ''), html), /https?:\/\//);
  assert.doesNotMatch(html, /\sstyle=|\son\w+=|<style|<script(?![^>]*\bsrc=)/);
  for (const f of readdirSync(new URL('css/', map))) assert.doesNotMatch(lees(`css/${f}`), /@import|url\((?!"\.\.\/fonts\/)/, f);
});

test('de strikte CSP staat in de pagina', () => {
  assert.ok(html.includes(`content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' https://queue.simpleanalyticscdn.com; font-src 'self'; base-uri 'none'; form-action 'none'"`));
});

test('enkel een plaatje met een vast adres telt mee, en enkel op de echte site', async () => {
  // Buiten teller.js mag geen enkel script een plaatje of een adres van een ander maken.
  for (const [f, bron] of js) if (f !== 'teller.js') assert.doesNotMatch(bron, /new Image|createElement\('img'|simpleanalytics/, f);
  const { tel, TELADRES } = await import('../js/teller.js');
  assert.equal(TELADRES, 'https://queue.simpleanalyticscdn.com/noscript.gif?hostname=schoolschrift.zoekjeschool.be&path=%2F');
  const geladen = [];
  globalThis.Image = class { set src(adres) { geladen.push(adres); } };
  try {
    tel('127.0.0.1');
    tel('deploy-preview-1--schoolschrift.netlify.app');
    assert.deepEqual(geladen, []);
    tel('schoolschrift.zoekjeschool.be');
    assert.deepEqual(geladen, [TELADRES]);
  } finally {
    delete globalThis.Image;
  }
});
