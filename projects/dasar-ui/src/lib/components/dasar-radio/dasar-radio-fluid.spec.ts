import { TestBed } from '@angular/core/testing';
import { DasarRadio } from './dasar-radio';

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

const fluidRules = (): RuleText[] => rulesOf().filter((rule) =>
  rule.selector.includes('.dasar-radio.fluid') && rule.selector.includes('.dasar-radio-container'),
);
const zero = (value: string): boolean => /^(0|0px)$/.test(value);

describe('radio fluid rules', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarRadio] }).compileComponents();
    const fixture = TestBed.createComponent(DasarRadio);
    fixture.detectChanges();
  });

  it('4 removes container padding', () => {
    expect(
      fluidRules().some((rule) => zero(rule.style.getPropertyValue('padding'))),
      'missing .dasar-radio.fluid .dasar-radio-container rule with padding: 0',
    ).toBe(true);
  });

  it('5 removes container margin', () => {
    expect(
      fluidRules().some((rule) => zero(rule.style.getPropertyValue('margin'))),
      'missing .dasar-radio.fluid .dasar-radio-container rule with margin: 0',
    ).toBe(true);
  });

  it('6 removes container paint', () => {
    expect(
      fluidRules().some((rule) =>
        ['background', 'background-color'].some((property) =>
          ['transparent', 'none'].includes(rule.style.getPropertyValue(property)),
        ) &&
        (rule.style.getPropertyValue('border-style') === 'none' ||
          zero(rule.style.getPropertyValue('border-width'))) &&
        rule.style.getPropertyValue('box-shadow') === 'none',
      ),
      'missing fluid container rule with transparent background, zero border and no shadow',
    ).toBe(true);
  });

  it('7 keeps the drawn circle dimensions', () => {
    expect(rulesOf().filter((rule) =>
      rule.selector.includes('.fluid') && /\.dasar-radio-circle(?![\w-])/.test(rule.selector) &&
      !rule.selector.includes('::') &&
      ['width', 'height'].some((property) => !!rule.style.getPropertyValue(property)),
    )).toEqual([]);
  });
});

