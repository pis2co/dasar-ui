// Reads the default value of every CSS variable that a component style reads with a fallback.
// A variable is read as var(--name, fallback). The fallback is kept as written. A rule inside a
// block for the new design (the data-dasar-design='on' selector) goes to the design on list
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const clean = (text) => text.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();

/** Splits the inside of var(...) at the first comma that is not inside a nested bracket */
function splitVar(inner) {
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) return [inner.slice(0, i).trim(), inner.slice(i + 1)];
  }
  return [inner.trim(), null];
}

/** Records every var(--name, fallback) in a piece of a declaration, nested ones included */
function scanDeclaration(text, onDesign, into) {
  let from = 0;
  for (;;) {
    const start = text.indexOf('var(', from);
    if (start === -1) return;
    let depth = 0;
    let end = -1;
    for (let i = start + 3; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')') {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end === -1) return;
    const [name, fallback] = splitVar(text.slice(start + 4, end));
    if (/^--[\w-]+$/.test(name) && fallback !== null) {
      const entry = into.get(name) ?? { off: new Set(), on: new Set() };
      entry[onDesign ? 'on' : 'off'].add(clean(fallback));
      into.set(name, entry);
      scanDeclaration(fallback, onDesign, into);
    }
    from = end + 1;
  }
}

/** Walks one style file. It tracks the selectors that wrap the current declaration */
export function readStyle(source, into = new Map()) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const stack = [];
  let buffer = '';
  for (const char of text) {
    if (char === '{') {
      stack.push(buffer);
      buffer = '';
    } else if (char === '}') {
      stack.pop();
      buffer = '';
    } else if (char === ';') {
      const onDesign = stack.some((selector) => /data-dasar-design=['"]on['"]/.test(selector));
      scanDeclaration(buffer, onDesign, into);
      buffer = '';
    } else buffer += char;
  }
  return into;
}

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}

/** Variables read with a fallback in the library styles, as { name: { off, on } } */
export function readLibraryValues(libDir) {
  const into = new Map();
  for (const file of files(libDir).filter((f) => f.endsWith('.scss'))) {
    readStyle(readFileSync(file, 'utf8'), into);
  }
  const result = {};
  for (const [name, { off, on }] of [...into].sort(([a], [b]) => a.localeCompare(b))) {
    const entry = {};
    if (off.size) entry.off = [...off];
    // A design on list that only repeats the design off values adds nothing
    const extra = [...on].filter((v) => !off.has(v));
    if (extra.length) entry.on = extra;
    result[name] = entry;
  }
  return result;
}

/** The new design variables (--dasar-ds-*) that the library styles define, sorted */
export function readDesignDefinitions(libDir) {
  const names = new Set();
  for (const file of files(libDir).filter((f) => f.endsWith('.scss'))) {
    for (const match of readFileSync(file, 'utf8').matchAll(/^\s*(--dasar-ds-[\w-]+)\s*:/gm)) {
      names.add(match[1]);
    }
  }
  return [...names].sort();
}
