import { Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarToggle } from './dasar-toggle';

/**
 * Style rules for `dasar-toggle` from the approved actions contracts.
 *
 * Every check reads the style text Angular adds to the test document while the toggle renders,
 * selects the rule that actually wins for the rendered element (specificity, then document order,
 * with the design guard honoured), and compares the declaration the contracts name.
 */
type ToggleFixture = ComponentFixture<DasarToggle>;

interface ParsedRule {
  selectors: string[];
  declarations: Record<string, string>;
  order: number;
  conditions: string[];
}

const DESIGN_MARKER = 'data-dasar-design';
const DESIGN_GUARD = /:where\(\s*\[\s*data-dasar-design\s*=\s*['"]?on['"]?\s*\]\s*\)/;
const STATE_PSEUDO = /:(?:hover|focus-visible|focus-within|focus|active)\b/g;

const stripComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '');

const declarationsOf = (body: string): Record<string, string> => {
  const declarations: Record<string, string> = {};
  for (const part of body.split(';')) {
    const separator = part.indexOf(':');
    if (separator === -1) {
      continue;
    }
    const name = part.slice(0, separator).trim().toLowerCase();
    const value = part.slice(separator + 1).trim();
    if (name) {
      declarations[name] = value;
    }
  }
  return declarations;
};

const parseRules = (text: string): ParsedRule[] => {
  const rules: ParsedRule[] = [];
  let order = 0;

  const walk = (chunk: string, conditions: string[]): void => {
    let index = 0;
    while (index < chunk.length) {
      const open = chunk.indexOf('{', index);
      if (open === -1) {
        return;
      }
      let depth = 1;
      let cursor = open + 1;
      while (cursor < chunk.length && depth > 0) {
        if (chunk[cursor] === '{') {
          depth += 1;
        } else if (chunk[cursor] === '}') {
          depth -= 1;
        }
        cursor += 1;
      }
      const prelude = chunk.slice(index, open).trim();
      const body = chunk.slice(open + 1, cursor - 1);
      if (prelude.startsWith('@')) {
        const atName = prelude
          .slice(1)
          .split(/[\s({]/)[0]
          .toLowerCase();
        if (['media', 'supports', 'layer', 'container', 'scope'].includes(atName)) {
          walk(body, [...conditions, prelude]);
        }
      } else if (prelude) {
        rules.push({
          selectors: prelude.split(',').map((selector) => selector.trim()),
          declarations: declarationsOf(body),
          order: order++,
          conditions,
        });
      }
      index = cursor;
    }
  };

  walk(stripComments(text), []);
  return rules;
};

let cachedText = '';
let cachedRules: ParsedRule[] = [];

const allRules = (): ParsedRule[] => {
  const text = Array.from(document.querySelectorAll('style'))
    .map((element) => element.textContent ?? '')
    .join('\n');
  if (text !== cachedText) {
    cachedText = text;
    cachedRules = parseRules(text);
  }
  return cachedRules;
};

const designMarkerOn = (): boolean => document.documentElement.getAttribute(DESIGN_MARKER) === 'on';

const hasDesignGuard = (selector: string): boolean => DESIGN_GUARD.test(selector);

const stripGuard = (selector: string): string => selector.replace(DESIGN_GUARD, ' ').trim();

const stripWhere = (selector: string): string => {
  let result = selector;
  let match = /:where\(/.exec(result);
  while (match) {
    const start = match.index;
    let depth = 0;
    let index = start + ':where('.length - 1;
    for (; index < result.length; index += 1) {
      if (result[index] === '(') {
        depth += 1;
      } else if (result[index] === ')') {
        depth -= 1;
        if (depth === 0) {
          break;
        }
      }
    }
    result = result.slice(0, start) + result.slice(index + 1);
    match = /:where\(/.exec(result);
  }
  return result;
};

const specificityOf = (selector: string): number => {
  const base = stripWhere(selector);
  const ids = (base.match(/#[\w-]+/g) ?? []).length;
  const withoutIds = base.replace(/#[\w-]+/g, ' ');
  const classes = (withoutIds.match(/\.[\w-]+|\[[^\]]*\]|::?[a-z-]+(?:\([^)]*\))?/g) ?? []).filter(
    (token) => !token.startsWith('::'),
  ).length;
  const types = (
    withoutIds
      .replace(/\.[\w-]+|\[[^\]]*\]|::?[a-z-]+(?:\([^)]*\))?/g, ' ')
      .match(/[a-z][\w-]*/gi) ?? []
  ).length;
  return ids * 1_000_000 + classes * 1_000 + types;
};

const normalize = (value: string): string =>
  value
    .replace(/\s+/g, ' ')
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/\s*,\s*/g, ', ')
    .trim();

const statesRequired = (
  selector: string,
): { hover: boolean; focus: boolean; pressed: boolean } => ({
  hover: /:hover\b/.test(selector),
  focus: /:focus(?:-visible|-within)?\b/.test(selector),
  pressed: /:active\b/.test(selector) || /\[data-press\]/.test(selector),
});

const matchesSelector = (element: Element, selector: string): boolean => {
  const candidate = stripGuard(selector)
    .replace(/::(?:after|before|placeholder|selection)\b/g, '')
    .replace(STATE_PSEUDO, '')
    .replace(/\[data-press\]/g, '')
    .trim();
  if (!candidate) {
    return false;
  }
  try {
    return element.matches(candidate);
  } catch {
    return false;
  }
};

type StateName = 'hover' | 'focus' | 'pressed';
type PseudoName = 'after' | 'before';

interface Candidate {
  selector: string;
  value: string;
  specificity: number;
  order: number;
  condition: string;
}

const candidatesFor = (
  element: Element,
  property: string,
  options: { states?: StateName[]; pseudo?: PseudoName } = {},
): Candidate[] => {
  const states = options.states ?? [];
  const found: Candidate[] = [];
  for (const rule of allRules()) {
    const value = rule.declarations[property];
    if (value === undefined) {
      continue;
    }
    for (const selector of rule.selectors) {
      if (hasDesignGuard(selector) && !designMarkerOn()) {
        continue;
      }
      const needs = statesRequired(selector);
      if (needs.hover && !states.includes('hover')) {
        continue;
      }
      if (needs.focus && !states.includes('focus')) {
        continue;
      }
      if (needs.pressed && !states.includes('pressed')) {
        continue;
      }
      const isPseudo = /::(?:after|before)\b/.test(selector);
      if (options.pseudo ? !selector.includes(`::${options.pseudo}`) : isPseudo) {
        continue;
      }
      if (!matchesSelector(element, selector)) {
        continue;
      }
      found.push({
        selector,
        value: normalize(value),
        specificity: specificityOf(selector),
        order: rule.order,
        condition: rule.conditions.join(' '),
      });
    }
  }
  return found.sort((a, b) => {
    if (a.specificity !== b.specificity) {
      return b.specificity - a.specificity;
    }
    return b.order - a.order;
  });
};

const winning = (
  element: Element,
  property: string,
  options: { states?: StateName[]; pseudo?: PseudoName } = {},
): Candidate | undefined => candidatesFor(element, property, options)[0];

const describeCandidates = (element: Element, property: string): string => {
  const found = candidatesFor(element, property);
  return found.length === 0
    ? 'no matching rule declares it'
    : found
        .map((candidate) => `${candidate.selector} { ${property}: ${candidate.value} }`)
        .join(' AND ');
};

const expectWinner = (
  element: Element,
  property: string,
  expected: string,
  what: string,
  options: { states?: StateName[]; pseudo?: PseudoName } = {},
): void => {
  const top = winning(element, property, options);
  expect(
    top?.value,
    `${what}: the winning ${property} must be "${expected}", but ${describeCandidates(
      element,
      property,
    )}`,
  ).toBe(expected);
};

const expectWinnerContains = (
  element: Element,
  property: string,
  expected: string,
  what: string,
  options: { states?: StateName[]; pseudo?: PseudoName } = {},
): void => {
  const top = winning(element, property, options);
  expect(
    top?.value,
    `${what}: the winning ${property} must contain "${expected}", but ${describeCandidates(
      element,
      property,
    )}`,
  ).toContain(expected);
};

const expectCandidate = (
  element: Element,
  property: string,
  predicate: (value: string) => boolean,
  what: string,
  options: { states?: StateName[]; pseudo?: PseudoName } = {},
): void => {
  const found = candidatesFor(element, property, options);
  const values = found.map(
    (candidate) => `${candidate.selector} { ${property}: ${candidate.value} }`,
  );
  expect(
    found.some((candidate) => predicate(candidate.value)),
    `${what}: no matching rule declares a suitable ${property}, found ${
      values.length ? values.join(' AND ') : 'nothing'
    }`,
  ).toBe(true);
};

const setToggleInput = (fixture: ToggleFixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(
      `DasarToggle declares no "${name}" input, which the approved toggle additions require: ${String(
        error,
      )}`,
    );
  }
};

const createToggle = async (
  inputs: Record<string, unknown> = {},
  providers: Provider[] = [],
): Promise<ToggleFixture> => {
  await TestBed.configureTestingModule({ imports: [DasarToggle], providers }).compileComponents();
  const fixture = TestBed.createComponent(DasarToggle);
  for (const [name, value] of Object.entries(inputs)) {
    setToggleInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const nativeButton = (fixture: ToggleFixture): HTMLButtonElement => {
  const button = (fixture.nativeElement as HTMLElement).querySelector('button.dasar-toggle-native');
  expect(button, 'the toggle must render one native button').not.toBeNull();
  return button as HTMLButtonElement;
};

const contentElement = (fixture: ToggleFixture): HTMLElement => {
  const host = fixture.nativeElement as HTMLElement;
  const content = host.querySelector('.dasar-toggle-content');
  expect(content, 'the toggle must render a .dasar-toggle-content element').not.toBeNull();
  return content as HTMLElement;
};

const pressShadow = (value: string): boolean =>
  value.includes('inset') && /0 2px 4px/.test(value) && /0\.15/.test(value);

const SIZE_TABLE = [
  {
    size: 'xs',
    minHeight: 'var(--dasar-toggle-height-xs, var(--dasar-ds-space-24))',
    padding: 'var(--dasar-toggle-padding-horizontal-xs, var(--dasar-ds-space-8))',
    fontSize: 'var(--dasar-ds-font-size-12)',
    lineHeight: 'var(--dasar-ds-line-height-12)',
    gap: 'var(--dasar-toggle-gap, var(--dasar-ds-space-4))',
    currentHeight: 'var(--dasar-toggle-height-xs, var(--dasar-space-6))',
    currentPadding: 'var(--dasar-toggle-padding-horizontal-xs, var(--dasar-space-base))',
    currentFontSize: 'var(--dasar-font-size-xs)',
  },
  {
    size: 'sm',
    minHeight: 'var(--dasar-toggle-height-sm, var(--dasar-ds-space-32))',
    padding: 'var(--dasar-toggle-padding-horizontal-sm, var(--dasar-ds-space-8))',
    fontSize: 'var(--dasar-ds-font-size-14)',
    lineHeight: 'var(--dasar-ds-line-height-14)',
    gap: 'var(--dasar-toggle-gap, var(--dasar-ds-space-4))',
    currentHeight: 'var(--dasar-toggle-height-sm, var(--dasar-space-8))',
    currentPadding: 'var(--dasar-toggle-padding-horizontal-sm, var(--dasar-space-3))',
    currentFontSize: 'var(--dasar-font-size-sm)',
  },
  {
    size: 'md',
    minHeight:
      'var(--dasar-toggle-height-md, calc(var(--dasar-ds-space-32) + var(--dasar-ds-space-8)))',
    padding: 'var(--dasar-toggle-padding-horizontal-md, var(--dasar-ds-space-16))',
    fontSize: 'var(--dasar-ds-font-size-14)',
    lineHeight: 'var(--dasar-ds-line-height-14)',
    gap: 'var(--dasar-toggle-gap, var(--dasar-ds-space-8))',
    currentHeight: 'var(--dasar-toggle-height-md, var(--dasar-space-10))',
    currentPadding: 'var(--dasar-toggle-padding-horizontal-md, var(--dasar-space-4))',
    currentFontSize: 'var(--dasar-font-size-base)',
  },
  {
    size: 'lg',
    minHeight: 'var(--dasar-toggle-height-lg, var(--dasar-ds-space-48))',
    padding: 'var(--dasar-toggle-padding-horizontal-lg, var(--dasar-ds-space-16))',
    fontSize: 'var(--dasar-ds-font-size-16)',
    lineHeight: 'var(--dasar-ds-line-height-16)',
    gap: 'var(--dasar-toggle-gap, var(--dasar-ds-space-8))',
    currentHeight: 'var(--dasar-toggle-height-lg, var(--dasar-space-12))',
    currentPadding: 'var(--dasar-toggle-padding-horizontal-lg, var(--dasar-space-5))',
    currentFontSize: 'var(--dasar-font-size-lg)',
  },
  {
    size: 'xl',
    minHeight:
      'var(--dasar-toggle-height-xl, calc(var(--dasar-ds-space-48) + var(--dasar-ds-space-8)))',
    padding: 'var(--dasar-toggle-padding-horizontal-xl, var(--dasar-ds-space-24))',
    fontSize: 'var(--dasar-ds-font-size-20)',
    lineHeight: 'var(--dasar-ds-line-height-20)',
    gap: 'var(--dasar-toggle-gap, var(--dasar-ds-space-8))',
    currentHeight: 'var(--dasar-toggle-height-xl, var(--dasar-space-16))',
    currentPadding: 'var(--dasar-toggle-padding-horizontal-xl, var(--dasar-space-6))',
    currentFontSize: 'var(--dasar-font-size-xl)',
  },
] as const;

const RADIUS_TABLE = [
  {
    radius: 'none',
    chain: 'var(--dasar-toggle-radius-none, var(--dasar-ds-radius-0))',
    currentFallback: 'var(--dasar-toggle-radius-none, 0)',
  },
  {
    radius: 'xs',
    chain: 'var(--dasar-toggle-radius-xs, var(--dasar-ds-radius-4))',
    currentFallback: 'var(--dasar-toggle-radius-xs, var(--dasar-radius-xs))',
  },
  {
    radius: 'sm',
    chain: 'var(--dasar-toggle-radius-sm, var(--dasar-ds-radius-4))',
    currentFallback: 'var(--dasar-toggle-radius-sm, var(--dasar-radius-sm))',
  },
  {
    radius: 'md',
    chain: 'var(--dasar-toggle-radius-md, var(--dasar-ds-radius-8))',
    currentFallback: 'var(--dasar-toggle-radius-md, var(--dasar-radius-md))',
  },
  {
    radius: 'lg',
    chain: 'var(--dasar-toggle-radius-lg, var(--dasar-ds-radius-12))',
    currentFallback: 'var(--dasar-toggle-radius-lg, var(--dasar-radius-lg))',
  },
  {
    radius: 'xl',
    chain: 'var(--dasar-toggle-radius-xl, var(--dasar-ds-radius-16))',
    currentFallback: 'var(--dasar-toggle-radius-xl, var(--dasar-radius-xl))',
  },
  {
    radius: 'full',
    chain: 'var(--dasar-toggle-radius-full, var(--dasar-ds-radius-full))',
    currentFallback: 'var(--dasar-toggle-radius-full, 9999px)',
  },
] as const;

const VARIANTS = ['primary', 'success', 'warning', 'danger', 'secondary', 'ghost'] as const;

const restoreMarker = (value: string | null): void => {
  if (value === null) {
    document.documentElement.removeAttribute(DESIGN_MARKER);
  } else {
    document.documentElement.setAttribute(DESIGN_MARKER, value);
  }
};

const setDesign = (enabled: boolean): void => {
  if (enabled) {
    document.documentElement.setAttribute(DESIGN_MARKER, 'on');
  } else {
    document.documentElement.removeAttribute(DESIGN_MARKER);
  }
};

describe('DasarToggle styles with the design off', () => {
  let markerBefore: string | null;

  beforeEach(() => {
    markerBefore = document.documentElement.getAttribute(DESIGN_MARKER);
    setDesign(false);
  });

  afterEach(() => {
    restoreMarker(markerBefore);
  });

  it('keeps the one line, clipped native button of today', async () => {
    const fixture = await createToggle();
    const button = nativeButton(fixture);
    expectWinner(button, 'white-space', 'nowrap', 'the label stays on one line');
    expectWinner(button, 'overflow', 'hidden', 'the native button still clips');
    expectWinner(button, 'display', 'inline-flex', 'the native button keeps its flex layout');
    expectWinner(
      button,
      'gap',
      'var(--dasar-toggle-gap, var(--dasar-space-base))',
      'the gap chain',
    );
  });

  for (const row of SIZE_TABLE.slice(0, 4)) {
    it(`keeps the current ${row.size} height, padding and font size`, async () => {
      const fixture = await createToggle({ size: row.size });
      const button = nativeButton(fixture);
      expectWinner(button, 'height', row.currentHeight, `the ${row.size} height`);
      expectWinner(button, 'padding', `0 ${row.currentPadding}`, `the ${row.size} padding`);
      expectWinner(button, 'font-size', row.currentFontSize, `the ${row.size} font size`);
    });
  }

  it('keeps the current primary paint', async () => {
    const fixture = await createToggle({ variant: 'primary' });
    const button = nativeButton(fixture);
    expectWinner(
      button,
      'background-color',
      'var(--dasar-toggle-primary-bg, var(--dasar-theme-primary-color))',
      'the primary background',
    );
    expectWinner(
      button,
      'border-color',
      'var(--dasar-toggle-primary-border, var(--dasar-theme-primary-color))',
      'the primary border',
    );
    expectWinner(
      button,
      'color',
      'var(--dasar-toggle-primary-color, var(--dasar-theme-text-inverse-color))',
      'the primary text colour',
    );
  });

  it('keeps the current danger hover paint and its fallbacks', async () => {
    const fixture = await createToggle({ variant: 'danger' });
    const button = nativeButton(fixture);
    expectWinner(
      button,
      'background-color',
      'var(--dasar-toggle-danger-hover-bg, var(--dasar-theme-danger-hover-color))',
      'the danger hover background',
      { states: ['hover'] },
    );
    expectWinner(
      button,
      'border-color',
      'var(--dasar-toggle-danger-hover-border, var(--dasar-theme-danger-hover-color))',
      'the danger hover border',
      { states: ['hover'] },
    );
  });

  for (const row of RADIUS_TABLE) {
    it(`keeps the current ${row.radius} radius chain`, async () => {
      const fixture = await createToggle({ radius: row.radius });
      const button = nativeButton(fixture);
      expectWinner(
        button,
        'border-radius',
        row.currentFallback,
        `the ${row.radius} radius keeps its component variable and current fallback`,
      );
    });
  }

  it('keeps reading the hover theme keys the styles already read', async () => {
    const fixture = await createToggle();
    const button = nativeButton(fixture);
    const reads: { variant: string; property: string; chain: string }[] = [
      {
        variant: 'success',
        property: 'background-color',
        chain: 'var(--dasar-toggle-success-hover-bg, var(--dasar-theme-success-hover-color))',
      },
      {
        variant: 'success',
        property: 'border-color',
        chain: 'var(--dasar-toggle-success-hover-border, var(--dasar-theme-success-hover-color))',
      },
      {
        variant: 'warning',
        property: 'background-color',
        chain: 'var(--dasar-toggle-warning-hover-bg, var(--dasar-theme-warning-hover-color))',
      },
      {
        variant: 'warning',
        property: 'border-color',
        chain: 'var(--dasar-toggle-warning-hover-border, var(--dasar-theme-warning-hover-color))',
      },
      {
        variant: 'danger',
        property: 'background-color',
        chain: 'var(--dasar-toggle-danger-hover-bg, var(--dasar-theme-danger-hover-color))',
      },
      {
        variant: 'danger',
        property: 'border-color',
        chain: 'var(--dasar-toggle-danger-hover-border, var(--dasar-theme-danger-hover-color))',
      },
      {
        variant: 'secondary',
        property: 'border-color',
        chain: 'var(--dasar-toggle-secondary-hover-border, var(--dasar-theme-border-color))',
      },
    ];
    for (const read of reads) {
      setToggleInput(fixture, 'variant', read.variant);
      fixture.detectChanges();
      await fixture.whenStable();
      expectWinner(
        button,
        read.property,
        read.chain,
        `the ${read.variant} hover ${read.property} keeps reading its component variable`,
        { states: ['hover'] },
      );
    }
  });

  it('keeps the current disabled paint', async () => {
    const fixture = await createToggle({ disabled: true });
    const button = nativeButton(fixture);
    expectWinner(
      button,
      'border-color',
      'var(--dasar-toggle-disabled-border, var(--dasar-theme-border-subtle-color))',
      'the disabled border',
    );
    expectWinner(
      button,
      'background-color',
      'var(--dasar-toggle-disabled-bg, var(--dasar-theme-bg-hover-color))',
      'the disabled background',
    );
    expectWinner(
      button,
      'color',
      'var(--dasar-toggle-disabled-color, var(--dasar-theme-text-disabled-color))',
      'the disabled text colour',
    );
    expectWinner(button, 'cursor', 'not-allowed', 'the disabled cursor');
  });

  it('keeps the current selected overlay', async () => {
    const fixture = await createToggle({ selected: true });
    expectWinnerContains(
      nativeButton(fixture),
      'filter',
      'brightness(0.92)',
      'the selected overlay',
    );
  });

  it('keeps the current elevated shadow fallback', async () => {
    const fixture = await createToggle({ appearance: 'elevated' });
    expectWinnerContains(
      nativeButton(fixture),
      'box-shadow',
      'var(--dasar-toggle-elevated-shadow,',
      'the elevated shadow keeps the component variable first',
    );
  });

  it('lets no design rule win while the page marker is absent', async () => {
    const fixture = await createToggle({ size: 'md' });
    const button = nativeButton(fixture);
    for (const property of ['overflow', 'height', 'border-radius', 'font-size']) {
      const top = winning(button, property);
      expect(top, `no rule declares ${property} without the design`).toBeDefined();
      expect(
        hasDesignGuard(top!.selector),
        `the design rule ${top!.selector} must not apply with the design off`,
      ).toBe(false);
    }
  });
});

describe('DasarToggle fixes that apply in both modes', () => {
  it('falls back to a defined spacing token for the xl height', async () => {
    const fixture = await createToggle({ size: 'xl' });
    expectWinner(
      nativeButton(fixture),
      'height',
      'var(--dasar-toggle-height-xl, var(--dasar-space-16))',
      'the xl height must use a defined fallback because --dasar-space-14 does not exist',
    );
  });

  it('reads the disabled opacity from its theme key', async () => {
    const fixture = await createToggle({ disabled: true });
    expectWinner(
      nativeButton(fixture),
      'opacity',
      'var(--dasar-toggle-disabled-opacity, 0.6)',
      'the disabled opacity must read the theme key that already exists in the map',
    );
  });

  it('declares a pressed state on the native button', async () => {
    const markerBefore = document.documentElement.getAttribute(DESIGN_MARKER);
    setDesign(false);
    try {
      const fixture = await createToggle();
      const button = nativeButton(fixture);
      expectCandidate(
        button,
        'filter',
        (value) => value === 'brightness(0.92)',
        'the pressed state must darken the native button through [data-press]',
        { states: ['pressed'] },
      );
      expectCandidate(
        button,
        'box-shadow',
        pressShadow,
        'the pressed state must draw the inset shadow through [data-press]',
        { states: ['pressed'] },
      );
    } finally {
      restoreMarker(markerBefore);
    }
  });

  it('keeps a reduced motion rule that covers the whole native button', async () => {
    const fixture = await createToggle();
    const button = nativeButton(fixture);
    const reduced = allRules().filter(
      (rule) =>
        rule.conditions.some((condition) => condition.includes('prefers-reduced-motion')) &&
        rule.selectors.some((selector) => matchesSelector(button, selector)),
    );
    expect(
      reduced.length,
      'the toggle stylesheet declares no reduced motion rule for .dasar-toggle-native',
    ).toBeGreaterThan(0);
    const off = reduced.some((rule) => {
      const transition = rule.declarations['transition'] ?? '';
      const duration = rule.declarations['transition-duration'] ?? '';
      const animation = rule.declarations['animation-duration'] ?? '';
      const zero = (value: string): boolean => /^(0|0s|0ms)$/.test(value.trim());
      return (
        transition === 'none' ||
        zero(duration) ||
        (transition !== '' && zero(transition.replace(/^\S+\s*/, ''))) ||
        zero(animation)
      );
    });
    expect(
      off,
      `the reduced motion rule must stop the motion, and declares ${reduced
        .map((rule) => JSON.stringify(rule.declarations))
        .join(' ')}`,
    ).toBe(true);
  });

  for (const variant of VARIANTS) {
    it(`gives the ${variant} variant the accessible focus ring colour`, async () => {
      const fixture = await createToggle({ variant });
      expectWinnerContains(
        nativeButton(fixture),
        'outline',
        `var(--dasar-toggle-${variant}-focus-ring, var(--dasar-ds-focus-ring-color))`,
        `the ${variant} focus ring must use the accessible ring colour`,
        { states: ['focus'] },
      );
    });
  }

  it('keeps the transparent border on focus for the painted variants', async () => {
    const fixture = await createToggle({ variant: 'primary' });
    expectWinner(
      nativeButton(fixture),
      'border-color',
      'transparent',
      'the primary variant keeps the transparent border on focus',
      { states: ['focus'] },
    );
  });
});
