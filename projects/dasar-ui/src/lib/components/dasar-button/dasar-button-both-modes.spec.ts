import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton } from './dasar-button';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Contracts sections 7, 10 and 11: the fixes that apply in both modes.
 *
 * DR-09 and A2 give every variant ring the shared fallback `--dasar-ds-focus-ring-color`,
 * because every current ring is below 3:1 against its own surface.
 * DR-14 and DR-15 give `fluid` back a visible ring.
 * DR-40 removes every `!important` from the fluid path, so a plain app style wins.
 * DR-11 covers every animated appearance, not only the pressed appearance, in reduced motion.
 *
 * A test that only checks that a rule exists is not enough here: the tests also
 * check that the rule matches the rendered element with the design marker off,
 * and that it is late enough and strong enough to beat the rule it replaces.
 */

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

const withoutState = (selector: string): string =>
  plainSelector(selector).replace(
    /:hover|:focus-visible|:focus|:active|:not\(:disabled\)|:disabled/g,
    '',
  );

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const matchesWithoutState = (selector: string, element: Element): boolean =>
  matchingPartWithoutState(selector, element) !== null;

const matchingPartWithoutState = (selector: string, element: Element): string | null => {
  for (const part of selector.split(',')) {
    const bare = withoutState(part.trim());
    try {
      if (element.matches(bare)) return part.trim();
    } catch {
      continue;
    }
  }
  return null;
};

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const declaredNames = (style: CSSStyleDeclaration): string[] => {
  const names: string[] = [];
  for (let position = 0; position < style.length; position += 1) {
    names.push(style.item(position));
  }
  return names;
};

const importantNames = (style: CSSStyleDeclaration): string[] =>
  declaredNames(style).filter((name) => style.getPropertyPriority(name) !== '');

const styleOf = (element: Element): Map<string, string> => {
  const merged = new Map<string, string>();
  for (const rule of collectRules()) {
    if (rule.media) continue;
    if (!matchesAny(rule.selector, element)) continue;
    for (const name of declaredNames(rule.style)) {
      merged.set(name, rule.style.getPropertyValue(name));
    }
  }
  return merged;
};

const setButtonInput = (fixture: Fixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(`DasarButton declares no "${name}" input: ${String(error)}`);
  }
};

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DasarButton] }).compileComponents();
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

const VARIANTS = ['primary', 'success', 'warning', 'danger', 'secondary', 'ghost'] as const;
const APPEARANCES = ['solid', 'subtle', 'outline', 'elevated', 'pressed'] as const;

describe('DasarButton focus ring in both modes', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
  });

  for (const variant of VARIANTS) {
    it(`gives the ${variant} focus ring the shared fallback that meets 3 to 1`, async () => {
      const fixture = await createButton({ variant });
      const native = nativeOf(fixture);
      const rule = collectRules().find(
        (entry) =>
          entry.media === null &&
          !isDesignScoped(entry.selector) &&
          /:focus-visible/.test(entry.selector) &&
          matchesWithoutState(entry.selector, native) &&
          compact(entry.style.getPropertyValue('outline')).includes(
            `--dasar-btn-${variant}-focus-ring`,
          ),
      );
      expect(
        rule,
        `contracts section 7.3 keeps one focus rule per variant and every one must read var(--dasar-btn-${variant}-focus-ring, ...)`,
      ).toBeDefined();
      if (!rule) return;
      const outline = compact(rule.style.getPropertyValue('outline'));
      expect(
        outline,
        `A2 and DR-09 replace the ${variant} ring fallback with var(--dasar-ds-focus-ring-color), because the current ring is below 3 to 1 against its own surface`,
      ).toContain(
        compact('var(--dasar-btn-' + variant + '-focus-ring, var(--dasar-ds-focus-ring-color))'),
      );
      expect(
        outline,
        `the ${variant} ring must not fall back to a theme surface or border token any more`,
      ).not.toContain('--dasar-theme-');
      expect(outline, 'contracts section 7.3 keeps the 3px width with the design off').toContain(
        '3px',
      );
    });
  }

  it('keeps one ring colour rule per variant, all six present in the sheet', async () => {
    const fixture = await createButton();
    expect(nativeOf(fixture)).not.toBeNull();
    for (const variant of VARIANTS) {
      const rules = collectRules().filter(
        (entry) =>
          entry.media === null &&
          /:focus-visible/.test(entry.selector) &&
          entry.selector.includes(`.${variant}`),
      );
      expect(rules.length, `the ${variant} focus rule must exist`).toBeGreaterThan(0);
    }
  });

  it('takes the ring width and offset from the design tokens with the design on', async () => {
    const service = TestBed.inject(DasarThemeService) as any;
    if (typeof service?.setNewDesign !== 'function') {
      throw new Error(
        'DasarThemeService.setNewDesign is missing, so the design cannot be turned on',
      );
    }
    service.setNewDesign(true);
    try {
      const fixture = await createButton({ variant: 'primary' });
      const native = nativeOf(fixture);
      const rule = collectRules().find(
        (entry) =>
          entry.media === null &&
          isDesignScoped(entry.selector) &&
          /:focus-visible/.test(entry.selector) &&
          matchesWithoutState(entry.selector, native) &&
          compact(entry.style.getPropertyValue('outline')).includes('--dasar-ds-focus-ring-width'),
      );
      expect(
        rule,
        'contracts section 7.3 takes the ring width and offset from --dasar-ds-focus-ring-width and --dasar-ds-focus-ring-offset with the design on',
      ).toBeDefined();
      if (!rule) return;
      expect(compact(rule.style.getPropertyValue('outline'))).toContain(
        compact('var(--dasar-ds-focus-ring-width)'),
      );
      const offset =
        rule.style.getPropertyValue('outline-offset') || rule.style.getPropertyValue('outline');
      expect(
        compact(offset),
        'contracts section 7.3 takes the ring offset from --dasar-ds-focus-ring-offset with the design on',
      ).toContain(compact('var(--dasar-ds-focus-ring-offset)'));
    } finally {
      service.setNewDesign(false);
      document.documentElement.removeAttribute('data-dasar-design');
    }
  });

  it('gives a fluid button a visible focus ring from the shared button ring key', async () => {
    const fixture = await createButton({ fluid: true });
    const native = nativeOf(fixture);
    const fluidRules = collectRules().filter(
      (entry) =>
        entry.media === null &&
        entry.selector.includes('fluid') &&
        matchesWithoutState(entry.selector, native),
    );
    expect(fluidRules.length, 'the stylesheet must keep its fluid rules').toBeGreaterThan(0);
    const outline = compact(styleOf(native).get('outline') ?? '');
    const ringRule = fluidRules.find((entry) =>
      compact(entry.style.getPropertyValue('outline')).includes(
        compact('var(--dasar-btn-focus-ring, var(--dasar-ds-focus-ring-color))'),
      ),
    );
    expect(
      ringRule,
      'A3, DR-14 and DR-15 require outline: 3px solid var(--dasar-btn-focus-ring, var(--dasar-ds-focus-ring-color)) on the fluid focus state, where the sheet has outline: none !important today',
    ).toBeDefined();
    expect(outline, 'a fluid button must not end up with the ring removed').not.toBe('none');
  });
});

describe('DasarButton fluid overrides without important', () => {
  beforeEach(async () => {
    await configure();
  });

  it('declares no important in any fluid rule', async () => {
    const fixture = await createButton({ fluid: true });
    const native = nativeOf(fixture);
    const fluidRules = collectRules().filter(
      (entry) =>
        entry.media === null &&
        entry.selector.includes('fluid') &&
        matchesWithoutState(entry.selector, native),
    );
    expect(fluidRules.length, 'the stylesheet must keep its fluid rules').toBeGreaterThan(0);
    const offenders = fluidRules.flatMap((entry) =>
      importantNames(entry.style).map((name) => `${entry.selector} { ${name} }`),
    );
    expect(
      offenders,
      `A8 and DR-40 remove every important from the fluid path, so a documented app override wins without important. These still have one: ${offenders.join(', ')}`,
    ).toEqual([]);
  });

  it('lets a plain app inline style win over the fluid rule', async () => {
    const fixture = await createButton({ fluid: true, 'button-style': { backgroundColor: 'red' } });
    const native = nativeOf(fixture);
    expect(
      native.style.getPropertyValue('background-color'),
      'the button-style input writes an inline style',
    ).toBe('red');
    expect(
      window.getComputedStyle(native).backgroundColor,
      'A8 and DR-40: once the fluid rule has no important, an inline app style beats it, which it cannot do today',
    ).toBe('rgb(255, 0, 0)');
  });

  it('keeps every value the fluid rule sets, now without important', async () => {
    const fixture = await createButton({ fluid: true });
    const style = styleOf(nativeOf(fixture));
    const expected: [string, string[]][] = [
      ['transparent', ['background-color']],
      ['transparent', ['border-color', 'border']],
      ['none', ['box-shadow']],
      ['0', ['border-radius']],
      ['inherit', ['color']],
      ['auto', ['height']],
      ['100%', ['width']],
      ['0', ['padding']],
    ];
    for (const [value, names] of expected) {
      const declared = names.flatMap((name) => {
        const raw = style.get(name);
        return raw ? [compact(raw)] : [];
      });
      expect(
        declared.some((entry) => entry === compact(value) || entry.startsWith(compact(value))),
        `the fluid rule must still set ${names.join(' or ')} to ${value}, and it declares ${JSON.stringify(declared)}`,
      ).toBe(true);
    }
  });

  it('keeps the fluid rule last in the sheet so it still beats every variant and appearance rule', async () => {
    const fixture = await createButton({ fluid: true, variant: 'primary', appearance: 'solid' });
    const native = nativeOf(fixture);
    const rules = collectRules();
    const fluid = rules.filter(
      (entry) =>
        entry.media === null &&
        entry.selector.includes('fluid') &&
        matchesWithoutState(entry.selector, native),
    );
    expect(fluid.length, 'the stylesheet must keep its fluid rules').toBeGreaterThan(0);
    const lastFluid = fluid[fluid.length - 1];
    const variantRule = rules.find(
      (entry) =>
        entry.media === null &&
        !isDesignScoped(entry.selector) &&
        /\.dasar-button-native\.primary\b/.test(entry.selector) &&
        matchesWithoutState(entry.selector, native),
    );
    expect(variantRule, 'the primary variant rule must exist').toBeDefined();
    if (!variantRule) return;
    expect(
      lastFluid.index,
      'contracts section 10.1 keeps the fluid rule last in the file, so it still wins over every variant and appearance rule by order',
    ).toBeGreaterThan(variantRule.index);
    expect(
      specificity(matchingPartWithoutState(lastFluid.selector, native) ?? lastFluid.selector),
      'the fluid rule must be at least as strong as .dasar-button-native.primary and strong enough to beat the appearance and icon only rules, see the correction in the contracts section 10.1',
    ).toBeGreaterThanOrEqual(2);
  });
});

describe('DasarButton reduced motion in both modes', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
  });

  const reducedRules = (): FoundRule[] =>
    collectRules().filter(
      (entry) => entry.media !== null && /prefers-reduced-motion/.test(entry.media),
    );

  const zeroesTransitions = (style: CSSStyleDeclaration): boolean => {
    const transition = compact(style.getPropertyValue('transition'));
    const duration = compact(style.getPropertyValue('transition-duration'));
    const property = compact(style.getPropertyValue('transition-property'));
    if (duration === '0s' || duration === '0ms' || duration === '0') return true;
    if (duration && /^(0s|0ms)(,(0s|0ms))*$/.test(duration)) return true;
    if (transition === 'none' || transition.startsWith('all0s') || transition.startsWith('none')) {
      return true;
    }
    return property === 'none';
  };

  it('covers every appearance and every variant, not only the pressed appearance', async () => {
    const uncovered: string[] = [];
    for (const variant of VARIANTS) {
      for (const appearance of APPEARANCES) {
        const fixture = await createButton({ variant, appearance });
        const native = nativeOf(fixture);
        const hoverRule = collectRules().find(
          (entry) =>
            entry.media === null &&
            !isDesignScoped(entry.selector) &&
            /:hover/.test(entry.selector) &&
            matchesWithoutState(entry.selector, native),
        );
        const baseSpecificity = hoverRule
          ? specificity(matchingPartWithoutState(hoverRule.selector, native) ?? hoverRule.selector)
          : 1;
        const covering = reducedRules().filter(
          (entry) => matchesWithoutState(entry.selector, native) && zeroesTransitions(entry.style),
        );
        const strong = covering.filter(
          (entry) =>
            specificity(matchingPartWithoutState(entry.selector, native) ?? entry.selector) >=
            baseSpecificity,
        );
        if (strong.length === 0) uncovered.push(`${variant}/${appearance}`);
      }
    }
    expect(
      uncovered,
      `DR-11 requires reduced motion to cover every animated appearance, and today only the pressed appearance is covered. Uncovered: ${uncovered.join(', ')}`,
    ).toEqual([]);
  });

  it('still zeroes the pressed appearance duration', async () => {
    const fixture = await createButton({ appearance: 'pressed' });
    const native = nativeOf(fixture);
    const covering = reducedRules().filter(
      (entry) => matchesWithoutState(entry.selector, native) && zeroesTransitions(entry.style),
    );
    expect(covering.length, 'the pressed appearance reduced motion rule must stay').toBeGreaterThan(
      0,
    );
  });
});
