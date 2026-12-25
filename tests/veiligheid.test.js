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
  // Enkel een gewone link naar Zoek je school mag, want die haalt niets op tot je klikt.
  assert.doesNotMatch(html.replaceAll('<a href="https://zoekjeschool.be/">', ''), /https?:\/\//);
  assert.doesNotMatch(html, /\sstyle=|\son\w+=|<style|<script(?![^>]*\bsrc=)/);
  for (const f of readdirSync(new URL('css/', map))) assert.doesNotMatch(lees(`css/${f}`), /@import|url\((?!"\.\.\/fonts\/)/, f);
});

test('de strikte CSP staat in de pagina', () => {
  assert.ok(html.includes(`content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'"`));
});
