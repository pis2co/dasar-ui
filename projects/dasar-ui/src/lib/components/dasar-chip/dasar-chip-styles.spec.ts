import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChip } from './dasar-chip';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Chip style rules from the approved actions contracts: sections 3.3, 5.2, 7.3, 8.6, 9.2, 11 and
 * 0a, with section 0a winning.
 *
 * Every check reads the style text Angular adds to the test document while the chip renders, then
 * keeps the rules that match the rendered element, with the design marker read from the real
 * document element, and picks the winner by weight and document order. A rule that only exists is
 * not enough, so each test names the declaration the contracts give.
 *
 * What this environment cannot compute is listed for the browser check: the drawn position of the
 * remove control per size, the drawn size of the close target, whether the target overlaps the main
 * button, and whether the ring reads on each surface.
 */

type Fixture = ComponentFixture<DasarChip>;

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
  important: string[];
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const importantOf = (style: CSSStyleDeclaration): string[] => {
    const names: string[] = [];
    for (let position = 0; position < style.length; position += 1) {
      const name = style.item(position);
      if (style.getPropertyPriority(name) !== '') {
        names.push(name);
      }
    }
    return names;
  };
  const visit = (rules: CSSRuleList, media: string | null): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules, mediaRule.media.mediaText);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({
          selector: styleRule.selectorText,
          style: styleRule.style,
          index,
          media,
          important: importantOf(styleRule.style),
        });
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    visit(rules, null);
  }
  return found;
};

const plainSelector = (selector: string): string =>
  selector
    .replace(/:where\(([^()]*)\)/g, '$1')
    .replace(/::(?:after|before|placeholder|selection|first-line)\b/g, '');

const STATE_ALL = /:hover|:focus-visible|:focus-within|:focus|:active|:disabled|:not\(:disabled\)/g;
const STATE_ANY = /:hover|:focus-visible|:focus-within|:focus|:active|:disabled/;
const STATE_ATTRIBUTE_ANY = /\[data-(?:focus-visible|hover|press)\]/;

const bare = (selector: string): string =>
  plainSelector(selector)
    .replace(STATE_ALL, '')
    .replace(/\[data-(?:focus-visible|hover|press)\]/g, '');

const requiresState = (selector: string): boolean =>
  STATE_ANY.test(selector) || STATE_ATTRIBUTE_ANY.test(selector);

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const matchesAny = (selector: string, element: Element, withStates: boolean): boolean =>
  selector.split(',').some((part) => {
    const candidate = withStates ? bare(part.trim()) : plainSelector(part.trim());
    try {
      return element.matches(candidate);
    } catch {
      return false;
    }
  });

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  const attributes = (withoutWhere.match(/\[[^\]]*\]/g) ?? []).length;
  const classes = (withoutWhere.match(/\.[\w-]+/g) ?? []).length;
  const pseudos = (withoutWhere.match(/(?<!:):[\w-]+(?:\([^)]*\))?/g) ?? []).length;
  const types = (
    withoutWhere
      .replace(/\[[^\]]*\]|\.[\w-]+|:{1,2}[\w-]+(?:\([^)]*\))?/g, ' ')
      .match(/[a-z][\w-]*/gi) ?? []
  ).length;
  return (attributes + classes + pseudos) * 10 + types;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const declaredNames = (style: CSSStyleDeclaration): string[] => {
  const names: string[] = [];
  for (let position = 0; position < style.length; position += 1) {
    names.push(style.item(position));
  }
  return names;
};

interface Candidate {
  selector: string;
  value: string;
  specificity: number;
  index: number;
  important: boolean;
}

interface Lookup {
  states?: boolean;
  pseudo?: 'after' | 'before';
  media?: RegExp;
}

/**
 * Every rule that matches the element for one property, strongest first, so a test can read the
 * declaration that actually wins rather than the first rule in the sheet.
 */
const candidatesFor = (element: Element, property: string, lookup: Lookup = {}): Candidate[] => {
  const found: Candidate[] = [];
  for (const rule of collectRules()) {
    const value = rule.style.getPropertyValue(property);
    if (value === '') {
      continue;
    }
    if (lookup.media ? !lookup.media.test(rule.media ?? '') : rule.media !== null) {
      continue;
    }
    for (const part of rule.selector.split(',')) {
      const selector = part.trim();
      const pseudo = /::(?:after|before)\b/.test(selector);
      if (lookup.pseudo ? !selector.includes(`::${lookup.pseudo}`) : pseudo) {
        continue;
      }
      if (!lookup.states && requiresState(selector)) {
        continue;
      }
      if (!matchesAny(selector, element, lookup.states === true)) {
        continue;
      }
      found.push({
        selector,
        value: compact(value),
        specificity: specificity(selector),
        index: rule.index,
        important: rule.important.includes(property),
      });
    }
  }
  return found.sort((left, right) => {
    if (left.important !== right.important) {
      return left.important ? -1 : 1;
    }
    if (left.specificity !== right.specificity) {
      return right.specificity - left.specificity;
    }
    return right.index - left.index;
  });
};

const describeCandidates = (candidates: Candidate[]): string =>
  candidates.length === 0
    ? 'no matching rule declares it'
    : candidates.map((entry) => `${entry.selector} { ${entry.value} }`).join(' AND ');

const winning = (element: Element, property: string, lookup: Lookup = {}): Candidate | undefined =>
  candidatesFor(element, property, lookup)[0];

const expectWinner = (
  element: Element,
  property: string,
  expected: string,
  what: string,
  lookup: Lookup = {},
): void => {
  const candidates = candidatesFor(element, property, lookup);
  expect(
    candidates[0]?.value,
    `${what}: the winning ${property} must be "${compact(expected)}", but ${describeCandidates(
      candidates,
    )}`,
  ).toBe(compact(expected));
};

const expectWinnerContains = (
  element: Element,
  property: string,
  expected: string,
  what: string,
  lookup: Lookup = {},
): void => {
  const candidates = candidatesFor(element, property, lookup);
  expect(
    candidates[0]?.value ?? '',
    `${what}: the winning ${property} must contain "${compact(expected)}", but ${describeCandidates(
      candidates,
    )}`,
  ).toContain(compact(expected));
};

const SIZE_NAMES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

const POSITIONING = [
  'inset-inline-end',
  'inset-inline-start',
  'inset-block-end',
  'inset-block-start',
  'inset',
  'right',
  'left',
  'top',
  'bottom',
  'margin-right',
  'margin-left',
  'margin-inline-end',
  'margin-inline-start',
  'margin',
  'translate',
  'transform',
];

const configureChip = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DasarChip] }).compileComponents();
};

const createChip = async (inputs: Record<string, unknown> = {}): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DasarChip);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const chipElement = (fixture: Fixture): HTMLElement => fixture.nativeElement as HTMLElement;

const closeOf = (fixture: Fixture): HTMLElement => {
  const close = chipElement(fixture).querySelector('.chip-close-wrapper') as HTMLElement;
  expect(close, 'a removable chip must render the .chip-close-wrapper control').not.toBeNull();
  return close;
};

const innerContentOf = (fixture: Fixture): HTMLElement => {
  const element = chipElement(fixture).querySelector('.chip-inner-content') as HTMLElement;
  expect(element, 'the chip must keep its .chip-inner-content element').not.toBeNull();
  return element;
};

const labelWrapperOf = (fixture: Fixture): HTMLElement => {
  const element = chipElement(fixture).querySelector('.chip-label-wrapper') as HTMLElement;
  expect(element, 'the chip must keep its .chip-label-wrapper element').not.toBeNull();
  return element;
};

const designOn = (): void => {
  const service = TestBed.inject(DasarThemeService) as any;
  expect(
    typeof service?.setNewDesign,
    'DasarThemeService.setNewDesign is missing, so the design marker cannot be turned on',
  ).toBe('function');
  service.setNewDesign(true);
};

const designOff = (): void => {
  const service = TestBed.inject(DasarThemeService) as any;
  if (typeof service?.setNewDesign === 'function') {
    service.setNewDesign(false);
  }
  document.documentElement.removeAttribute('data-dasar-design');
};

describe('DasarChip remove control focus ring, contracts sections 7.3 and 11', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  it('gives the remove control the chip close ring colour with the design off', async () => {
    fixture = await createChip({ removable: true });
    const close = closeOf(fixture);
    const candidates = candidatesFor(close, 'outline', { states: true });
    const ring = candidates.find((entry) =>
      entry.value.includes(
        compact('var(--dasar-chip-close-focus-ring, var(--dasar-ds-focus-ring-color))'),
      ),
    );
    expect(
      ring,
      `the remove control had no ring at all, so contracts section 11 gives it var(--dasar-chip-close-focus-ring, var(--dasar-ds-focus-ring-color)) in both modes, 3px with the design off, but ${describeCandidates(
        candidates,
      )}`,
    ).toBeDefined();
    expect(
      ring?.value.includes('3px'),
      `the design off ring keeps the 3px width, but the rule reads "${ring?.value}"`,
    ).toBe(true);
  });

  it('gives the remove control the design ring width and offset with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true });
    const close = closeOf(fixture);
    const candidates = candidatesFor(close, 'outline', { states: true });
    const ring = candidates.find((entry) =>
      entry.value.includes(
        compact('var(--dasar-chip-close-focus-ring, var(--dasar-ds-focus-ring-color))'),
      ),
    );
    expect(
      ring,
      `contracts section 7.3 gives the remove control var(--dasar-chip-close-focus-ring, var(--dasar-ds-focus-ring-color)) with the design on, but ${describeCandidates(
        candidates,
      )}`,
    ).toBeDefined();
    expect(
      ring?.value.includes(compact('var(--dasar-ds-focus-ring-width)')),
      `the design ring width comes from --dasar-ds-focus-ring-width, 2px, but the rule reads "${ring?.value}"`,
    ).toBe(true);
    const offsets = candidatesFor(close, 'outline-offset', { states: true });
    expect(
      offsets[0]?.value,
      `the design ring offset comes from --dasar-ds-focus-ring-offset, 2px, but ${describeCandidates(
        offsets,
      )}`,
    ).toBe(compact('var(--dasar-ds-focus-ring-offset)'));
  });
});

describe('DasarChip remove control motion, contracts sections 5.2, 5.3 and 11', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  it('uses the shared duration and easing for the close transition with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true });
    expectWinnerContains(
      closeOf(fixture),
      'transition',
      'var(--dasar-ds-duration-150) var(--dasar-ds-easing)',
      'contracts section 5.2 gives the close hover transition the shared duration and easing with the design on',
    );
  });

  it('keeps the current 0.15s ease close transition with the design off', async () => {
    fixture = await createChip({ removable: true });
    expectWinnerContains(
      closeOf(fixture),
      'transition',
      '0.15s',
      'the design off close transition keeps its current duration',
    );
  });

  for (const design of [false, true]) {
    it(`stops the close transition in reduced motion with the design ${design ? 'on' : 'off'}`, async () => {
      if (design) {
        designOn();
      }
      fixture = await createChip({ removable: true });
      const close = closeOf(fixture);
      const reduced = collectRules().filter(
        (rule) =>
          rule.media !== null &&
          rule.media.includes('prefers-reduced-motion') &&
          matchesAny(rule.selector, close, true),
      );
      expect(
        reduced.length,
        `contracts section 11 and DR-11 cover the close transition in reduced motion in both modes, but no prefers-reduced-motion rule matches the remove control with the design ${
          design ? 'on' : 'off'
        }`,
      ).toBeGreaterThan(0);
      const zero = (value: string): boolean => /^(0|0s|0ms)$/.test(value.trim());
      const stops = reduced.some((rule) => {
        const transition = (rule.style.getPropertyValue('transition') ?? '').trim();
        const duration = (rule.style.getPropertyValue('transition-duration') ?? '').trim();
        return (
          transition === 'none' ||
          zero(duration) ||
          (transition !== '' && zero(transition.replace(/^[^ ]+\s*/, '')))
        );
      });
      expect(
        stops,
        `the reduced motion rule must set the close transition duration to 0, but it declares ${reduced
          .map(
            (rule) =>
              rule.selector +
              ' ' +
              declaredNames(rule.style)
                .map((name) => `${name}: ${rule.style.getPropertyValue(name)}`)
                .join(' '),
          )
          .join(' AND ')}`,
      ).toBe(true);
    });
  }
});

describe('DasarChip remove control offset, contracts sections 5.2 and 8.6', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  const positioningFor = (close: HTMLElement): Candidate[] =>
    POSITIONING.flatMap((property) => candidatesFor(close, property));

  it('places the remove control with the logical inset and no physical margin with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true });
    const close = closeOf(fixture);
    expectWinner(
      close,
      'inset-inline-end',
      'var(--dasar-chip-close-inset-inline-end, var(--dasar-ds-space-4))',
      'contracts section 5.2 offsets the close control with inset-inline-end so it mirrors in a right to left page',
    );
    expectWinner(
      close,
      'position',
      'absolute',
      'the logical inset only applies to a positioned element, so the design rule must position the close control',
    );
    for (const property of ['margin-right', 'margin-left']) {
      const candidates = candidatesFor(close, property);
      const value = candidates[0]?.value ?? '';
      expect(
        value === '' || value === '0' || value === '0px',
        `contracts section 11 replaces the physical close margins with the logical inset under the design, but the ${property} that wins is "${value}" from ${
          candidates[0]?.selector ?? 'nothing'
        }`,
      ).toBe(true);
    }
  });

  it('keeps the current physical close margins reachable with the design off', async () => {
    fixture = await createChip({ removable: true });
    const close = closeOf(fixture);
    const all = positioningFor(close)
      .map((entry) => entry.value)
      .join(' ');
    expect(
      all.includes(compact('var(--dasar-chip-close-margin-right, -6px)')) &&
        all.includes(compact('var(--dasar-chip-close-margin-left, 2px)')),
      `contracts section 3.3 keeps closeMarginRight and closeMarginLeft with their names and values under the design off, but the matching rules read "${all}"`,
    ).toBe(true);
  });

  for (const size of SIZE_NAMES) {
    it(`gives the size ${size} its own close control positioning rule with the design off`, async () => {
      fixture = await createChip({ removable: true, size });
      const close = closeOf(fixture);
      const sized = positioningFor(close).filter((entry) =>
        entry.selector.includes(`size-${size}`),
      );
      expect(
        sized.length,
        `contracts section 0a closes the design off geometry of section 8.6 with one positioning rule per chip size keyed on the existing size classes, but no positioning rule matching the close control names size-${size}`,
      ).toBeGreaterThan(0);
    });
  }

  it('gives the small and large chips different close control positions with the design off', async () => {
    const positionOf = async (size: string): Promise<string> => {
      const small = await createChip({ removable: true, size });
      const close = closeOf(small);
      const values = POSITIONING.flatMap((property) =>
        candidatesFor(close, property)
          .filter((entry) => entry.selector.includes(`size-${size}`))
          .map((entry) => `${property}: ${entry.value}`),
      ).sort();
      return values.join('; ');
    };
    const xs = await positionOf('xs');
    const xl = await positionOf('xl');
    expect(xs.length, 'the xs chip must have a positioning rule of its own').toBeGreaterThan(0);
    expect(
      xs,
      `the close offset follows the inline padding, which scales with the size font, so xs and xl cannot share one position. xs reads "${xs}" and xl reads "${xl}"`,
    ).not.toBe(xl);
  });
});

describe('DasarChip close target, contracts section 0a', () => {
  let fixture: Fixture;
  const target = 'max(100%, var(--dasar-chip-close-target-min, var(--dasar-ds-target-min)))';

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  it('gives the remove control a centred target of at least its drawn box with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true });
    const close = closeOf(fixture);
    const rules = collectRules().filter(
      (rule) =>
        rule.media === null &&
        isDesignScoped(rule.selector) &&
        /::after/.test(rule.selector) &&
        matchesAny(rule.selector, close, false),
    );
    expect(
      rules.length,
      'contracts section 0a gives the chip remove button the same centred pseudo element target as the button, with --dasar-chip-close-target-min',
    ).toBeGreaterThan(0);
    const rule = rules[0];
    expect(
      compact(rule.style.getPropertyValue('content')),
      'the target pseudo element must be generated',
    ).toMatch(/^(''|"")$/);
    expect(rule.style.getPropertyValue('position'), 'the target must be positioned').toBe(
      'absolute',
    );
    expect(
      compact(rule.style.getPropertyValue('width')),
      `the target width must be ${compact(target)}, with the component variable first so an app that sets 0px removes the enlargement`,
    ).toBe(compact(target));
    expect(
      compact(rule.style.getPropertyValue('height')),
      `the target height must be ${compact(target)}`,
    ).toBe(compact(target));
  });

  it('adds no close target with the design off', async () => {
    fixture = await createChip({ removable: true });
    const close = closeOf(fixture);
    const rules = collectRules().filter(
      (rule) =>
        rule.media === null &&
        /::after/.test(rule.selector) &&
        matchesAny(rule.selector, close, false),
    );
    expect(
      rules.length,
      'the larger close target is a design on method, so no ::after rule may match the remove control with the design off',
    ).toBe(0);
  });
});

describe('DasarChip label and inner content rules, contracts sections 5.2 and 9.2', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  it('uses the design inner gap with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true });
    expectWinner(
      innerContentOf(fixture),
      'gap',
      'var(--dasar-chip-inner-gap, var(--dasar-ds-space-4))',
      'contracts section 5.2 gives the inner content gap 4 from the design grid',
    );
  });

  it('keeps the current inner gap with the design off', async () => {
    fixture = await createChip({ removable: true });
    expectWinner(
      innerContentOf(fixture),
      'gap',
      'var(--dasar-chip-inner-gap, var(--dasar-space-1))',
      'the design off inner gap keeps its current fallback',
    );
  });

  it('lets content-fluid zero the inner gap, padding and margin', async () => {
    fixture = await createChip({ removable: true });
    const content = innerContentOf(fixture);
    content.classList.add('fluid');
    for (const property of ['gap', 'padding', 'margin']) {
      expectWinner(
        content,
        property,
        '0px',
        `contracts section 2.4 makes content-fluid zero the inner ${property}`,
      );
    }
  });

  it('lets the label shrink so the ellipsis renders with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true, label: 'A long chip label that overflows' });
    expectWinner(
      innerContentOf(fixture),
      'min-width',
      '0px',
      'contracts section 9.2 makes .chip-inner-content a shrinking flex item so the ellipsis renders',
    );
    expectWinner(
      labelWrapperOf(fixture),
      'min-width',
      '0px',
      'contracts section 9.2 makes .chip-label-wrapper a shrinking flex item so the ellipsis renders',
    );
  });

  it('keeps the one line label clipping rules in both modes', async () => {
    for (const design of [false, true]) {
      if (design) {
        designOn();
      } else {
        designOff();
      }
      fixture = await createChip({ removable: true, label: 'A long chip label that overflows' });
      const label = labelWrapperOf(fixture);
      expectWinner(label, 'text-overflow', 'ellipsis', 'the chip label keeps its ellipsis');
      expectWinner(label, 'white-space', 'nowrap', 'the chip label stays on one line');
      expectWinner(label, 'overflow', 'hidden', 'the chip label keeps clipping its overflow');
    }
  });
});

describe('DasarChip theme keys, contracts sections 3.3 and 0a', () => {
  let service: DasarThemeService;

  beforeEach(async () => {
    await configureChip();
    service = TestBed.inject(DasarThemeService);
  });

  afterEach(() => {
    const root = document.documentElement;
    root.style.removeProperty('--dasar-chip-close-focus-ring');
    root.style.removeProperty('--dasar-chip-close-inset-inline-end');
    root.style.removeProperty('--dasar-chip-close-target-min');
    root.removeAttribute('data-theme');
    TestBed.resetTestingModule();
  });

  const rows = [
    {
      key: 'closeFocusRing',
      variable: '--dasar-chip-close-focus-ring',
      value: 'rgb(1, 2, 3)',
    },
    {
      key: 'closeInsetInlineEnd',
      variable: '--dasar-chip-close-inset-inline-end',
      value: '7px',
    },
    {
      key: 'closeTargetMin',
      variable: '--dasar-chip-close-target-min',
      value: '0px',
    },
  ];

  for (const row of rows) {
    it(`maps the chip ${row.key} key to ${row.variable}`, () => {
      (service as any).setGlobalTheme({
        mode: 'light',
        tokens: { light: { chip: { [row.key]: row.value } } },
      });
      const value = document.documentElement.style.getPropertyValue(row.variable);
      expect(
        value,
        `the chip theme key ${row.key} must reach ${row.variable} through chipMap, because the close control rules read it`,
      ).toBe(row.value);
    });
  }
});
