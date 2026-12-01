/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { compileString } from 'sass';
import * as theme from './theme';
import { currentStyleVariables, currentThemeExports } from './current-variables.fixture';

// Compile the real stylesheet so Sass interpolation is checked too
const css = compileString(readFileSync('projects/dasar-ui/src/lib/styles/theme.scss', 'utf8')).css;
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

function variables(selector: string): Record<string, string> {
  const values: Record<string, string> = {};
  const normalizeSelector = (value: string) => value.trim().replace(/['"]/g, '');
  for (const rule of Array.from(sheet.cssRules)) {
    if (!(rule instanceof CSSStyleRule)) continue;
    const selectors = rule.selectorText.split(',').map(normalizeSelector);
    if (!selectors.includes(normalizeSelector(selector))) continue;
    for (const name of Array.from(rule.style)) {
      if (name.startsWith('--dasar-')) values[name] = rule.style.getPropertyValue(name).trim();
    }
  }
  return values;
}

describe('current theme compatibility', () => {
  for (const [selector, expected] of Object.entries(currentStyleVariables)) {
    it(`preserves every recorded variable under ${selector}`, () => {
      const actual = variables(selector);
      for (const [name, value] of Object.entries(expected)) {
        expect(actual[name], `${selector} ${name} must retain its current value`).toBe(value);
      }
    });
  }

  it('preserves every recorded theme.ts export value while allowing additions', () => {
    expect(theme).toMatchObject(currentThemeExports);
  });
});
