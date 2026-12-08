import { TestBed } from '@angular/core/testing';
import { DasarCheckbox } from './dasar-checkbox';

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

const pseudo = '::after';
const isHitArea = (rule: RuleText): boolean =>
  rule.selector.includes('.dasar-checkbox-box' + pseudo);
const isGuarded = (rule: RuleText): boolean =>
  /:where\(\[data-dasar-design=['"]on['"]\]\)/.test(rule.selector);
const hitArea = (): RuleText | undefined => rulesOf().find((rule) =>
  isHitArea(rule) && isGuarded(rule),
);

describe('checkbox hit area', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarCheckbox] }).compileComponents();
    const fixture = TestBed.createComponent(DasarCheckbox);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('1 adds an absolute box pseudo under the design on guard', () => {
    expect(hitArea(), 'missing design on .dasar-checkbox-box::after hit area rule').toBeDefined();
    expect(hitArea()?.style.getPropertyValue('position')).toBe('absolute');
  });

  it('2 sizes the hit area with the minimum target token', () => {
    const rule = hitArea();
    expect(rule, 'missing design on .dasar-checkbox-box::after hit area size rule').toBeDefined();
    for (const property of ['width', 'height']) {
      const value = rule?.style.getPropertyValue(property).replace(/\s+/g, '') ?? '';
      expect(value, 'missing hit area ' + property + ' max rule').toContain('max(100%');
      expect(value).toContain('var(--dasar-ds-target-min');
    }
  });

  it('3 keeps the hit area out of the old design', () => {
    expect(rulesOf().filter((rule) => isHitArea(rule) && !isGuarded(rule))).toEqual([]);
  });
});

