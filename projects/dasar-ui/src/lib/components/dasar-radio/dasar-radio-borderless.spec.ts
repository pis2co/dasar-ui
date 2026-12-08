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

const borderlessRules = (): RuleText[] => rulesOf().filter((rule) =>
  rule.selector.includes('.dasar-radio-circle.appearance-borderless'),
);

describe('radio borderless rules', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarRadio] }).compileComponents();
    const fixture = TestBed.createComponent(DasarRadio);
    fixture.detectChanges();
  });

  it('8 removes the circle border', () => {
    expect(
      borderlessRules().some((rule) => rule.style.getPropertyValue('border-style') === 'none' ||
        /^(0|0px)$/.test(rule.style.getPropertyValue('border-width'))),
      'missing .dasar-radio-circle.appearance-borderless rule with no border style or zero border width',
    ).toBe(true);
  });

  it('9 removes the circle shadow', () => {
    expect(
      borderlessRules().some((rule) => rule.style.getPropertyValue('box-shadow') === 'none'),
      'missing .dasar-radio-circle.appearance-borderless rule with box-shadow: none',
    ).toBe(true);
  });

  it('10 keeps the focus visible outline', () => {
    expect(rulesOf().filter((rule) =>
      rule.selector.includes('.appearance-borderless') &&
      rule.selector.includes(':focus-visible') &&
      rule.style.getPropertyValue('outline') === 'none',
    )).toEqual([]);
  });

  it('11 keeps the solid outline appearance border', () => {
    expect(rulesOf().some((rule) =>
      ['.dasar-radio-circle', '.dasar-radio-circle.appearance-outline'].includes(rule.selector) &&
      (rule.style.getPropertyValue('border').includes('solid') ||
        rule.style.getPropertyValue('border-style') === 'solid'),
    )).toBe(true);
  });

  it('12 fills the unchecked borderless circle with the hover token', () => {
    expect(
      borderlessRules().some((rule) =>
        !rule.selector.replace(/:not\(\.checked\)/g, '').includes('.checked') &&
        rule.style.getPropertyValue('background').includes('var(--dasar-theme-bg-hover-color'),
      ),
      'missing unchecked .dasar-radio-circle.appearance-borderless background rule with the hover token',
    ).toBe(true);
  });

  it('13 keeps checked fill free of the hover token override', () => {
    expect(borderlessRules().filter((rule) =>
      rule.selector.replace(/:not\(\.checked\)/g, '').includes('.checked') &&
      ['background', 'background-color'].some((property) =>
        rule.style.getPropertyValue(property).includes('var(--dasar-theme-bg-hover-color'),
      ),
    )).toEqual([]);
  });
});

