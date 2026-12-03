import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const app = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../projects/documentation/src/app',
);
const read = (file) => readFileSync(path.join(app, file), 'utf8');

// Hand made cards and badges that a dasar-ui component draws instead
const GONE = {
  'components/doc-note.component.ts': [/<article class="note"/, /<span class="note-scope"/],
  'components/doc-changelog.component.ts': [
    /<article class="cl-card"/,
    /<span class="cl-latest"/,
    /<span class="cl-chip-count"/,
  ],
  'components/doc-guide.component.ts': [/<div class="guide-body"/, /<span class="guide-flag"/],
  'components/doc-example.component.ts': [/<div class="code-lang-badge"/],
  'search/doc-search.component.ts': [/<span class="ds-row-kind"/, /<span class="ds-group-count"/],
  'pages/introduction/introduction.page.ts': [
    /<li>v\{\{ version \}\}<\/li>/,
    /<a class="pill" [^>]*>\{\{/,
    /<li class="feature">\s*<span/,
  ],
};

for (const [file, patterns] of Object.entries(GONE)) {
  test(`${file} draws its cards and badges with dasar-ui`, () => {
    const text = read(file);
    for (const pattern of patterns) assert.equal(pattern.test(text), false, String(pattern));
    assert.match(text, /<dasar-(card|chip)/);
  });
}

test('no docs page draws a callout by hand', () => {
  const pages = readdirSync(path.join(app, 'pages'), { recursive: true }).filter((file) =>
    String(file).endsWith('.page.html'),
  );
  const found = pages.filter((file) => /<div\s+callout/.test(read(`pages/${file}`)));
  assert.deepEqual(found, []);
});

// The guide sources may hold Windows line endings, which hid the step numbers
test('the guide reads markdown with either line ending', () => {
  assert.ok(read('components/doc-guide.component.ts').includes('source.split(/\\r?\\n/)'));
});
