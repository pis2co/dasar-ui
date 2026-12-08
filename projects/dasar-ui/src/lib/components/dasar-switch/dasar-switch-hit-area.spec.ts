import { TestBed } from '@angular/core/testing';
import { DasarSwitch } from './dasar-switch';

interface RuleText {
  selector: string;
  style: CSSStyleDeclaration;
}

// CSSOM retains token text because jsdom cannot measure the rendered control
const rulesOf = (): RuleText[] => {
  const result: RuleText[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      const styleRule = rule as CSSStyleRule;
      if (styleRule.selectorText && styleRule.style) {
        for (const selector of styleRule.selectorText.split(',')) {
          result.push({ selector: selector.trim(), style: styleRule.style });
        }
      }
    }
  }
  return result;
};

const valueOf = (rule: RuleText | undefined, property: string): string =>
  rule?.style.getPropertyValue(property).trim() ?? '';

const hitAreaRules = (): RuleText[] => rulesOf().filter((rule) =>
  /\.dasar-switch-track::after(?:$|[\s:])/.test(rule.selector),
);

const guardedHitArea = (): RuleText | undefined => hitAreaRules().find((rule) =>
  /\[data-dasar-design=['"]on['"]\]/.test(rule.selector),
);

describe('switch hit area', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarSwitch] }).compileComponents();
    const fixture = TestBed.createComponent(DasarSwitch);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('1 positions the first free track pseudo under the design on guard', () => {
    expect(valueOf(guardedHitArea(), 'position'),
      'missing design on .dasar-switch-track::after rule with position: absolute').toBe('absolute');
  });

  it('2 gives the hit area the minimum target width and height', () => {
    const rule = guardedHitArea();
    for (const property of ['width', 'height']) {
      const value = valueOf(rule, property).replace(/\s+/g, '');
      expect(value, 'missing design on track hit area ' + property + ': max(100%, var(--dasar-ds-target-min))')
        .toContain('max(100%');
      expect(value, 'missing design on track hit area ' + property + ' target token')
        .toContain('var(--dasar-ds-target-min');
    }
  });

  it('3 leaves the old design without a track hit area pseudo', () => {
    expect(hitAreaRules().filter((rule) =>
      !/\[data-dasar-design=['"]on['"]\]/.test(rule.selector),
    )).toEqual([]);
  });
});

