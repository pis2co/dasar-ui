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

const fluidContainer = (): RuleText | undefined => rulesOf().find((rule) =>
  rule.selector.includes('.dasar-checkbox.fluid') &&
  rule.selector.includes('.dasar-checkbox-container'),
);
const isZero = (value: string): boolean => /^(0|0px)$/.test(value);
const hasNoBorder = (style: CSSStyleDeclaration): boolean =>
  style.getPropertyValue('border-style') === 'none' ||
  isZero(style.getPropertyValue('border-width'));

describe('checkbox fluid container', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarCheckbox] }).compileComponents();
    const fixture = TestBed.createComponent(DasarCheckbox);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('4 removes fluid container padding', () => {
    const rule = fluidContainer();
    expect(rule, 'missing .dasar-checkbox.fluid .dasar-checkbox-container padding rule').toBeDefined();
    expect(isZero(rule?.style.getPropertyValue('padding') ?? '')).toBe(true);
  });

  it('5 removes fluid container margin', () => {
    const rule = fluidContainer();
    expect(rule, 'missing .dasar-checkbox.fluid .dasar-checkbox-container margin rule').toBeDefined();
    expect(isZero(rule?.style.getPropertyValue('margin') ?? '')).toBe(true);
  });

  it('6 removes fluid container paint', () => {
    const rule = fluidContainer();
    expect(rule, 'missing .dasar-checkbox.fluid .dasar-checkbox-container paint rule').toBeDefined();
    const style = rule?.style;
    expect(['transparent', 'none']).toContain(
      style?.getPropertyValue('background') || style?.getPropertyValue('background-color') || '',
    );
    expect(style ? hasNoBorder(style) : false).toBe(true);
    expect(style?.getPropertyValue('box-shadow')).toBe('none');
  });

  it('7 keeps the drawn box dimensions in fluid mode', () => {
    const resizing = rulesOf().filter((rule) =>
      rule.selector.includes('.fluid') && rule.selector.includes('.dasar-checkbox-box') &&
      !!(rule.style.getPropertyValue('width') || rule.style.getPropertyValue('height')),
    );
    expect(resizing).toEqual([]);
  });
});

