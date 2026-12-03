import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const app = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../projects/documentation/src/app',
);

// These docs files draw their controls with dasar-ui components
const FILES = [
  'components/doc-example.component.ts',
  'components/doc-changelog.component.ts',
  'search/doc-search.component.ts',
  'pages/icon/icon-search.component.ts',
  'pages/table/examples/inline-edit/table-inline-edit.example.html',
  'pages/pin/examples/error/pin-error.example.html',
  'pages/breakpoint/examples/show-at/breakpoint-show-at.example.html',
];

for (const file of FILES) {
  test(`${file} holds no native control`, () => {
    const found = readFileSync(path.join(app, file), 'utf8').match(/<(button|input|select)[\s>]/g);
    assert.deepEqual(found, null);
  });
}
