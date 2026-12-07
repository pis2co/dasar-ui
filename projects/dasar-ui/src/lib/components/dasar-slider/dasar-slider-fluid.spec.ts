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

describe('slider fluid rules', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarSlider] }).compileComponents();
    const fixture = TestBed.createComponent(DasarSlider);
    fixture.detectChanges();
  });

  const fluidRules = (): RuleText[] => rulesOf().filter((rule) =>
    rule.selector.includes('.dasar-slider.fluid') &&
    rule.selector.includes('.dasar-slider-container'),
  );
  const fluidRule = (): RuleText | undefined => fluidRules()[0];

  it('4 removes fluid container padding', () => {
    expect(fluidRule()?.style.getPropertyValue('padding') ?? '',
      'missing .dasar-slider.fluid .dasar-slider-container padding rule').toMatch(/^0(?:px)?$/);
  });

  it('5 removes fluid container margin', () => {
    expect(fluidRule()?.style.getPropertyValue('margin') ?? '',
      'missing .dasar-slider.fluid .dasar-slider-container margin rule').toMatch(/^0(?:px)?$/);
  });

  it('6 removes fluid container paint border and shadow', () => {
    const style = fluidRule()?.style;
    const background = style?.getPropertyValue('background') || style?.getPropertyValue('background-color') || '';
    expect(background, 'missing fluid container transparent background rule').toMatch(/^(transparent|none)$/);
    const noBorder = style?.getPropertyValue('border-style') === 'none' ||
      /^0(?:px)?$/.test(style?.getPropertyValue('border-width') ?? '');
    expect(noBorder, 'missing fluid container border-style none or border-width zero rule').toBe(true);
    expect(style?.getPropertyValue('box-shadow'),
      'missing fluid container box-shadow none rule').toBe('none');
  });

  it('7 keeps fluid container width and height unchanged', () => {
    const sizedRules = rulesOf().filter((rule) =>
      rule.selector.includes('.fluid') &&
      rule.selector.includes('.dasar-slider-container') &&
      ['width', 'height'].some((property) => !!rule.style.getPropertyValue(property)),
    );
    expect(sizedRules).toEqual([]);
  });
});

