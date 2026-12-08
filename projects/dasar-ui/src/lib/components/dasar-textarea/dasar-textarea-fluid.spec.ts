import { TestBed } from '@angular/core/testing';
import { DasarTextarea } from './dasar-textarea';

interface RuleText {
  selector: string;
  style: CSSStyleDeclaration;
}

// CSSOM retains declarations because jsdom cannot measure the rendered control
const rulesOf = (): RuleText[] => {
  const result: RuleText[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      const styleRule = rule as CSSStyleRule;
      if (styleRule.selectorText && styleRule.style) {
        result.push({ selector: styleRule.selectorText, style: styleRule.style });
      }
    }
  }
  return result;
};

const fluidRules = (): RuleText[] => rulesOf().filter((rule) =>
  rule.selector.includes('.dasar-textarea.fluid') &&
  (rule.selector.includes('.dasar-textarea-container') ||
    rule.selector.includes('.dasar-textarea-native')),
);

const zero = (value: string): boolean => /^(0|0px)$/.test(value);

describe('textarea fluid rules', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarTextarea] }).compileComponents();
    const fixture = TestBed.createComponent(DasarTextarea);
    fixture.detectChanges();
  });

  it('1 fluid padding is zero', () => {
    expect(fluidRules().some((rule) => zero(rule.style.getPropertyValue('padding'))),
      'missing .dasar-textarea.fluid rule with padding: 0').toBe(true);
  });

  it('2 fluid margin is zero', () => {
    expect(fluidRules().some((rule) => zero(rule.style.getPropertyValue('margin'))),
      'missing .dasar-textarea.fluid rule with margin: 0').toBe(true);
  });

  it('3 fluid paint has no background border or shadow', () => {
    const stripped = fluidRules().some(({ style }) =>
      ['background', 'background-color'].some((property) =>
        ['transparent', 'none'].includes(style.getPropertyValue(property))) &&
      (style.getPropertyValue('border-style') === 'none' ||
        zero(style.getPropertyValue('border-width'))) &&
      style.getPropertyValue('box-shadow') === 'none',
    );
    expect(stripped,
      'missing .dasar-textarea.fluid rule with transparent background, zero border and box-shadow: none').toBe(true);
  });

  it('4 fluid keeps the drawn control dimensions', () => {
    const resized = rulesOf().filter((rule) =>
      rule.selector.includes('.fluid') && rule.selector.includes('.dasar-textarea-native') &&
      ['width', 'height'].some((property) => !!rule.style.getPropertyValue(property)),
    );
    expect(resized, 'fluid rules must preserve native textarea width and height').toEqual([]);
  });
});
