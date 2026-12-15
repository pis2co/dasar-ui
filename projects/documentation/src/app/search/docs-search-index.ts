import { DOC_NAVIGATION } from '../layouts/doc-navigation';
import { docsSearchEntries, DocsSearchEntry } from '../docs-search.generated';
import { docsIconNames } from '../docs-icons.generated';
import { COMPONENT_CONFIG_DOCS, TOKEN_ROWS } from '../pages/theming/theming.data';

export type DocsSearchKind = DocsSearchEntry['k'];

/** The order of the groups in the results, and how each kind is named and drawn */
export const SEARCH_KINDS: { kind: DocsSearchKind; label: string; icon: string }[] = [
  { kind: 'page', label: 'Pages', icon: 'file-text' },
  { kind: 'example', label: 'Examples', icon: 'layout-list' },
  { kind: 'api', label: 'API', icon: 'braces' },
  { kind: 'type', label: 'Types', icon: 'braces' },
  { kind: 'config', label: 'Config', icon: 'settings' },
  { kind: 'variable', label: 'CSS variables', icon: 'variable' },
  { kind: 'icon', label: 'Icons', icon: 'puzzle' },
];

export interface SearchGroup {
  kind: DocsSearchKind;
  label: string;
  icon: string;
  entries: DocsSearchEntry[];
  total: number;
}

let cached: DocsSearchEntry[] | null = null;

/** Pages from the sidebar, the generated examples and API names, config keys, variables, icons */
export function buildIndex(): DocsSearchEntry[] {
  if (cached) return cached;
  const entries: DocsSearchEntry[] = [];
  for (const group of DOC_NAVIGATION) {
    for (const item of group.items) {
      entries.push({ k: 'page', l: item.label, c: group.title, r: item.route });
    }
  }
  entries.push(...docsSearchEntries);
  for (const [component, rows] of Object.entries(COMPONENT_CONFIG_DOCS)) {
    for (const row of rows) {
      entries.push({
        k: 'config',
        l: `components.${component}.${row.name}`,
        c: row.description,
        r: '/theming/component-config',
      });
    }
  }
  for (const row of TOKEN_ROWS) {
    entries.push({
      k: 'variable',
      l: row.cssVar,
      c: row.component,
      r: '/theming/css-variables',
    });
  }
  for (const name of docsIconNames) {
    entries.push({ k: 'icon', l: name, c: 'Icon', r: '/components/icon' });
  }
  cached = entries;
  return entries;
}

/** What the page reads from the address to prefill its own search, or to highlight a row */
export function targetOf(entry: DocsSearchEntry): {
  route: string;
  query: Record<string, string>;
  fragment?: string;
} {
  if (entry.k === 'icon' || entry.k === 'config' || entry.k === 'variable') {
    return { route: entry.r, query: { q: entry.l } };
  }
  if (entry.k === 'api') return { route: entry.r, query: { hl: entry.l } };
  return { route: entry.r, query: {}, fragment: entry.a };
}

const norm = (text: string): string => text.toLowerCase();

/**
 * Ranks a match: 0 the label is the text, 1 the label starts with it, 2 the label has it,
 * 3 only the context has it. A space in the text can stand for a dash in the label
 */
export function rank(entry: DocsSearchEntry, query: string): number {
  const dashed = query.replace(/\s+/g, '-');
  const label = norm(entry.l);
  if (label === query || label === dashed) return 0;
  if (label.startsWith(query) || label.startsWith(dashed)) return 1;
  if (label.includes(query) || label.includes(dashed)) return 2;
  if (norm(entry.c).includes(query)) return 3;
  return -1;
}

export function search(entries: DocsSearchEntry[], text: string): SearchGroup[] {
  const query = norm(text.trim());
  const groups: SearchGroup[] = [];
  for (const kind of SEARCH_KINDS) {
    const matches: { entry: DocsSearchEntry; score: number }[] = [];
    for (const entry of entries) {
      if (entry.k !== kind.kind) continue;
      const score = query ? rank(entry, query) : 0;
      if (score >= 0) matches.push({ entry, score });
    }
    if (!matches.length) continue;
    // With nothing typed the list keeps its own order, such as the order of the sidebar
    if (query) matches.sort((a, b) => a.score - b.score || a.entry.l.length - b.entry.l.length);
    groups.push({ ...kind, entries: matches.map((m) => m.entry), total: matches.length });
  }
  return groups;
}

/** The text split into the part that matched and the parts around it, for bold */
export function highlight(text: string, query: string): { t: string; m: boolean }[] {
  const q = norm(query.trim());
  if (!q) return [{ t: text, m: false }];
  const lower = norm(text);
  for (const needle of [q, q.replace(/\s+/g, '-')]) {
    const at = lower.indexOf(needle);
    if (at >= 0) {
      return [
        { t: text.slice(0, at), m: false },
        { t: text.slice(at, at + needle.length), m: true },
        { t: text.slice(at + needle.length), m: false },
      ].filter((part) => part.t);
    }
  }
  return [{ t: text, m: false }];
}
