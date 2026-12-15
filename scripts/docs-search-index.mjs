// Builds the static part of the docs search: example titles and API property names, per page.
// Pages, icons, CSS variables and config keys come from data the app already holds
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** The same id the docs layout gives an example card, so the search can scroll to it */
export function exampleId(title) {
  return (
    'example-' +
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}

/** Reads the page list of the sidebar from the navigation source, skipping commented lines */
export function readPages(navigationSource) {
  const pages = [];
  let group = '';
  for (const line of navigationSource.split('\n')) {
    if (line.trim().startsWith('//')) continue;
    const title = line.match(/^\s*title: '([^']+)'/);
    if (title) group = title[1];
    const item = line.match(/\{ label: '([^']+)', route: '([^']+)'/);
    if (item) pages.push({ label: item[1], route: item[2], group });
  }
  return pages;
}

export function readExamples(html) {
  const titles = [];
  for (const tag of html.matchAll(/<doc-example-component[\s\S]*?>/g)) {
    const title = tag[0].match(/\stitle="([^"]+)"/);
    if (title) titles.push(title[1]);
  }
  return titles;
}

export function readApi(source) {
  const rows = [];
  const pattern = /name:\s*'([^']+)',\s*type:\s*(?:'([^']*)'|"([^"]*)"|`([^`]*)`)/g;
  for (const match of source.matchAll(pattern)) {
    rows.push({ name: match[1], type: match[2] ?? match[3] ?? match[4] ?? '' });
  }
  return rows;
}

/** Entries as { k: kind, l: label, c: context, r: route, a: anchor } */
export function buildEntries(appDir, navigationSource, models = []) {
  const entries = [];
  const pagesDir = path.join(appDir, 'pages');
  for (const page of readPages(navigationSource)) {
    const dir = page.route === '/theming' ? 'theming' : page.route.split('/').pop();
    if (!page.route.startsWith('/components/') && page.route !== '/theming') continue;
    const html = path.join(pagesDir, dir, `${dir}.page.html`);
    const source = path.join(pagesDir, dir, `${dir}.page.ts`);
    if (existsSync(html)) {
      for (const title of readExamples(readFileSync(html, 'utf8'))) {
        entries.push({ k: 'example', l: title, c: page.label, r: page.route, a: exampleId(title) });
      }
    }
    if (page.route.startsWith('/components/') && existsSync(source)) {
      const seen = new Set();
      for (const row of readApi(readFileSync(source, 'utf8'))) {
        if (seen.has(row.name)) continue;
        seen.add(row.name);
        entries.push({ k: 'api', l: row.name, c: `${page.label} · ${row.type}`, r: page.route });
      }
    }
  }
  for (const model of models) {
    entries.push({ k: 'type', l: model.name, c: `Models, ${model.group}`, r: '/data/models', a: model.name });
  }
  return entries;
}
