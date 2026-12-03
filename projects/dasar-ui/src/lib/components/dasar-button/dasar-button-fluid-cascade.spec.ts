import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton } from './dasar-button';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Contracts section 10.1, corrected: the fluid override carries no `!important`
 * and still wins over every variant, appearance, size, icon only and state rule
 * in both modes, so an app that used fluid with those combinations keeps the
 * look it has today, and a plain style input still wins over it.
 *
 * The check reads the emitted style text and resolves the cascade itself, so it
 * depends on the selectors and the order Angular emits rather than on a rule
 * that merely exists. A declaration is chosen by importance, then specificity,
 * then order, which is the cascade for rules of one origin.
 *
 * The pressed variants paint their gradient through the `background` shorthand,
 * which is a pre-existing behaviour this task does not change, so the paint
 * property checked here is `background-color`, the one the fluid rule sets.
 */

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

interface Winning {
  selector: string;
  part: string;
  value: string;
  important: boolean;
  weight: number;
  index: number;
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

// `:where()` adds no specificity, so the design marker keeps working as an
// ancestor test while the rest of the selector matches the rendered element
const plainSelector = (selector: string): string => selector.replace(/:where\(([^()]*)\)/g, '$1');

// The same selector with the interaction pseudo classes it can be in removed, so
// a hover or a focus rule can be weighed against the rule it has to beat. The
// disabled pseudo classes are kept, because an enabled button matches
// `:not(:disabled)` and never `:disabled`
const bareSelector = (selector: string): string =>
  plainSelector(selector).replace(/:(hover|focus-visible|focus|active)\b/g, '');

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const matchingPart = (selector: string, element: Element, withState: boolean): string | null => {
  for (const part of selector.split(',')) {
    const bare = withState ? bareSelector(part.trim()) : plainSelector(part.trim());
    try {
      if (element.matches(bare)) return part.trim();
    } catch {
      continue;
    }
  }
  return null;
};

const winning = (element: Element, property: string, withState: boolean): Winning | null => {
  const entries: Winning[] = [];
  for (const rule of collectRules()) {
    if (rule.media) continue;
    const value = rule.style.getPropertyValue(property);
    if (!value) continue;
    const part = matchingPart(rule.selector, element, withState);
    if (part === null) continue;
    entries.push({
      selector: rule.selector,
      part,
      value: value.replace(/\s+/g, ' ').trim(),
      important: rule.style.getPropertyPriority(property) !== '',
      weight: specificity(part),
      index: rule.index,
    });
  }
  if (entries.length === 0) return null;
  return entries.sort(
    (left, right) =>
      Number(right.important) - Number(left.important) ||
      right.weight - left.weight ||
      right.index - left.index,
  )[0];
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const setButtonInput = (fixture: ComponentFixture<DasarButton>, name: string, value: unknown) => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(`DasarButton declares no "${name}" input: ${String(error)}`);
  }
};

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DasarButton] }).compileComponents();
};

const createButton = async (
  inputs: Record<string, unknown> = {},
): Promise<ComponentFixture<DasarButton>> => {
  const fixture = TestBed.createComponent(DasarButton);
  for (const [name, value] of Object.entries(inputs)) setButtonInput(fixture, name, value);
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

const turnDesignOff = (): void => {
  const service = TestBed.inject(DasarThemeService) as any;
  if (typeof service?.setNewDesign === 'function') service.setNewDesign(false);
  document.documentElement.removeAttribute('data-dasar-design');
};

const VARIANTS = ['primary', 'success', 'warning', 'danger', 'secondary', 'ghost'] as const;
const APPEARANCES = ['solid', 'subtle', 'outline', 'elevated', 'pressed'] as const;
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

/**
 * The declarations the fluid rule owns, with the value it sets in both modes. The
 * reader returns the serialised value, so a zero comes back as 0px
 */
const FLUID_PROPERTIES: [string, string][] = [
  ['background-color', 'transparent'],
  ['border-color', 'transparent'],
  ['box-shadow', 'none'],
  ['border-radius', '0px'],
  ['padding', '0px'],
  ['width', '100%'],
  ['height', 'auto'],
  ['color', 'inherit'],
];

/** The declarations the fluid hover and active block owns */
const FLUID_STATE_PROPERTIES: [string, string][] = [
  ['background-color', 'transparent'],
  ['border-color', 'transparent'],
  ['color', 'inherit'],
  ['filter', 'none'],
];

const fluidProblems = (element: Element, withState: boolean): string[] => {
  const problems: string[] = [];
  const properties = withState ? FLUID_STATE_PROPERTIES : FLUID_PROPERTIES;
  for (const [property, expected] of properties) {
    const winner = winning(element, property, withState);
    if (!winner) {
      problems.push(`${property} has no declaration at all, so the fluid rule cannot win it`);
      continue;
    }
    if (!winner.part.includes('fluid')) {
      problems.push(
        `${property} is won by ${winner.part} at weight ${winner.weight}, above the fluid rule, so the look changes with the design off`,
      );
      continue;
    }
    if (winner.important) {
      problems.push(`${property} wins with an important declaration, which A8 and DR-40 remove`);
      continue;
    }
    if (compact(winner.value) !== compact(expected)) {
      problems.push(
        `${property} is ${winner.value} in the fluid rule, and the contract expects ${expected}`,
      );
    }
  }
  return problems;
};

describe('DasarButton fluid cascade with the design off', () => {
  beforeEach(async () => {
    await configure();
  });

  for (const variant of VARIANTS) {
    // one test per variant keeps each test well inside the default time limit
    it(`wins every property for the ${variant} variant in every appearance`, async () => {
      const problems: string[] = [];
      for (const appearance of APPEARANCES) {
        const fixture = await createButton({ fluid: true, variant, appearance });
        const native = nativeOf(fixture);
        for (const problem of fluidProblems(native, false)) {
          problems.push(`${variant}/${appearance}: ${problem}`);
        }
        fixture.destroy();
      }
      expect(problems, problems.join('\n')).toEqual([]);
    });
  }

  it('wins every property for an icon only button in every size', async () => {
    const problems: string[] = [];
    for (const size of SIZES) {
      for (const variant of VARIANTS) {
        const fixture = await createButton({
          fluid: true,
          'icon-only': true,
          size,
          variant,
        });
        for (const problem of fluidProblems(nativeOf(fixture), false)) {
          problems.push(`icon-only ${size} ${variant}: ${problem}`);
        }
        fixture.destroy();
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  for (const variant of VARIANTS) {
    it(`wins every property of the hover and active block for the ${variant} variant`, async () => {
      const problems: string[] = [];
      for (const appearance of APPEARANCES) {
        const fixture = await createButton({ fluid: true, variant, appearance });
        for (const problem of fluidProblems(nativeOf(fixture), true)) {
          problems.push(`${variant}/${appearance}: ${problem}`);
        }
        fixture.destroy();
      }
      expect(problems, problems.join('\n')).toEqual([]);
    });
  }

  it('keeps the fluid focus ring over the variant focus ring', async () => {
    const problems: string[] = [];
    for (const variant of VARIANTS) {
      const fixture = await createButton({ fluid: true, variant });
      const native = nativeOf(fixture);
      const winner = winning(native, 'outline', true);
      if (!winner) {
        problems.push(`${variant}: no outline declaration matches a focused fluid button`);
      } else if (!winner.part.includes('fluid')) {
        problems.push(`${variant}: the focused fluid button takes its ring from ${winner.part}`);
      } else if (!compact(winner.value).includes('3px')) {
        problems.push(`${variant}: the fluid ring is ${winner.value} and must stay 3px`);
      } else if (!compact(winner.value).includes('--dasar-btn-focus-ring')) {
        problems.push(`${variant}: the fluid ring must read --dasar-btn-focus-ring`);
      }
      fixture.destroy();
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  it('still lets an inline button style win over the fluid rule', async () => {
    for (const variant of VARIANTS) {
      const fixture = await createButton({
        fluid: true,
        variant,
        'button-style': { backgroundColor: 'red', color: 'red' },
      });
      const native = nativeOf(fixture);
      expect(native.style.getPropertyValue('background-color')).toBe('red');
      expect(
        window.getComputedStyle(native).backgroundColor,
        `A8 and DR-40 keep the style input winning over the ${variant} fluid rule`,
      ).toBe('rgb(255, 0, 0)');
      expect(
        window.getComputedStyle(native).color,
        `A8 and DR-40 keep the style input winning over the ${variant} fluid rule`,
      ).toBe('rgb(255, 0, 0)');
      fixture.destroy();
    }
  });
});

describe('DasarButton fluid cascade with the design on', () => {
  beforeEach(async () => {
    await configure();
    turnDesignOn();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('wins every property for every variant and every appearance', async () => {
    const problems: string[] = [];
    for (const variant of VARIANTS) {
      for (const appearance of APPEARANCES) {
        const fixture = await createButton({ fluid: true, variant, appearance });
        for (const problem of fluidProblems(nativeOf(fixture), false)) {
          problems.push(`${variant}/${appearance}: ${problem}`);
        }
        fixture.destroy();
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  it('wins every property for an icon only button in every size', async () => {
    const problems: string[] = [];
    for (const size of SIZES) {
      for (const variant of VARIANTS) {
        const fixture = await createButton({ fluid: true, 'icon-only': true, size, variant });
        for (const problem of fluidProblems(nativeOf(fixture), false)) {
          problems.push(`icon-only ${size} ${variant}: ${problem}`);
        }
        fixture.destroy();
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  it('wins every property of the hover and active block over the design hover rules', async () => {
    const problems: string[] = [];
    for (const variant of VARIANTS) {
      for (const appearance of APPEARANCES) {
        const fixture = await createButton({ fluid: true, variant, appearance });
        for (const problem of fluidProblems(nativeOf(fixture), true)) {
          problems.push(`${variant}/${appearance}: ${problem}`);
        }
        fixture.destroy();
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  it('keeps the fluid focus ring over the design ring rule, with the design width and offset', async () => {
    const problems: string[] = [];
    for (const variant of VARIANTS) {
      const fixture = await createButton({ fluid: true, variant });
      const native = nativeOf(fixture);
      const winner = winning(native, 'outline', true);
      const offset = winning(native, 'outline-offset', true);
      if (!winner) {
        problems.push(`${variant}: no outline declaration matches a focused fluid button`);
      } else if (!winner.part.includes('fluid')) {
        problems.push(`${variant}: the focused fluid button takes its ring from ${winner.part}`);
      } else if (!compact(winner.value).includes('var(--dasar-ds-focus-ring-width)')) {
        problems.push(
          `${variant}: the fluid ring is ${winner.value} and must take its width from var(--dasar-ds-focus-ring-width) with the design on`,
        );
      } else if (!compact(winner.value).includes('--dasar-btn-focus-ring')) {
        problems.push(`${variant}: the fluid ring must read --dasar-btn-focus-ring`);
      }
      if (!offset) {
        problems.push(`${variant}: no outline-offset declaration matches a focused fluid button`);
      } else if (!compact(offset.value).includes('var(--dasar-ds-focus-ring-offset)')) {
        problems.push(
          `${variant}: the fluid ring offset is ${offset.value} and must come from var(--dasar-ds-focus-ring-offset) with the design on`,
        );
      }
      fixture.destroy();
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  it('still lets an inline button style win over the fluid rule', async () => {
    for (const variant of VARIANTS) {
      const fixture = await createButton({
        fluid: true,
        variant,
        'button-style': { backgroundColor: 'red' },
      });
      const native = nativeOf(fixture);
      expect(native.style.getPropertyValue('background-color')).toBe('red');
      expect(
        window.getComputedStyle(native).backgroundColor,
        `A8 and DR-40 keep the style input winning over the ${variant} fluid rule`,
      ).toBe('rgb(255, 0, 0)');
      fixture.destroy();
    }
  });
});
