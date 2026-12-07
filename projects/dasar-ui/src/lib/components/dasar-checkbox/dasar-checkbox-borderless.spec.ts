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

const borderless = (): RuleText | undefined => rulesOf().find((rule) =>
  rule.selector === '.dasar-checkbox-box.appearance-borderless',
);
const hoverToken = 'var(--dasar-theme-bg-hover-color';

describe('checkbox borderless appearance', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarCheckbox] }).compileComponents();
    const fixture = TestBed.createComponent(DasarCheckbox);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('8 removes the borderless box border', () => {
    const rule = borderless();
    expect(rule, 'missing .dasar-checkbox-box.appearance-borderless border rule').toBeDefined();
    const style = rule?.style;
    expect(style?.getPropertyValue('border-style') === 'none' ||
      /^(0|0px)$/.test(style?.getPropertyValue('border-width') ?? '')).toBe(true);
  });

  it('9 removes the borderless box shadow', () => {
    const rule = borderless();
    expect(rule, 'missing .dasar-checkbox-box.appearance-borderless shadow rule').toBeDefined();
    expect(rule?.style.getPropertyValue('box-shadow')).toBe('none');
  });

  it('10 keeps the focus visible outline', () => {
    expect(rulesOf().filter((rule) =>
      rule.selector.includes('.appearance-borderless') &&
      rule.selector.includes(':focus-visible') &&
      rule.style.getPropertyValue('outline') === 'none',
    )).toEqual([]);
  });

  it('11 keeps the outline appearance solid border', () => {
    const rules = rulesOf().filter((rule) =>
      rule.selector === '.dasar-checkbox-box' ||
      rule.selector === '.dasar-checkbox-box.appearance-outline',
    );
    expect(rules.some((rule) =>
      rule.style.getPropertyValue('border').includes('solid') ||
      rule.style.getPropertyValue('border-style') === 'solid',
    )).toBe(true);
  });

  it('12 gives the unchecked borderless box the hover fill', () => {
    const rule = rulesOf().find((entry) =>
      entry.selector.includes('.dasar-checkbox-box.appearance-borderless') &&
      !entry.selector.replace(/:not\(\.checked\)/g, '').includes('.checked') &&
      entry.style.getPropertyValue('background').includes(hoverToken),
    );
    expect(rule, 'missing unchecked .dasar-checkbox-box.appearance-borderless hover background rule').toBeDefined();
  });

  it('13 keeps the checked fill free of a borderless hover override', () => {
    expect(rulesOf().filter((rule) =>
      /\.dasar-checkbox-box(?=[^\s]*\.appearance-borderless)(?=[^\s]*\.checked)/.test(rule.selector) &&
      (rule.style.getPropertyValue('background') ||
        rule.style.getPropertyValue('background-color')).includes(hoverToken),
    )).toEqual([]);
  });
});

