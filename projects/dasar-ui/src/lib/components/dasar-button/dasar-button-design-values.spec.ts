import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton, DasarButtonComponent } from './dasar-button';
import { DasarButtonGroup } from '../dasar-button-group/dasar-button-group';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Contracts sections 4.1, 4.2, 4.3 and 0a: the design on values, each written as
 * `var(--dasar-<component>-<key>, <design value>)`, so the current component
 * variable still wins first, and the target pseudo element of the approved method.
 *
 * The tests read the style text Angular adds to the test document while the
 * component is rendered, check that the design rule matches the right element,
 * that it comes after the base rule it replaces with at least the same weight,
 * and that it stops matching when the design marker is off.
 */

@Component({
  selector: 'test-button-target-group-host',
  standalone: true,
  imports: [DasarButtonComponent, DasarButtonGroup],
  template: `<dasar-button-group [attached]="true" [orientation]="orientation">
    <dasar-button>A</dasar-button>
    <dasar-button>B</dasar-button>
    <dasar-button>C</dasar-button>
  </dasar-button-group>`,
})
class TargetGroupHost {
  orientation: 'horizontal' | 'vertical' = 'horizontal';
}

type Fixture = ComponentFixture<DasarButton>;

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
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
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index, media });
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

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

// A sum in a calc is written as the contract writes it; the order of the two
// spacing tokens inside it does not change the value, so it is sorted here
const canonical = (value: string): string =>
  compact(value).replace(
    /calc\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g,
    (_match, body: string) => `calc(${body.split('+').sort().join('+')})`,
  );

const matchesWithoutState = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    const bare = plainSelector(part.trim()).replace(
      /:hover|:focus-visible|:focus|:active|:not\(:disabled\)|:disabled/g,
      '',
    );
    try {
      return element.matches(bare);
    } catch {
      return false;
    }
  });

interface CascadeEntry {
  selector: string;
  part: string;
  value: string;
  weight: number;
  index: number;
  important: boolean;
}

/**
 * The declaration that wins a property in the pressed state without a hover.
 * A part that needs a hover, an active pointer or a focus cannot match a pressed
 * button under the keyboard, so it takes no part in that cascade. A rule in a
 * media condition is left out, because the reduced motion block zeroes the
 * durations only when the reader asks for it
 */
const pressedWinner = (element: Element, property: string): CascadeEntry | null => {
  const found: CascadeEntry[] = [];
  for (const rule of collectRules()) {
    if (rule.media !== null) continue;
    const value = rule.style.getPropertyValue(property);
    if (!value) continue;
    for (const rawPart of rule.selector.split(',')) {
      const part = rawPart.trim();
      if (/::|:hover|:active|:focus/.test(part)) continue;
      let matches = false;
      try {
        matches = element.matches(plainSelector(part));
      } catch {
        matches = false;
      }
      if (!matches) continue;
      found.push({
        selector: rule.selector,
        part,
        value: value.replace(/\s+/g, ' ').trim(),
        weight: specificity(part),
        index: rule.index,
        important: rule.style.getPropertyPriority(property) !== '',
      });
    }
  }
  if (found.length === 0) return null;
  return found.sort(
    (left, right) =>
      Number(right.important) - Number(left.important) ||
      right.weight - left.weight ||
      right.index - left.index,
  )[0];
};

/** The design motion pair, from the transition shorthand or from its longhands. */
const setsDesignMotion = (style: CSSStyleDeclaration): boolean => {
  const shorthand = compact(style.getPropertyValue('transition'));
  if (shorthand.includes(compact('var(--dasar-ds-duration-150) var(--dasar-ds-easing)'))) {
    return true;
  }
  const duration = compact(style.getPropertyValue('transition-duration'));
  const timing = compact(style.getPropertyValue('transition-timing-function'));
  return (
    duration.includes(compact('var(--dasar-ds-duration-150)')) &&
    timing.includes(compact('var(--dasar-ds-easing)'))
  );
};

interface Winner {
  selector: string;
  value: string;
  weight: number;
  index: number;
  important: boolean;
}

/**
 * The win of an inline padding declaration by important, then weight, then
 * document order. A shorthand that holds a `var()` is not expanded by the
 * CSSOM, so the shorthand value is used when the longhand is absent. `styleOf`
 * only merges in document order, so it cannot answer which rule wins
 */
const inlinePaddingWinner = (element: Element): Winner | null => {
  const found: Winner[] = [];
  for (const rule of collectRules()) {
    if (rule.media !== null) continue;
    const value =
      rule.style.getPropertyValue('padding-left') ||
      rule.style.getPropertyValue('padding-inline-start') ||
      rule.style.getPropertyValue('padding');
    if (!value) continue;
    for (const rawPart of rule.selector.split(',')) {
      const part = rawPart.trim();
      if (!matchesAny(part, element)) continue;
      found.push({
        selector: rule.selector,
        value: value.replace(/\s+/g, ' ').trim(),
        weight: specificity(part),
        index: rule.index,
        important: rule.style.getPropertyPriority('padding') !== '',
      });
    }
  }
  if (found.length === 0) return null;
  return found.sort(
    (left, right) =>
      Number(right.important) - Number(left.important) ||
      right.weight - left.weight ||
      right.index - left.index,
  )[0];
};

const styleOf = (element: Element): Map<string, string> => {
  const merged = new Map<string, string>();
  for (const rule of collectRules()) {
    if (rule.media) continue;
    if (!matchesAny(rule.selector, element)) continue;
    for (let position = 0; position < rule.style.length; position += 1) {
      const name = rule.style.item(position);
      merged.set(name, rule.style.getPropertyValue(name));
    }
  }
  return merged;
};

const valueOf = (style: Map<string, string>, names: string[]): string => {
  for (const name of names) {
    const value = style.get(name);
    if (value) return value.replace(/\s+/g, ' ').trim();
  }
  return '';
};

const setButtonInput = (fixture: Fixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(`DasarButton declares no "${name}" input: ${String(error)}`);
  }
};

const configure = async (imports: unknown[] = [DasarButton]): Promise<void> => {
  await TestBed.configureTestingModule({ imports: imports as never[] }).compileComponents();
};

const createButton = async (inputs: Record<string, unknown> = {}): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DasarButton);
  for (const [name, value] of Object.entries(inputs)) {
    setButtonInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const hostOf = (fixture: ComponentFixture<unknown>): HTMLElement =>
  fixture.nativeElement as HTMLElement;

const nativeOf = (fixture: ComponentFixture<unknown>): HTMLButtonElement => {
  const button = hostOf(fixture).querySelector('button.dasar-button-native');
  expect(button, 'the button component must render one native button').not.toBeNull();
  return button as HTMLButtonElement;
};

const contentOf = (fixture: ComponentFixture<unknown>): HTMLElement | null =>
  hostOf(fixture).querySelector('.dasar-button-content');

const turnDesignOn = (): DasarThemeService => {
  const service = TestBed.inject(DasarThemeService) as any;
  if (typeof service?.setNewDesign !== 'function') {
    throw new Error(
      'DasarThemeService.setNewDesign is missing, so the design marker cannot be turned on',
    );
  }
  service.setNewDesign(true);
  return service;
};

const turnDesignOff = (service: DasarThemeService | null): void => {
  const anyService = service as any;
  if (typeof anyService?.setNewDesign === 'function') anyService.setNewDesign(false);
  document.documentElement.removeAttribute('data-dasar-design');
};

const withDesign = async (on: boolean, body: () => Promise<void> | void): Promise<void> => {
  const service = on ? turnDesignOn() : null;
  try {
    await body();
  } finally {
    turnDesignOff(service);
  }
};

const SIZE_ROWS = [
  {
    size: 'xs',
    height: 'var(--dasar-btn-height-xs, var(--dasar-ds-control-height-xs))',
    padding: 'var(--dasar-btn-padding-horizontal-xs, var(--dasar-ds-space-8))',
    gap: 'var(--dasar-btn-gap, var(--dasar-ds-space-4))',
    font: 'var(--dasar-ds-font-size-12)',
    lineHeight: 'var(--dasar-ds-line-height-12)',
  },
  {
    size: 'sm',
    // The control height token supplies a minimum so wrapped labels can grow
    height: 'var(--dasar-btn-height-sm, var(--dasar-ds-control-height-sm))',
    padding: 'var(--dasar-btn-padding-horizontal-sm, var(--dasar-ds-space-8))',
    gap: 'var(--dasar-btn-gap, var(--dasar-ds-space-4))',
    font: 'var(--dasar-ds-font-size-14)',
    lineHeight: 'var(--dasar-ds-line-height-14)',
  },
  {
    size: 'md',
    height: 'var(--dasar-btn-height-md, var(--dasar-ds-control-height-md))',
    padding: 'var(--dasar-btn-padding-horizontal-md, var(--dasar-ds-space-16))',
    gap: 'var(--dasar-btn-gap, var(--dasar-ds-space-8))',
    font: 'var(--dasar-ds-font-size-14)',
    lineHeight: 'var(--dasar-ds-line-height-14)',
  },
  {
    size: 'lg',
    height: 'var(--dasar-btn-height-lg, var(--dasar-ds-control-height-lg))',
    padding: 'var(--dasar-btn-padding-horizontal-lg, var(--dasar-ds-space-16))',
    gap: 'var(--dasar-btn-gap, var(--dasar-ds-space-8))',
    font: 'var(--dasar-ds-font-size-16)',
    lineHeight: 'var(--dasar-ds-line-height-16)',
  },
  {
    size: 'xl',
    height: 'var(--dasar-btn-height-xl, var(--dasar-ds-control-height-xl))',
    padding: 'var(--dasar-btn-padding-horizontal-xl, var(--dasar-ds-space-24))',
    gap: 'var(--dasar-btn-gap, var(--dasar-ds-space-8))',
    font: 'var(--dasar-ds-font-size-20)',
    lineHeight: 'var(--dasar-ds-line-height-20)',
  },
] as const;

const RADIUS_ROWS = [
  { radius: 'none', chain: 'var(--dasar-btn-radius-none, var(--dasar-ds-radius-0))' },
  { radius: 'xs', chain: 'var(--dasar-btn-radius-xs, var(--dasar-ds-radius-4))' },
  { radius: 'sm', chain: 'var(--dasar-btn-radius-sm, var(--dasar-ds-radius-4))' },
  { radius: 'md', chain: 'var(--dasar-btn-radius-md, var(--dasar-ds-radius-8))' },
  { radius: 'lg', chain: 'var(--dasar-btn-radius-lg, var(--dasar-ds-radius-12))' },
  { radius: 'xl', chain: 'var(--dasar-btn-radius-xl, var(--dasar-ds-radius-16))' },
  { radius: 'full', chain: 'var(--dasar-btn-radius-full, var(--dasar-ds-radius-full))' },
] as const;

const VARIANTS = ['primary', 'success', 'warning', 'danger', 'secondary', 'ghost'] as const;

describe('DasarButton design on sizes', () => {
  let service: DasarThemeService | null = null;

  beforeEach(async () => {
    await configure();
    service = turnDesignOn();
  });

  afterEach(() => {
    turnDesignOff(service);
  });

  for (const row of SIZE_ROWS) {
    it(`gives the size ${row.size} its design height, padding, gap, font size and line height`, async () => {
      const fixture = await createButton({ size: row.size });
      const native = nativeOf(fixture);
      const content = contentOf(fixture);
      const style = styleOf(native);

      expect(
        canonical(valueOf(style, ['min-height', 'min-block-size'])),
        `contracts section 4.1 makes the ${row.size} height a minimum, so a wrapped label can grow the button`,
      ).toBe(canonical(row.height));
      expect(
        style.get('height'),
        `contracts section 9.1 sets height auto for ${row.size} with the design on`,
      ).toBe('auto');
      expect(
        compact(
          valueOf(style, ['padding', 'padding-inline', 'padding-left', 'padding-inline-start']),
        ),
        `the ${row.size} inline padding must use the design chain from contracts section 4.1`,
      ).toContain(compact(row.padding));
      expect(compact(style.get('font-size') ?? '')).toBe(compact(row.font));
      expect(compact(style.get('line-height') ?? '')).toBe(compact(row.lineHeight));

      const gapSource = [style, content ? styleOf(content) : new Map<string, string>()];
      const gaps = gapSource.map((entry) => compact(valueOf(entry, ['gap', 'column-gap'])));
      expect(
        gaps,
        `the ${row.size} gap must come from the same --dasar-btn-gap chain on the native button or the inner element`,
      ).toContain(compact(row.gap));
    });
  }

  it('keeps every size rule after the base size rule it replaces', async () => {
    const fixture = await createButton({ size: 'md' });
    const native = nativeOf(fixture);
    const rules = collectRules();
    const base = rules.find(
      (rule) =>
        !isDesignScoped(rule.selector) &&
        (rule.style.getPropertyValue('height') ?? '').includes('--dasar-btn-height-md') &&
        matchesAny(rule.selector, native),
    );
    const design = rules.find(
      (rule) =>
        isDesignScoped(rule.selector) &&
        (rule.style.getPropertyValue('min-height') ?? '').includes('--dasar-btn-height-md') &&
        matchesAny(rule.selector, native),
    );
    expect(base, 'the base size-md rule must set the current height').toBeDefined();
    expect(
      design,
      'contracts sections 4.1 and 9.1 require a design scoped size-md rule that sets min-height and height auto',
    ).toBeDefined();
    if (!base || !design) return;
    expect(design.index).toBeGreaterThan(base.index);
    expect(specificity(design.selector)).toBeGreaterThanOrEqual(specificity(base.selector));
  });

  it('makes an icon only button square at the design height for every size', async () => {
    for (const row of SIZE_ROWS) {
      const fixture = await createButton({ size: row.size, 'icon-only': true });
      const width = compact(styleOf(nativeOf(fixture)).get('width') ?? '');
      expect(
        width,
        `contracts section 4.1 makes an icon only ${row.size} button square, with width from var(--dasar-btn-icon-size-${row.size}, the same height chain)`,
      ).toContain(compact(`var(--dasar-btn-icon-size-${row.size}`));
      // the size is the shared control height, so a label button, an icon button and a field
      // of the same size are level
      expect(
        width,
        `the icon only ${row.size} width must fall back to the shared control height token`,
      ).toContain(`--dasar-ds-control-height-${row.size}`);
    }
  });

  it('keeps an icon only button at zero inline padding with the design on, so the icon is not clipped', async () => {
    for (const row of SIZE_ROWS) {
      const fixture = await createButton({ size: row.size, 'icon-only': true });
      const winner = inlinePaddingWinner(nativeOf(fixture));
      expect(
        winner,
        `an icon only ${row.size} button needs a winning inline padding declaration`,
      ).not.toBeNull();
      expect(
        winner?.selector ?? '',
        `the winning inline padding rule for an icon only ${row.size} button must be the design rule for icon only buttons`,
      ).toMatch(/data-dasar-design/);
      expect(
        winner?.selector ?? '',
        `the winning inline padding rule for an icon only ${row.size} button must target .dasar-button-native.icon-only`,
      ).toContain('.dasar-button-native.icon-only');
      expect(
        compact(winner?.value ?? ''),
        `an icon only ${row.size} button is square, so it has no room for inline padding: the design size padding of ${row.padding} must not win over the icon only rule, or the inner content box shrinks to a few pixels and clips the icon, which headless Chrome measures at 1280 and 360`,
      ).toMatch(/^0(px|rem|em)?$/);
    }
  });

  for (const row of RADIUS_ROWS) {
    it(`gives the radius name ${row.radius} its design corner after the current component variable`, async () => {
      const fixture = await createButton({ radius: row.radius });
      const native = nativeOf(fixture);
      const value = compact(styleOf(native).get('border-radius') ?? '');
      expect(
        value,
        `contracts section 4.2 gives the radius name ${row.radius} the chain ${row.chain}`,
      ).toBe(compact(row.chain));
    });
  }

  it('keeps the background, border and text colours of the solid primary button with the design on', async () => {
    const colourProperties = [
      'background-color',
      'border-color',
      'border-top-color',
      'color',
      'opacity',
    ];
    const off = styleOf(nativeOf(await createButton()));
    const offValues = colourProperties.map((name) => compact(off.get(name) ?? ''));
    await withDesign(true, async () => {
      const on = styleOf(nativeOf(await createButton()));
      const onValues = colourProperties.map((name) => compact(on.get(name) ?? ''));
      expect(
        onValues,
        'contracts section 4.3 keeps the backgrounds, borders, text colours and disabled opacity in both modes, so only the ring fallback changes',
      ).toEqual(offValues);
    });
  });
});

describe('DasarButton design on motion and elevation', () => {
  let service: DasarThemeService | null = null;

  beforeEach(async () => {
    await configure();
    service = turnDesignOn();
  });

  afterEach(() => {
    turnDesignOff(service);
  });

  it('uses the design duration and easing for the hover transition of all six variants', async () => {
    for (const variant of VARIANTS) {
      const fixture = await createButton({ variant });
      const native = nativeOf(fixture);
      const rule = collectRules().find(
        (entry) =>
          entry.media === null &&
          isDesignScoped(entry.selector) &&
          matchesWithoutState(entry.selector, native) &&
          setsDesignMotion(entry.style),
      );
      expect(
        rule,
        `contracts sections 4.3 and 5.3 give the ${variant} hover transition var(--dasar-ds-duration-150) var(--dasar-ds-easing) with the design on`,
      ).toBeDefined();
    }
  });

  it('gives the pressed state without hover the design duration and the shared design easing, and that rule wins', async () => {
    const fixture = await createButton({ appearance: 'pressed' });
    const native = nativeOf(fixture);
    const duration = pressedWinner(native, 'transition-duration');
    const easing = pressedWinner(native, 'transition-timing-function');

    expect(
      duration,
      'contracts section 4.3 sets the pressed appearance transition duration to var(--dasar-ds-duration-150) with the design on',
    ).toBeDefined();
    if (!duration) return;
    expect(
      isDesignScoped(duration.selector) && duration.part.includes('pressed'),
      `the pressed state must take its transition duration from a design scoped rule that matches the pressed state, and ${duration.part} wins it at weight ${duration.weight}`,
    ).toBe(true);
    expect(
      compact(duration.value),
      'contracts section 4.3 sets the pressed appearance transition duration to var(--dasar-ds-duration-150) with the design on',
    ).toContain(compact('var(--dasar-ds-duration-150)'));

    expect(
      easing,
      'DR-01 and DR-11 give the pressed state the shared design easing as well as the duration, so the literal easing list of the current rule cannot stay',
    ).toBeDefined();
    if (!easing) return;
    expect(
      isDesignScoped(easing.selector) && easing.part.includes('pressed'),
      `the pressed state must take its transition timing function from a design scoped rule that matches the pressed state, and ${easing.part} wins it at weight ${easing.weight}`,
    ).toBe(true);
    expect(
      compact(easing.value),
      'DR-01 and DR-11 give the pressed state the shared design easing, which replaces cubic-bezier(0.4, 0, 0.2, 1), ease, ease',
    ).toContain(compact('var(--dasar-ds-easing)'));
  });

  it('uses the design elevation for the elevated shadow', async () => {
    const fixture = await createButton({ appearance: 'elevated' });
    const value = compact(styleOf(nativeOf(fixture)).get('box-shadow') ?? '');
    expect(
      value,
      'contracts section 4.3 gives the elevated shadow the chain var(--dasar-btn-elevated-shadow, var(--dasar-ds-elevation-2)) with the design on',
    ).toContain(compact('var(--dasar-btn-elevated-shadow, var(--dasar-ds-elevation-2))'));
  });

  it('uses the design elevation for the pressed shadow', async () => {
    const fixture = await createButton({ appearance: 'pressed' });
    const native = nativeOf(fixture);
    const shadowed = collectRules().filter(
      (entry) =>
        entry.media === null &&
        isDesignScoped(entry.selector) &&
        matchesWithoutState(entry.selector, native) &&
        compact(entry.style.getPropertyValue('box-shadow')).includes(
          compact('var(--dasar-btn-pressed-shadow, var(--dasar-ds-elevation-1))'),
        ),
    );
    expect(
      shadowed.length,
      'contracts section 4.3 gives the pressed shadow the chain var(--dasar-btn-pressed-shadow, var(--dasar-ds-elevation-1)) with the design on',
    ).toBeGreaterThan(0);
  });
});

describe('DasarButton target element with the design on', () => {
  let service: DasarThemeService | null = null;
  const target = 'max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))';

  beforeEach(async () => {
    await configure([DasarButton, TargetGroupHost]);
    service = turnDesignOn();
  });

  afterEach(() => {
    turnDesignOff(service);
  });

  it('draws one centred invisible target on the native button that is at least the drawn box', async () => {
    const fixture = await createButton({ size: 'xs' });
    const native = nativeOf(fixture);
    const rule = collectRules().find(
      (entry) =>
        entry.media === null &&
        isDesignScoped(entry.selector) &&
        /::after/.test(entry.selector) &&
        matchesAny(entry.selector, native),
    );
    expect(
      rule,
      'contracts section 0a puts the target on .dasar-button-native::after, centred, with width and height max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))',
    ).toBeDefined();
    if (!rule) return;
    expect(compact(rule.style.getPropertyValue('content'))).toMatch(/^(''|"")$/);
    expect(rule.style.getPropertyValue('position')).toBe('absolute');
    expect(
      compact(rule.style.getPropertyValue('width')),
      'the target width must be max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))',
    ).toBe(compact(target));
    expect(
      compact(rule.style.getPropertyValue('height')),
      'the target height must be max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))',
    ).toBe(compact(target));

    const centredByTransform =
      compact(rule.style.getPropertyValue('transform')) === compact('translate(-50%, -50%)') &&
      rule.style.getPropertyValue('left') === '50%' &&
      rule.style.getPropertyValue('top') === '50%';
    const centredByInset =
      compact(rule.style.getPropertyValue('inset')) === '0' &&
      compact(rule.style.getPropertyValue('margin')) === 'auto';
    expect(
      centredByTransform || centredByInset,
      'contracts section 0a centres the target on the native button',
    ).toBe(true);
  });

  it('keeps the component target variable first, so an app can set it to 0px', async () => {
    const fixture = await createButton();
    const native = nativeOf(fixture);
    const rule = collectRules().find(
      (entry) =>
        entry.media === null &&
        isDesignScoped(entry.selector) &&
        /::after/.test(entry.selector) &&
        matchesAny(entry.selector, native),
    );
    expect(rule, 'the target rule must exist').toBeDefined();
    if (!rule) return;
    expect(
      compact(rule.style.getPropertyValue('width')),
      'contracts section 0a reads --dasar-btn-target-min before the shared --dasar-ds-target-min, so an app that sets 0px removes the enlargement',
    ).toContain(compact('var(--dasar-btn-target-min, var(--dasar-ds-target-min))'));
  });

  it('places the target rule after the base native button rule', async () => {
    const fixture = await createButton();
    const native = nativeOf(fixture);
    const rules = collectRules();
    const base = rules.find(
      (entry) =>
        !isDesignScoped(entry.selector) &&
        (entry.style.getPropertyValue('overflow') ?? '') === 'hidden' &&
        matchesAny(entry.selector, native),
    );
    const targetRule = rules.find(
      (entry) =>
        isDesignScoped(entry.selector) &&
        /::after/.test(entry.selector) &&
        matchesAny(entry.selector, native),
    );
    expect(base, 'the base native button rule must exist').toBeDefined();
    expect(targetRule, 'the design target rule must exist').toBeDefined();
    if (!base || !targetRule) return;
    expect(targetRule.index).toBeGreaterThan(base.index);
  });

  for (const orientation of ['horizontal', 'vertical'] as const) {
    it(`keeps the target on the shared axis closed in an attached ${orientation} group`, async () => {
      const fixture = TestBed.createComponent(TargetGroupHost);
      fixture.componentInstance.orientation = orientation;
      fixture.detectChanges();
      await fixture.whenStable();
      const buttons = Array.from(
        hostOf(fixture).querySelectorAll('.dasar-button-group-container > dasar-button'),
      ) as HTMLElement[];
      expect(buttons.length, 'the group must render three buttons').toBe(3);
      const middle = buttons[1].querySelector('button.dasar-button-native') as HTMLButtonElement;
      const reducedProperty = orientation === 'horizontal' ? 'width' : 'height';
      const rule = collectRules().find(
        (entry) =>
          entry.media === null &&
          isDesignScoped(entry.selector) &&
          /::after/.test(entry.selector) &&
          entry.selector.includes('attached') &&
          entry.selector.includes(orientation) &&
          compact(entry.style.getPropertyValue(reducedProperty)) === '100%' &&
          matchesAny(entry.selector, middle),
      );
      expect(
        rule,
        `contracts section 0a sets the target ${reducedProperty} to 100% in an attached ${orientation} group, so a button never takes a point inside its neighbour`,
      ).toBeDefined();
    });
  }
});
