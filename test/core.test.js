import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeContext, buildExport, estimateTokens, extractTerms, splitContext, summarize } from '../src/core.js';

test('extractTerms removes filler words and duplicates', () => {
  assert.deepEqual(extractTerms('Diagnose the checkout checkout timeout after release'), ['diagnose', 'checkout', 'timeout', 'release']);
});

test('splitContext prefers paragraph boundaries', () => {
  assert.deepEqual(splitContext('First block\n\nSecond block'), ['First block', 'Second block']);
  assert.deepEqual(splitContext(''), []);
});

test('estimateTokens produces a stable local estimate', () => {
  assert.equal(estimateTokens('12345678'), 2);
  assert.equal(estimateTokens(''), 1);
});

test('analysis elevates task matches and demotes diagnostic noise', () => {
  const blocks = analyzeContext(
    'Diagnose checkout timeout',
    'Goal: diagnose the checkout timeout error.\n\nDEBUG boot complete\nTRACE feature loaded\n===================='
  );
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].lane, 'keep');
  assert.equal(blocks[1].lane, 'evict');
  assert.ok(blocks[0].score > blocks[1].score);
});

test('summarize and export respect manual lane changes', () => {
  const blocks = [
    { lane: 'keep', tokens: 10, text: 'Keep me' },
    { lane: 'cache', tokens: 20, text: 'Cache me' },
    { lane: 'evict', tokens: 10, text: 'Drop me' }
  ];
  assert.deepEqual(summarize(blocks), {
    lanes: { keep: 1, cache: 1, evict: 1 },
    tokens: { all: 40, keep: 10 },
    reduction: 75
  });
  const output = buildExport('Fix it', blocks);
  assert.match(output, /Keep me/);
  assert.doesNotMatch(output, /Cache me|Drop me/);
});
