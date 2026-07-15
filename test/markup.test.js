import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('page has essential metadata and landmark structure', () => {
  assert.match(html, /<title>Signal Sieve/);
  assert.match(html, /name="description"/);
  assert.match(html, /<main>/);
  assert.match(html, /<footer>/);
});

test('interactive fields have explicit labels and buttons declare types', () => {
  for (const id of ['task', 'context']) assert.match(html, new RegExp(`<label for="${id}">`));
  const buttons = [...html.matchAll(/<button\b([^>]*)>/g)];
  assert.ok(buttons.length >= 2);
  for (const [, attributes] of buttons) assert.match(attributes, /type="button"/);
});

test('dynamic results announce updates without interrupting the user', () => {
  assert.match(html, /class="results-panel panel" aria-live="polite"/);
});
