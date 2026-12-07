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

const hitRules = (): RuleText[] => rulesOf().filter((rule) =>
  rule.selector.includes('.dasar-radio-circle::before'),
);
const guarded = (rule: RuleText): boolean =>
  /\[data-dasar-design\s*=\s*['"]?on['"]?\]/.test(rule.selector);

describe('radio hit area', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarRadio] }).compileComponents();
    const fixture = TestBed.createComponent(DasarRadio);
    fixture.detectChanges();
  });

  it('1 positions the design on circle before hit area absolutely', () => {
    expect(
      hitRules().some((rule) => guarded(rule) && rule.style.getPropertyValue('position') === 'absolute'),
      'missing design on .dasar-radio-circle::before rule with position: absolute',
    ).toBe(true);
  });

  it('2 sizes the hit area with the minimum target token', () => {
    const sized = hitRules().some((rule) => guarded(rule) &&
      ['width', 'height'].every((property) => {
        const value = rule.style.getPropertyValue(property).replace(/\s+/g, '');
        return value.includes('max(100%') && value.includes('var(--dasar-ds-target-min');
      }),
    );
    expect(sized, 'missing design on .dasar-radio-circle::before width and height target rules').toBe(true);
  });

  it('3 keeps the hit area out of the old design', () => {
    expect(hitRules().filter((rule) => !guarded(rule))).toEqual([]);
  });
});

