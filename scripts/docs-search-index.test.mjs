import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleId, readApi, readExamples, readPages } from './docs-search-index.mjs';

test('reads the sidebar pages and skips commented ones', () => {
  const pages = readPages(`
    title: 'Basic',
    items: [
      { label: 'Button', route: '/components/button' },
      // { label: 'Toggle', route: '/components/toggle' },
      { label: 'Ripple', route: '/components/ripple', exact: true },
    ]`);
  assert.deepEqual(pages, [
    { label: 'Button', route: '/components/button', group: 'Basic' },
    { label: 'Ripple', route: '/components/ripple', group: 'Basic' },
  ]);
});

test('reads example titles from the doc example cards', () => {
  const html = `<doc-example-component [codes]="[{ label: 'HTML', value: a }]" title="Basic Usage">
    </doc-example-component>
    <doc-example-component title="Radius &amp; Spacing"></doc-example-component>`;
  assert.deepEqual(readExamples(html), ['Basic Usage', 'Radius &amp; Spacing']);
});

test('makes the same anchor id as the docs layout', () => {
  assert.equal(exampleId('Form with all inputs'), 'example-form-with-all-inputs');
  assert.equal(exampleId('Closable & Extra Header'), 'example-closable-extra-header');
});

test('reads API names and types with any quote', () => {
  const rows = readApi(`{ name: 'size', type: "'sm' | 'md'", defaultValue: 'md' },
    { name: 'label', type: 'string', description: 'x' },
    { name: 'tick', type: \`number\` }`);
  assert.deepEqual(rows, [
    { name: 'size', type: "'sm' | 'md'" },
    { name: 'label', type: 'string' },
    { name: 'tick', type: 'number' },
  ]);
});
