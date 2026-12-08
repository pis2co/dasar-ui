import { TestBed } from '@angular/core/testing';
import { DasarSlider } from './dasar-slider';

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

describe('slider hit area', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarSlider] }).compileComponents();
    const fixture = TestBed.createComponent(DasarSlider);
    fixture.detectChanges();
  });

  const hitRules = (): RuleText[] => rulesOf().filter((rule) =>
    rule.selector.includes('.dasar-slider-thumb::after'),
  );
  const designOn = (selector: string): boolean =>
    /\[data-dasar-design=['"]on['"]\]/.test(selector);
  const hitRule = (): RuleText | undefined => hitRules().find((rule) => designOn(rule.selector));

  it('1 adds an absolute thumb hit area under the design on guard', () => {
    expect(hitRule()?.style.getPropertyValue('position'),
      'missing design on .dasar-slider-thumb::after hit area position rule').toBe('absolute');
  });

  it('2 sizes the thumb hit area with the minimum target token', () => {
    const rule = hitRule();
    for (const property of ['width', 'height']) {
      const value = rule?.style.getPropertyValue(property).replace(/\s+/g, '') ?? '';
      expect(value, 'missing design on thumb hit area ' + property + ' max rule').toContain('max(100%');
      expect(value, 'missing thumb hit area ' + property + ' target min token').toContain('var(--dasar-ds-target-min');
    }
  });

  it('3 keeps thumb hit area rules out of the old design', () => {
    expect(hitRules().filter((rule) => !designOn(rule.selector))).toEqual([]);
  });
});

