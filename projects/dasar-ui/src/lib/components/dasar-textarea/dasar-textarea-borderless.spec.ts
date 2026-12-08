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

const borderlessRules = (): RuleText[] => rulesOf().filter((rule) =>
  rule.selector.includes('.dasar-textarea-container.appearance-borderless'),
);

describe('textarea borderless rules', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarTextarea] }).compileComponents();
    const fixture = TestBed.createComponent(DasarTextarea);
    fixture.detectChanges();
  });

  it('5 borderless removes the border', () => {
    expect(borderlessRules().some(({ style }) =>
      style.getPropertyValue('border-style') === 'none' ||
      /^(0|0px)$/.test(style.getPropertyValue('border-width'))),
    'missing .dasar-textarea-container.appearance-borderless rule with zero border').toBe(true);
  });

  it('6 borderless removes the shadow', () => {
    expect(borderlessRules().some(({ style }) => style.getPropertyValue('box-shadow') === 'none'),
      'missing .dasar-textarea-container.appearance-borderless rule with box-shadow: none').toBe(true);
  });

  it('7 borderless preserves the focus visible outline', () => {
    const hiddenFocus = rulesOf().filter((rule) =>
      rule.selector.includes('.appearance-borderless') &&
      rule.selector.includes(':focus-visible') &&
      rule.style.getPropertyValue('outline') === 'none',
    );
    expect(hiddenFocus, 'borderless focus-visible rules must preserve the outline').toEqual([]);
  });

  it('8 outline appearance keeps a solid border', () => {
    const outline = rulesOf().filter((rule) =>
      rule.selector === '.dasar-textarea-container.appearance-outline' ||
      rule.selector === '.dasar-textarea-container',
    );
    expect(outline.some(({ style }) =>
      style.getPropertyValue('border-style') === 'solid' ||
      /\bsolid\b/.test(style.getPropertyValue('border'))),
    'the outline appearance must retain its solid border rule').toBe(true);
  });

  it('9 borderless keeps the existing fill', () => {
    const replacedFill = borderlessRules().filter(({ style }) =>
      ['background', 'background-color'].some((property) => !!style.getPropertyValue(property)),
    );
    expect(replacedFill, 'borderless rules must keep the existing background fill').toEqual([]);
  });
});
