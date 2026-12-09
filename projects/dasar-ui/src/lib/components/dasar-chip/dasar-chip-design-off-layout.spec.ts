import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChip } from './dasar-chip';
import { DasarThemeService } from '../../services/theme.service';

/**
 * The design off layout of a removable chip, from contracts section 0a, the chip
 * row of section 6 and the geometry of section 8.6.
 *
 * The remove control used to sit inside the native main button and grew it. Now
 * that it is a sibling of `dasar-button` and absolutely positioned, the main
 * button has to reserve the space the close control took, or an auto width
 * removable chip is narrower than it was and the close control covers the end of
 * the label. The tests below read the style text Angular adds to the document for
 * the rendered chip, keep the rules that match the main native button, and pick
 * the winner by weight and document order, so they check the declaration that
 * applies rather than one that merely exists.
 *
 * What only a browser can prove is listed for the browser check: the used width
 * of the chip in pixels per size against the committed version, that the label
 * box and the close control box do not overlap at real font metrics, the width a
 * custom `chip-close-slot` content takes, right to left behaviour, and the
 * ellipsis of a long label in a constrained chip.
 *
 * The clearance checks below are arithmetic on the compiled declarations, not a
 * measurement of rendered glyphs, so they prove the declared boxes agree per size
 * without proving where a font actually paints the label
 */

type Fixture = ComponentFixture<DasarChip>;

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
}

interface Candidate {
  selector: string;
  value: string;
  specificity: number;
  index: number;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index });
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
    visit(rules);
  }
  return found;
};

const plainSelector = (selector: string): string =>
  selector
    .replace(/:where\(([^()]*)\)/g, '$1')
    .replace(/::(?:after|before|placeholder|selection|first-line)\b/g, '');

const withoutStates = (selector: string): string =>
  plainSelector(selector)
    .replace(/:not\(:disabled\)/g, '')
    .replace(/:hover|:focus-visible|:focus-within|:focus|:active|:disabled/g, '');

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^()]*\)/g, '');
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

const candidatesFor = (element: Element, property: string): Candidate[] => {
  const found: Candidate[] = [];
  for (const rule of collectRules()) {
    const value = rule.style.getPropertyValue(property);
    if (value === '') {
      continue;
    }
    for (const part of rule.selector.split(',')) {
      const selector = part.trim();
      let matches = false;
      try {
        matches = element.matches(withoutStates(selector));
      } catch {
        matches = false;
      }
      if (!matches) {
        continue;
      }
      found.push({
        selector,
        value: compact(value),
        specificity: specificity(selector),
        index: rule.index,
      });
    }
  }
  return found.sort((left, right) => {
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

const SIZE_NAMES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

/** The inline padding chain the native button reads for each size. */
const SIZE_PADDING: Record<(typeof SIZE_NAMES)[number], string> = {
  xs: 'var(--dasar-btn-padding-horizontal-xs, calc(var(--dasar-space-base) + 2px))',
  sm: 'var(--dasar-btn-padding-horizontal-sm, var(--dasar-space-3))',
  md: 'var(--dasar-btn-padding-horizontal-md, var(--dasar-space-4))',
  lg: 'var(--dasar-btn-padding-horizontal-lg, var(--dasar-space-5))',
  xl: 'var(--dasar-btn-padding-horizontal-xl, var(--dasar-space-6))',
};

/** The font size the native button reads for each size. */
const SIZE_FONT: Record<(typeof SIZE_NAMES)[number], string> = {
  xs: 'var(--dasar-font-size-xs)',
  sm: 'var(--dasar-font-size-sm)',
  md: 'var(--dasar-font-size-base)',
  lg: 'var(--dasar-font-size-lg)',
  xl: 'var(--dasar-font-size-xl)',
};

/**
 * The space the close control took inside the native button before it became a
 * sibling: the 16px drawn close icon, the two close margins that survive with the
 * design off, the close padding on both sides and the inner gap that sat before
 * the close control
 */
const CLOSE_SPACE =
  '16px + var(--dasar-chip-close-margin-left, 2px) + var(--dasar-chip-close-margin-right, -6px) + var(--dasar-chip-close-padding, 0px) + var(--dasar-chip-close-padding, 0px) + var(--dasar-chip-inner-gap, var(--dasar-space-1))';

const reservation = (sizePadding: string | null): string =>
  compact(`calc(${sizePadding === null ? '' : sizePadding + ' + '}${CLOSE_SPACE})`);

/**
 * The close offset reads the size inline padding plus the one transparent border
 * the native main button paints on every side, which the sibling close control no
 * longer sits inside
 */
const closeInset = (sizePadding: string): string =>
  compact(`calc(${sizePadding} + ${NATIVE_BORDER_PX}px)`);

/** The drawn close icon box, from the DasarIcon xs size */
const CLOSE_ICON_PX = 16;

/** The end margin the close control still carries with the design off */
const CLOSE_END_MARGIN_PX = -6;

/** The margin the committed layout put before the close control */
const CLOSE_START_MARGIN_PX = 2;

/** The one transparent border of `border: 1px solid transparent` */
const NATIVE_BORDER_PX = 1;

/**
 * The inline padding of each size in px at a 16px root. The chain is an em value,
 * `0.5em`, `0.75em`, `1em`, `1.25em` and `1.5em`, resolved against the font size of
 * the size: 10, 12, 14, 16 and 18px
 */
const SIZE_PADDING_PX: Record<(typeof SIZE_NAMES)[number], number> = {
  xs: 5,
  sm: 9,
  md: 14,
  lg: 20,
  xl: 27,
};

/** The inner gap of each size in px, `0.25em` resolved against the size font size */
const SIZE_GAP_PX: Record<(typeof SIZE_NAMES)[number], number> = {
  xs: 2.5,
  sm: 3,
  md: 3.5,
  lg: 4,
  xl: 4.5,
};

/** The px value of every variable the close geometry reads, per size */
const variablePx = (size: (typeof SIZE_NAMES)[number]): Record<string, number> => ({
  '--dasar-chip-close-margin-left': CLOSE_START_MARGIN_PX,
  '--dasar-chip-close-margin-right': CLOSE_END_MARGIN_PX,
  '--dasar-chip-close-padding': 0,
  [`--dasar-btn-padding-horizontal-${size}`]: SIZE_PADDING_PX[size],
  '--dasar-chip-inner-gap': SIZE_GAP_PX[size],
});

/** Sums the px terms of a resolved declaration, which only adds and subtracts */
const sumPx = (resolved: string): number => {
  const cleaned = resolved.replace(/calc\(/g, '(');
  expect(
    /[*/]/.test(cleaned),
    `the declaration "${resolved}" multiplies or divides, which this check does not read`,
  ).toBe(false);
  return cleaned
    .replace(/[()]/g, ' ')
    .split('+')
    .map((term) => term.trim())
    .filter((term) => term !== '')
    .reduce((total, term) => {
      const match = /^(-?\d+(?:\.\d+)?)px$/.exec(term);
      expect(
        match,
        `the term "${term}" of "${resolved}" is not a px length, so the variable it came from has no px value in this check`,
      ).not.toBeNull();
      return total + Number(match?.[1]);
    }, 0);
};

/**
 * Resolves every `var()` of a declaration to a px number, from the variable map of
 * the size, and fails when a name has neither a value in the map nor a fallback
 */
const resolvePx = (declaration: string, size: (typeof SIZE_NAMES)[number]): number => {
  const values = variablePx(size);
  const resolve = (text: string, depth: number): string => {
    expect(depth < 20, `the declaration "${declaration}" nests var() too deeply to resolve`).toBe(
      true,
    );
    const start = text.indexOf('var(');
    if (start === -1) {
      return text;
    }
    let nested = 0;
    let end = -1;
    for (let index = start + 3; index < text.length; index += 1) {
      if (text[index] === '(') {
        nested += 1;
      } else if (text[index] === ')') {
        nested -= 1;
        if (nested === 0) {
          end = index;
          break;
        }
      }
    }
    expect(end, `the declaration "${declaration}" has an unbalanced var()`).toBeGreaterThan(-1);
    const inner = text.slice(start + 4, end);
    const comma = inner.indexOf(',');
    const name = (comma === -1 ? inner : inner.slice(0, comma)).trim();
    const fallback = comma === -1 ? undefined : inner.slice(comma + 1).trim();
    let replacement: number;
    if (name in values) {
      replacement = values[name];
    } else {
      expect(
        fallback,
        `the declaration "${declaration}" reads ${name}, which has no value in this check and no fallback`,
      ).toBeDefined();
      replacement = sumPx(resolve(fallback as string, depth + 1));
    }
    return resolve(`${text.slice(0, start)}(${replacement}px)${text.slice(end + 1)}`, depth + 1);
  };
  return sumPx(resolve(declaration, 0));
};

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
  document.body.appendChild(fixture.nativeElement);
  return fixture;
};

const removeFromDocument = (fixture?: Fixture): void => {
  const element = fixture?.nativeElement as HTMLElement | undefined;
  if (element?.parentElement) {
    element.parentElement.removeChild(element);
  }
};

const nativeMainButton = (fixture: Fixture): HTMLElement => {
  const button = (fixture.nativeElement as HTMLElement).querySelector(
    'dasar-button .dasar-button-native',
  ) as HTMLElement;
  expect(button, 'the chip must render its main native button').not.toBeNull();
  return button;
};

const closeControl = (fixture: Fixture): HTMLElement => {
  const close = (fixture.nativeElement as HTMLElement).querySelector(
    '.chip-close-wrapper',
  ) as HTMLElement;
  expect(close, 'a removable chip must render the .chip-close-wrapper control').not.toBeNull();
  return close;
};

/** The winning declaration of a property for a rendered element, or an empty string */
const winningValue = (element: Element, property: string): string =>
  candidatesFor(element, property)[0]?.value ?? '';

/**
 * The clearance between the label box and the close control box, from the drawn
 * boxes the compiled declarations describe. The chip end is 0, the label ends at
 * the button border plus its reserved end padding, and the close box starts at its
 * inline inset plus the margin it still carries, minus its own width
 */
const clearancePx = (fixture: Fixture, size: (typeof SIZE_NAMES)[number]): number => {
  const reserve = resolvePx(winningValue(nativeMainButton(fixture), 'padding-inline-end'), size);
  const inset = resolvePx(winningValue(closeControl(fixture), 'inset-inline-end'), size);
  const closePadding = resolvePx(winningValue(closeControl(fixture), 'padding'), size);
  const closeBox = CLOSE_ICON_PX + 2 * closePadding;
  return NATIVE_BORDER_PX + reserve - (inset + CLOSE_END_MARGIN_PX + closeBox);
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

describe('DasarChip design off layout: the main button reserves the close space, contracts 0a and 8.6', () => {
  let fixture: Fixture | undefined;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    removeFromDocument(fixture);
    fixture = undefined;
    designOff();
    TestBed.resetTestingModule();
  });

  for (const size of SIZE_NAMES) {
    it(`reserves the former close space in the end padding of the ${size} main button`, async () => {
      fixture = await createChip({ removable: true, size, label: 'A removable chip' });
      const candidates = candidatesFor(nativeMainButton(fixture), 'padding-inline-end');
      expect(
        candidates[0]?.value,
        `the remove control used to grow the main button, so with the design off the main button must reserve its width, its margins and the former gap as end padding on top of the ${size} inline padding. Contracts 0a and 8.6 and the report finding F1. The rules that match read ${describeCandidates(
          candidates,
        )}`,
      ).toBe(reservation(SIZE_PADDING[size]));
    });
  }

  it('reserves more space on the largest chip than on the smallest, because the chain is per size', async () => {
    const paddingOf = async (size: string): Promise<string> => {
      fixture = await createChip({ removable: true, size, label: 'A removable chip' });
      const value = candidatesFor(nativeMainButton(fixture), 'padding-inline-end')[0]?.value ?? '';
      removeFromDocument(fixture);
      fixture = undefined;
      return value;
    };
    const xs = await paddingOf('xs');
    const xl = await paddingOf('xl');
    expect(xs, 'the xs chip must reserve space').toContain('var(--dasar-btn-padding-horizontal-xs');
    expect(
      xl,
      `each size reserves its own inline padding, so xs and xl cannot share one value. xs reads "${xs}" and xl reads "${xl}"`,
    ).toContain('var(--dasar-btn-padding-horizontal-xl');
  });

  it('reserves the close space and the gap, and nothing of the inline padding, in a fluid chip', async () => {
    fixture = await createChip({ removable: true, fluid: true, size: 'md', label: 'A fluid chip' });
    const candidates = candidatesFor(nativeMainButton(fixture), 'padding-inline-end');
    expect(
      candidates[0]?.value,
      `a fluid chip zeroes the inline padding of the native button, so only the close control and the former gap are left to reserve. Contracts 0a and section 10.1. The rules that match read ${describeCandidates(
        candidates,
      )}`,
    ).toBe(reservation(null));
  });

  it('reserves nothing when the chip is not removable', async () => {
    fixture = await createChip({ removable: false, label: 'A plain chip' });
    const candidates = candidatesFor(nativeMainButton(fixture), 'padding-inline-end');
    expect(
      candidates.length,
      `a chip without a remove control has no space to reserve, so no rule may set the end padding of its main button, but ${describeCandidates(
        candidates,
      )}`,
    ).toBe(0);
  });

  it('reserves the close inset, icon and one gap with the design on, and none of the size padding', async () => {
    designOn();
    fixture = await createChip({ removable: true, size: 'md', label: 'A removable chip' });
    const candidates = candidatesFor(nativeMainButton(fixture), 'padding-inline-end');
    expect(
      candidates.length,
      `the close control sits 4px from the end edge under the design, so the label end needs its own room. The rules that match read ${describeCandidates(
        candidates,
      )}`,
    ).toBe(1);
    expect(
      candidates[0]?.value,
      'the design reservation is the inset, the icon and a gap, not the design off size padding chain',
    ).not.toContain('--dasar-btn-padding-horizontal');
    expect(candidates[0]?.value).toContain('--dasar-chip-close-inset-inline-end');
  });

  for (const size of ['xs', 'xl'] as const) {
    it(`gives the ${size} close control the size font, so its em fallback resolves like the button padding`, async () => {
      fixture = await createChip({ removable: true, size, label: 'A removable chip' });
      const close = (fixture.nativeElement as HTMLElement).querySelector(
        '.chip-close-wrapper',
      ) as HTMLElement;
      const fontSize = candidatesFor(close, 'font-size')[0];
      expect(
        fontSize?.value,
        `the inline padding of the native button is an em value that scales with the ${size} font size, and the close control sits outside that font size. It has to carry the same font size, or the offset it reads and the padding of the button resolve against different fonts. The rules that match read ${describeCandidates(
          candidatesFor(close, 'font-size'),
        )}`,
      ).toBe(compact(SIZE_FONT[size]));
      expect(
        candidatesFor(close, 'inset-inline-end')[0]?.value,
        `the close offset must read the same chain as the inline padding of the native button, so an app override of a shared spacing variable moves both, plus the border of the native button the sibling close control no longer sits inside. The ${size} chain is ${SIZE_PADDING[size]}`,
      ).toBe(compact(closeInset(SIZE_PADDING[size])));
    });
  }

  it('reads no font token term in the close offset, so a shared spacing override moves the padding and the offset together', async () => {
    fixture = await createChip({ removable: true, size: 'md', label: 'A removable chip' });
    const close = (fixture.nativeElement as HTMLElement).querySelector(
      '.chip-close-wrapper',
    ) as HTMLElement;
    const values = candidatesFor(close, 'inset-inline-end').map((entry) => entry.value);
    expect(
      values[0],
      `the fallback of the offset used to be a font size multiplied out, which an app override of --dasar-space-base cannot move. The rules that match read ${values.join(
        ' AND ',
      )}`,
    ).toBe(compact(closeInset(SIZE_PADDING.md)));
  });

  for (const size of SIZE_NAMES) {
    it(`keeps the committed label clearance on the ${size} chip, fluid and not`, async () => {
      const measured: string[] = [];
      for (const fluid of [false, true]) {
        fixture = await createChip({ removable: true, size, fluid, label: 'A removable chip' });
        const clearance = clearancePx(fixture, size);
        measured.push(`${fluid ? 'fluid' : 'plain'} ${clearance}px`);
        expect(
          clearance,
          `a fluid chip once held the close control inside its borderless content box, so its inset was the size inline padding against a zero padding and the close control covered the label from sm up. The inset and the reserved end padding must agree, so the clearance from the label to the close box is the committed ${SIZE_GAP_PX[size]}px gap plus the ${CLOSE_START_MARGIN_PX}px start margin of the close control, in both layouts. The ${size} chip measures ${measured.join(', ')}`,
        ).toBe(SIZE_GAP_PX[size] + CLOSE_START_MARGIN_PX);
        removeFromDocument(fixture);
        fixture = undefined;
      }
      expect(
        measured.length,
        'both the plain and the fluid layout of the size must be measured',
      ).toBe(2);
    });
  }
});
