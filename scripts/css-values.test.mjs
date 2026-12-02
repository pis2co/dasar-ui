import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readStyle } from './css-values.mjs';

const read = (css) =>
  Object.fromEntries([...readStyle(css)].map(([k, v]) => [k, { off: [...v.off], on: [...v.on] }]));

test('keeps a fallback as written', () => {
  const out = read('.a { height: var(--x-height, var(--dasar-space-10)); }');
  assert.deepEqual(out['--x-height'], { off: ['var(--dasar-space-10)'], on: [] });
});

test('reads nested var() and each fallback', () => {
  const out = read('.a { width: var(--a, var(--b, calc(1px + 2px))); }');
  assert.deepEqual(out['--a'], { off: ['var(--b, calc(1px + 2px))'], on: [] });
  assert.deepEqual(out['--b'], { off: ['calc(1px + 2px)'], on: [] });
});

test('puts a rule inside the design on block in the on list', () => {
  const out = read(`.a { padding: var(--p, 4px); }
    :where([data-dasar-design='on']) { .a { padding: var(--p, 8px); } }`);
  assert.deepEqual(out['--p'], { off: ['4px'], on: ['8px'] });
});

test('ignores a variable with no fallback and a generated name', () => {
  const out = read('.a { color: var(--plain); width: var(--x-#{$n}, 1px); }');
  assert.deepEqual(out, {});
});

test('joins a multi line fallback and skips comments', () => {
  const out = read(`/* var(--no, 1px) */
    .a {
      margin: var(
        --m,
        calc(var(--a) +
          2px)
      );
    }`);
  assert.deepEqual(out['--m'], { off: ['calc(var(--a) + 2px)'], on: [] });
});
