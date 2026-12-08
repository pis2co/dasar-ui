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

describe('slider borderless rules', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarSlider] }).compileComponents();
    const fixture = TestBed.createComponent(DasarSlider);
    fixture.detectChanges();
  });

  const borderlessRule = (): RuleText | undefined => rulesOf().find((rule) =>
    rule.selector.endsWith('.dasar-slider-container.appearance-borderless'),
  );

  it('8 removes the borderless container border', () => {
    const style = borderlessRule()?.style;
    const noBorder = style?.getPropertyValue('border-style') === 'none' ||
      /^0(?:px)?$/.test(style?.getPropertyValue('border-width') ?? '');
    expect(noBorder, 'missing .dasar-slider-container.appearance-borderless border removal rule').toBe(true);
  });

  it('9 removes the borderless container shadow', () => {
    expect(borderlessRule()?.style.getPropertyValue('box-shadow'),
      'missing .dasar-slider-container.appearance-borderless box-shadow none rule').toBe('none');
  });

  it('10 preserves the borderless focus visible outline', () => {
    const hiddenFocusRules = rulesOf().filter((rule) =>
      rule.selector.includes('.appearance-borderless') &&
      rule.selector.includes(':focus-visible') &&
      rule.style.getPropertyValue('outline') === 'none',
    );
    expect(hiddenFocusRules).toEqual([]);
  });

  it('11 preserves the outline appearance solid border', () => {
    const outlineRules = rulesOf().filter((rule) =>
      rule.selector === '.dasar-slider-container.appearance-outline' ||
      rule.selector === '.dasar-slider-container',
    );
    expect(outlineRules.some((rule) =>
      rule.style.getPropertyValue('border-style') === 'solid' ||
      rule.style.getPropertyValue('border').includes('solid'),
    ), 'the outline appearance must retain its solid border rule').toBe(true);
  });

  it('12 keeps the borderless container fill', () => {
    const style = borderlessRule()?.style;
    expect(style?.getPropertyValue('background') ?? '').toBe('');
    expect(style?.getPropertyValue('background-color') ?? '').toBe('');
  });
});

