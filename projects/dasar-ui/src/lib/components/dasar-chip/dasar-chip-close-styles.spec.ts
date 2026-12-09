import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChip } from './dasar-chip';
import { DasarThemeService } from '../../services/theme.service';

/**
 * The close control of a chip, from contracts sections 0a, 5.2, 6, 7.3 and 11 and
 * the report findings F2, F7 and F8.
 *
 * The remove control is a native button beside the main button, so it can no
 * longer inherit the colour of the main button, and a `:host-context` selector
 * cannot match in the global sheet this component emits. The tests read the style
 * text Angular adds to the document for the rendered chip, keep the rules that
 * match the rendered elements and pick the winner by weight and document order.
 *
 * What only a browser can prove is listed for the browser check: a real pointer
 * hover changing the icon colour, the painted corner in each radius, and the
 * contrast of the ring and the icon on each surface.
 */

type Fixture = ComponentFixture<DasarChip>;

interface Candidate {
  selector: string;
  value: string;
  specificity: number;
  index: number;
}

const collectRules = (): { selector: string; style: CSSStyleDeclaration; index: number }[] => {
  const found: { selector: string; style: CSSStyleDeclaration; index: number }[] = [];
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

/**
 * A pointer hover cannot be produced here, so the state pseudo classes are
 * removed from the selector text. What is left is the rule that would apply while
 * the button or the close control is hovered or disabled, and it is still ordered
 * by the weight it has with the state in place
 */
const hoverSelector = (selector: string): string =>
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

const candidatesFor = (element: Element, property: string, hover: boolean): Candidate[] => {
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
        matches = element.matches(hover ? hoverSelector(selector) : plainSelector(selector));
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

const matchesSafely = (element: Element, selector: string): boolean => {
  try {
    return element.matches(selector);
  } catch {
    return false;
  }
};

const VARIANTS = ['primary', 'success', 'warning', 'danger', 'secondary', 'ghost'] as const;
const APPEARANCES = ['solid', 'subtle', 'outline'] as const;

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

const nativeMainButton = (fixture: Fixture): HTMLElement => {
  const button = chipElement(fixture).querySelector('.dasar-button-native') as HTMLElement;
  expect(button, 'the chip must render its main native button').not.toBeNull();
  return button;
};

const closeControl = (fixture: Fixture): HTMLElement => {
  const close = chipElement(fixture).querySelector('.chip-close-wrapper') as HTMLElement;
  expect(close, 'a removable chip must render the .chip-close-wrapper control').not.toBeNull();
  return close;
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

describe('DasarChip remove control colour, contracts sections 0a and 11, finding F2', () => {
  let fixture: Fixture | undefined;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  for (const variant of VARIANTS) {
    for (const appearance of APPEARANCES) {
      it(`paints the ${variant} ${appearance} close control with the colour of the main button`, async () => {
        fixture = await createChip({ removable: true, variant, appearance, label: 'A chip' });
        const main = candidatesFor(nativeMainButton(fixture), 'color', false)[0];
        const close = candidatesFor(closeControl(fixture), 'color', false)[0];
        expect(
          main?.value,
          `the ${variant} ${appearance} main button must declare a text colour for this comparison`,
        ).toBeDefined();
        expect(
          close?.value,
          `the remove control used to sit inside the main button and inherit its colour. With the design off and a ${variant} ${appearance} variant it must take the same colour the main button paints, which is ${main?.value}. The rules that match the close control read ${describeCandidates(
            candidatesFor(closeControl(fixture), 'color', false),
          )}`,
        ).toBe(main?.value);
      });
    }
  }

  for (const variant of VARIANTS) {
    it(`follows the ${variant} button into its hover, disabled and fluid states`, async () => {
      fixture = await createChip({ removable: true, variant, appearance: 'subtle' });
      const mainHover = candidatesFor(nativeMainButton(fixture), 'color', true)[0];
      const closeHover = candidatesFor(closeControl(fixture), 'color', true)[0];
      expect(
        closeHover?.value,
        `while the main button is hovered the close control must show the colour the ${variant} button switches to, which is ${mainHover?.value}. The rules that match the close control read ${describeCandidates(
          candidatesFor(closeControl(fixture), 'color', true),
        )}`,
      ).toBe(mainHover?.value);

      fixture = await createChip({ removable: true, variant, disabled: true });
      const mainDisabled = candidatesFor(nativeMainButton(fixture), 'color', false)[0];
      const closeDisabled = candidatesFor(closeControl(fixture), 'color', false)[0];
      expect(
        closeDisabled?.value,
        `a disabled chip disables both controls, so the close control must take the disabled colour of the main button, which is ${mainDisabled?.value}. The rules that match the close control read ${describeCandidates(
          candidatesFor(closeControl(fixture), 'color', false),
        )}`,
      ).toBe(mainDisabled?.value);
      expect(
        candidatesFor(closeControl(fixture), 'opacity', false)[0]?.value,
        'the disabled close control shared the 0.7 painted opacity of the disabled button while it sat inside it, so it keeps that opacity now that it is a sibling',
      ).toBe('0.7');

      fixture = await createChip({ removable: true, variant, fluid: true });
      expect(
        candidatesFor(closeControl(fixture), 'color', false)[0]?.value,
        'a fluid button paints no variant colour and inherits its text colour, so the close control keeps color inherit and a variant rule must never paint it',
      ).toBe('inherit');
    });
  }
  for (const variant of VARIANTS) {
    it(`keeps the inherited colour on a disabled fluid ${variant} chip, like the main button`, async () => {
      fixture = await createChip({ removable: true, variant, disabled: true, fluid: true });
      const main = candidatesFor(nativeMainButton(fixture), 'color', false)[0];
      const close = candidatesFor(closeControl(fixture), 'color', false)[0];
      expect(
        main?.value,
        `a fluid button keeps color inherit, because its fluid rule is stronger than its disabled rule, so the disabled ${variant} main button must still show the inherited colour. The rules that match read ${describeCandidates(
          candidatesFor(nativeMainButton(fixture), 'color', false),
        )}`,
      ).toBe('inherit');
      expect(
        close?.value,
        `a disabled fluid chip must match its main button, which keeps the inherited colour, so the close control cannot take the disabled palette colour on its own. The rules that match read ${describeCandidates(
          candidatesFor(closeControl(fixture), 'color', false),
        )}`,
      ).toBe(main?.value);
      expect(
        candidatesFor(closeControl(fixture), 'opacity', false)[0]?.value,
        'the disabled close control still follows the 0.7 painted opacity of the disabled native button, which a fluid button keeps',
      ).toBe('0.7');
    });
  }
});

describe('DasarChip close hover background, finding F7', () => {
  let fixture: Fixture | undefined;
  const hoverBackground = 'var(--dasar-chip-close-hover-bg,rgba(255,255,255,0.2))';

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  const hoverRulesOf = (close: HTMLElement): Candidate[] =>
    candidatesFor(close, 'background-color', true).filter((entry) => /:hover/.test(entry.selector));

  it('proves the host context selector cannot match in this sheet', async () => {
    fixture = await createChip({ removable: true, label: 'A chip' });
    const host = document.createElement('div');
    host.className = 'appearance-filled';
    chipElement(fixture).parentElement?.appendChild(host);
    host.appendChild(chipElement(fixture));
    const close = closeControl(fixture);
    expect(
      matchesSafely(close, ':host-context(.appearance-filled) .chip-close-wrapper'),
      'a :host-context selector only matches inside a shadow tree, and this component writes its styles into the document with no encapsulation, so the selector that used to carry it could never match and removing it changes nothing',
    ).toBe(false);
    expect(
      matchesSafely(
        close,
        ".dasar-chip-container[ng-reflect-appearance='filled'] .chip-close-wrapper",
      ),
      'the close control is a sibling of .dasar-chip-container, so a descendant selector keyed on the container cannot match it either',
    ).toBe(false);
  });

  it('carries no dead selector in the style text of the sheet', async () => {
    fixture = await createChip({ removable: true, label: 'A chip' });
    const styleText = Array.from(document.querySelectorAll('style'))
      .map((element) => element.textContent ?? '')
      .join('\n');
    // A selector a browser cannot parse takes its whole rule with it, so the rule
    // that carried `:host-context` never applied, not even its second branch. The
    // style text is read here because the parsed rules no longer show it
    expect(
      styleText.length,
      'the chip style sheet must be in the document so this check has something to read',
    ).toBeGreaterThan(0);
    for (const dead of [':host-context', 'ng-reflect']) {
      expect(
        styleText.includes(dead),
        `finding F7 asks for the dead hover selector to be replaced by a working rule, so no style in the document may keep ${dead}`,
      ).toBe(false);
    }
  });

  it('gives a chip with a painted variant background the translucent white close hover', async () => {
    fixture = await createChip({ removable: true, variant: 'primary', appearance: 'solid' });
    const rules = hoverRulesOf(closeControl(fixture));
    expect(
      rules[0]?.value,
      `a chip whose main button paints a variant background is the filled case the dead selector was written for, so its close control takes the hover background. The rules that match read ${describeCandidates(
        rules,
      )}`,
    ).toBe(hoverBackground);
    expect(
      rules[0]?.selector,
      'the working rule must be the one that matches a painted main button, not a dead selector',
    ).toContain('.chip-close-wrapper:hover');
  });

  const plainHoverBackground = 'var(--dasar-chip-close-hover-bg,rgba(0,0,0,0.08))';

  for (const appearance of ['subtle', 'outline'] as const) {
    it(`gives the ${appearance} chip close the plain dark hover circle, because its main button paints no variant background under it`, async () => {
      fixture = await createChip({ removable: true, variant: 'primary', appearance });
      const rules = hoverRulesOf(closeControl(fixture));
      expect(
        rules[0]?.value,
        `the white overlay is for a chip with a painted variant background, and a ${appearance} chip paints none under the close control, so its hover takes the plain dark circle. The rules that match read ${describeCandidates(
          rules,
        )}`,
      ).toBe(plainHoverBackground);
    });
  }

  it('gives the ghost chip close the plain dark hover circle, because a ghost button paints no background', async () => {
    fixture = await createChip({ removable: true, variant: 'ghost' });
    const rules = hoverRulesOf(closeControl(fixture));
    expect(
      rules[0]?.value,
      `a ghost button keeps a transparent background, so the white overlay would not show and the plain dark circle is the winning hover. The rules that match read ${describeCandidates(
        rules,
      )}`,
    ).toBe(plainHoverBackground);
  });

  it('keeps the white close hover inside a filled container, which is what the host context selector meant', async () => {
    fixture = await createChip({ removable: true, variant: 'primary', appearance: 'outline' });
    const host = document.createElement('div');
    host.className = 'appearance-filled';
    document.body.appendChild(host);
    host.appendChild(chipElement(fixture));
    const rules = hoverRulesOf(closeControl(fixture));
    expect(
      rules[0]?.value,
      `a chip inside a filled container keeps the white close hover the :host-context selector meant, now as the plain ancestor class the other components paint on that container. The rules that match read ${describeCandidates(
        rules,
      )}`,
    ).toBe(hoverBackground);
    host.remove();
  });
});

describe('DasarChip close corner, contracts sections 5.2, 6 and 11, finding F8', () => {
  let fixture: Fixture | undefined;

  beforeEach(async () => {
    await configureChip();
  });

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  it('reads the design full radius for the close corner with the design on', async () => {
    designOn();
    fixture = await createChip({ removable: true });
    const candidates = candidatesFor(closeControl(fixture), 'border-radius', false);
    expect(
      candidates[0]?.value,
      `contracts section 6 replaces the shared radius the close control reads with the design full radius under the design, and section 5.2 keeps the pill corner. The rules that match read ${describeCandidates(
        candidates,
      )}`,
    ).toBe('var(--dasar-ds-radius-full)');
  });

  it('keeps the shared full radius with the design off', async () => {
    fixture = await createChip({ removable: true });
    expect(
      candidatesFor(closeControl(fixture), 'border-radius', false)[0]?.value,
      'the design off close corner keeps its current shared radius value',
    ).toBe('var(--dasar-radius-full)');
  });
});
