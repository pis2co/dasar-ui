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

const shared: Record<string, string> = {};
function steps(group: string, values: Record<string, string>) {
  for (const [step, value] of Object.entries(values)) shared[`--dasar-ds-${group}-${step}`] = value;
}
steps('space', {
  4: '0.25rem',
  8: '0.5rem',
  16: '1rem',
  24: '1.5rem',
  32: '2rem',
  48: '3rem',
  64: '4rem',
});
steps('radius', {
  0: '0',
  4: '0.25rem',
  8: '0.5rem',
  12: '0.75rem',
  16: '1rem',
  24: '1.5rem',
  32: '2rem',
  full: '9999px',
});
steps('font-size', {
  12: '0.75rem',
  14: '0.875rem',
  16: '1rem',
  20: '1.25rem',
  24: '1.5rem',
  32: '2rem',
  48: '3rem',
});
steps('line-height', {
  12: '1.125rem',
  14: '1.25rem',
  16: '1.5rem',
  20: '1.75rem',
  24: '2rem',
  32: '2.5rem',
  48: '3.5rem',
});
Object.assign(shared, {
  '--dasar-ds-duration-150': '150ms',
  '--dasar-ds-duration-250': '250ms',
  '--dasar-ds-easing': 'cubic-bezier(0.2, 0, 0, 1)',
  '--dasar-ds-target-min': 'max(2.1875rem, 35px)',
  '--dasar-ds-focus-ring-width': '2px',
  '--dasar-ds-focus-ring-offset': '2px',
});

function modeTokens(dark: boolean): Record<string, string> {
  const colors = dark
    ? ['#60a5fa', '#d1d5db', '#93c5fd', '#34d399', '#fca5a5', '#fbbf24', '#9ca3af']
    : ['#2563eb', '#4b5563', '#1b4d8e', '#047857', '#b91c1c', '#b45309', '#6b7280'];
  const names = [
    'focus-ring-color',
    'text-secondary-color',
    'text-primary-accent-color',
    'text-success-color',
    'text-danger-color',
    'text-warning-color',
    'control-border-color',
  ];
  const values = Object.fromEntries(
    names.map((name, index) => [`--dasar-ds-${name}`, colors[index]]),
  );
  const rgb = dark ? '0 0 0' : '17 24 39';
  const opacity = dark ? ['0.4', '0.5', '0.6'] : ['0.12', '0.14', '0.2'];
  ['0 1px 3px', '0 4px 8px -2px', '0 12px 28px -6px'].forEach((shape, index) => {
    values[`--dasar-ds-elevation-${index + 1}`] = `${shape} rgb(${rgb} / ${opacity[index]})`;
  });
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

describe('approved design tokens', () => {
  it('defines every shared token at :root', () => {
    const actual = variables(':root');
    for (const [name, value] of Object.entries(shared)) {
      expect(actual[name], `Missing or incorrect shared design token ${name}`).toBe(value);
    }
  });

  for (const selector of [':root', "[data-theme='light']", "[data-theme='dark']"]) {
    it(`defines every color and elevation token under ${selector}`, () => {
      const actual = variables(selector);
      for (const [name, value] of Object.entries(modeTokens(selector.includes('dark')))) {
        expect(actual[name], `Missing or incorrect design token ${selector} ${name}`).toBe(value);
      }
    });
  }

  for (const group of ['space', 'radius', 'font-size']) {
    it(`allows only the approved ${group} steps`, () => {
      const prefix = `--dasar-ds-${group}-`;
      const expected = Object.keys(shared)
        .filter((name) => name.startsWith(prefix))
        .sort();
      const actual = new Set<string>();
      for (const rule of Array.from(sheet.cssRules)) {
        if (!(rule instanceof CSSStyleRule)) continue;
        for (const name of Array.from(rule.style)) if (name.startsWith(prefix)) actual.add(name);
      }
      // Missing steps belong to the token tests; this guard rejects extra steps
      expect(
        [...actual].filter((name) => !expected.includes(name)),
        `Unapproved ${group} design steps`,
      ).toEqual([]);
    });
  }

  it('mirrors every approved token value in dasarDesignTokens by name and place', () => {
    const group = (prefix: string, steps: Array<string | number>) =>
      Object.fromEntries(steps.map((step) => [step, shared[`--dasar-ds-${prefix}-${step}`]]));
    const mode = (dark: boolean) => {
      const values = modeTokens(dark);
      const color = (name: string) => values[`--dasar-ds-${name}-color`];
      return {
        color: {
          focusRing: color('focus-ring'),
          textSecondary: color('text-secondary'),
          textPrimaryAccent: color('text-primary-accent'),
          textSuccess: color('text-success'),
          textDanger: color('text-danger'),
          textWarning: color('text-warning'),
          controlBorder: color('control-border'),
        },
        elevation: Object.fromEntries(
          [1, 2, 3].map((level) => [level, values[`--dasar-ds-elevation-${level}`]]),
        ),
      };
    };
    expect((theme as any).dasarDesignTokens, 'theme.ts has no dasarDesignTokens mirror').toEqual({
      space: group('space', [4, 8, 16, 24, 32, 48, 64]),
      radius: group('radius', [0, 4, 8, 12, 16, 24, 32, 'full']),
      fontSize: group('font-size', [12, 14, 16, 20, 24, 32, 48]),
      lineHeight: group('line-height', [12, 14, 16, 20, 24, 32, 48]),
      motion: {
        duration150: shared['--dasar-ds-duration-150'],
        duration250: shared['--dasar-ds-duration-250'],
        easing: shared['--dasar-ds-easing'],
      },
      target: { min: shared['--dasar-ds-target-min'] },
      focus: {
        ringWidth: shared['--dasar-ds-focus-ring-width'],
        ringOffset: shared['--dasar-ds-focus-ring-offset'],
      },
      light: mode(false),
      dark: mode(true),
    });
  });
});
