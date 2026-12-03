import { docsCssValues } from '../../docs-css-values.generated';

export interface ValuePart {
  text: string;
  /** The CSS variable this piece names, when the piece is a var() reference */
  ref?: string;
}

/**
 * The value of a variable. Variables the page itself defines (theme colors, spacing, radius)
 * show the live value, so it follows light and dark mode and the design. The others show the
 * default read from the component styles: the fallback with the design off and the design on
 */
export function valueOfVariable(cssVar: string, foundation = false): string {
  // The server has a document but cannot compute styles
  if (typeof getComputedStyle !== 'undefined') {
    const live = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
    if (live) return live;
  }
  if (foundation) return '–';
  const entry = docsCssValues[cssVar];
  if (!entry) return '–';
  const off = entry.off?.join(' or ');
  const on = entry.on?.join(' or ');
  if (off && on) return `Design off: ${off} / Design on: ${on}`;
  return off ?? (on ? `Design on: ${on}` : '–');
}

const COLOR_NAME =
  /(color|bg|background|surface|border|ring|fill|stroke|primary|success|danger|warning)/i;
const NOT_COLOR =
  /(radius|space|size|height|width|gap|padding|margin|font|weight|duration|easing|z-index|opacity|offset|shadow|thickness|line)/i;

/** A CSS color for a value, to draw a swatch. A value that is not a color gives null */
export function colorOf(cssVar: string, value: string): string | null {
  if (!value || value === '–') return null;
  const first = value.match(/var\((--[\w-]+)/)?.[1];
  if (first && value.trim().startsWith('var(')) {
    return COLOR_NAME.test(first) && !NOT_COLOR.test(first) ? value.trim() : null;
  }
  if (value.includes('Design off:') || value.includes(' or ')) return null;
  if (NOT_COLOR.test(cssVar) && !COLOR_NAME.test(cssVar)) return null;
  const supported =
    typeof CSS !== 'undefined' && CSS.supports ? CSS.supports('color', value) : false;
  // A plain number or length is accepted by no color, so it never gets a swatch
  return supported && !/^[\d.]+(em|rem|px|%|ms|s)?$/.test(value) ? value : null;
}

/** Splits a value into plain text and the var(--name) references it holds. Reads as written */
export function partsOf(value: string): ValuePart[] {
  const parts: ValuePart[] = [];
  let last = 0;
  for (const match of value.matchAll(/var\((--[\w-]+)/g)) {
    const nameAt = (match.index ?? 0) + 4;
    if (nameAt > last) parts.push({ text: value.slice(last, nameAt) });
    parts.push({ text: match[1], ref: match[1] });
    last = nameAt + match[1].length;
  }
  if (last < value.length) parts.push({ text: value.slice(last) });
  return parts.length ? parts : [{ text: value }];
}
