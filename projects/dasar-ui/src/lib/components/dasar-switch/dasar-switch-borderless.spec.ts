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

const borderlessRule = (): RuleText | undefined => rulesOf().find((rule) =>
  rule.selector === '.dasar-switch-track.appearance-borderless',
);

describe('switch borderless appearance', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarSwitch] }).compileComponents();
    const fixture = TestBed.createComponent(DasarSwitch);
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  it('8 removes the borderless track border', () => {
    const rule = borderlessRule();
    expect(valueOf(rule, 'border-style') === 'none' || /^0(?:px)?$/.test(valueOf(rule, 'border-width')),
      'missing .dasar-switch-track.appearance-borderless border-style: none or border-width: 0 rule').toBe(true);
  });

  it('9 removes the borderless track shadow', () => {
    expect(valueOf(borderlessRule(), 'box-shadow'),
      'missing .dasar-switch-track.appearance-borderless box-shadow: none rule').toBe('none');
  });

  it('10 keeps the borderless focus visible ring', () => {
    expect(rulesOf().filter((rule) =>
      rule.selector.includes('.appearance-borderless') &&
      rule.selector.includes(':focus-visible') &&
      valueOf(rule, 'outline') === 'none',
    )).toEqual([]);
  });

  it('11 preserves the base zero border and solid filled and elevated borders', () => {
    const base = rulesOf().find((rule) => rule.selector === '.dasar-switch-track');
    expect(valueOf(base, 'border') === '0' || /^0(?:px)?$/.test(valueOf(base, 'border-width')),
      'the base switch track must keep its zero border').toBe(true);
    for (const appearance of ['filled', 'elevated']) {
      const rule = rulesOf().find((entry) =>
        entry.selector === '.dasar-switch-track.appearance-' + appearance,
      );
      expect(valueOf(rule, 'border'), appearance + ' must keep its solid border').toContain('solid');
    }
  });

  it('12 keeps the borderless track fill', () => {
    const rules = rulesOf().filter((rule) =>
      rule.selector.includes('.dasar-switch-track.appearance-borderless'),
    );
    expect(rules.filter((rule) =>
      !!valueOf(rule, 'background') || !!valueOf(rule, 'background-color'),
    )).toEqual([]);
  });
});

