import { TestBed } from '@angular/core/testing';
import { DasarSwitch } from './dasar-switch';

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

const valueOf = (rule: RuleText | undefined, property: string): string =>
  rule?.style.getPropertyValue(property).trim() ?? '';

const fluidRule = (): RuleText | undefined => rulesOf().find((rule) =>
  rule.selector.includes('.dasar-switch.fluid') &&
  rule.selector.includes('.dasar-switch-container'),
);

describe('switch fluid container', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarSwitch] }).compileComponents();
    const fixture = TestBed.createComponent(DasarSwitch);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('4 removes fluid container padding', () => {
    expect(valueOf(fluidRule(), 'padding'),
      'missing .dasar-switch.fluid .dasar-switch-container padding: 0 rule').toMatch(/^0(?:px)?$/);
  });

  it('5 removes fluid container margin', () => {
    expect(valueOf(fluidRule(), 'margin'),
      'missing .dasar-switch.fluid .dasar-switch-container margin: 0 rule').toMatch(/^0(?:px)?$/);
  });

  it('6 removes fluid container paint border and shadow', () => {
    const rule = fluidRule();
    expect(valueOf(rule, 'background') || valueOf(rule, 'background-color'),
      'missing fluid container transparent background rule').toMatch(/^(transparent|none)$/);
    expect(valueOf(rule, 'border-style') === 'none' || /^0(?:px)?$/.test(valueOf(rule, 'border-width')),
      'missing fluid container border-style: none or border-width: 0 rule').toBe(true);
    expect(valueOf(rule, 'box-shadow'), 'missing fluid container box-shadow: none rule').toBe('none');
  });

  it('7 keeps fluid rules from resizing the drawn track', () => {
    const resized = rulesOf().filter((rule) =>
      rule.selector.includes('.fluid') &&
      /\.dasar-switch-track(?:$|[\s.:[])/.test(rule.selector) &&
      ['width', 'height'].some((property) => !!valueOf(rule, property)),
    );
    expect(resized).toEqual([]);
  });
});

