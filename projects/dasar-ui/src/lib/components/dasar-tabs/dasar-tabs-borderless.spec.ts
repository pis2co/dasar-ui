import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarTabs } from './dasar-tabs';

interface FlatRule {
  selector: string;
  style: CSSStyleDeclaration;
}

// Component styles use ViewEncapsulation.None, so compiled selectors are plain
const flatRules = (): FlatRule[] => {
  const found: FlatRule[] = [];
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      const nested = (rule as CSSGroupingRule).cssRules;
      if (nested) visit(nested);
      const styleRule = rule as CSSStyleRule;
      if (!styleRule.selectorText || !styleRule.style) continue;
      for (const selector of styleRule.selectorText.split(',')) {
        found.push({ selector: selector.trim().replace(/\s+/g, ' '), style: styleRule.style });
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {
      continue;
    }
  }
  return found;
};

const norm = (value: string): string => value.replace(/\s+/g, ' ').trim();

const borderlessRules = (): FlatRule[] =>
  flatRules().filter((rule) => rule.selector.includes('borderless'));

const ruleFor = (selector: string): FlatRule | undefined =>
  flatRules().find((rule) => rule.selector === selector);

const removesBorder = (style: CSSStyleDeclaration): boolean =>
  ['none', '0', '0px'].includes(norm(style.getPropertyValue('border'))) ||
  norm(style.getPropertyValue('border-style')) === 'none' ||
  ['0', '0px'].includes(norm(style.getPropertyValue('border-width')));

const removesShadow = (style: CSSStyleDeclaration): boolean =>
  norm(style.getPropertyValue('box-shadow')) === 'none';

// A rule list that is empty must fail, so a missing rule never passes by default
const everyRemoves = (
  rules: FlatRule[],
  check: (style: CSSStyleDeclaration) => boolean,
): boolean => rules.length > 0 && rules.every((rule) => check(rule.style));

// Reads the declarations of a literal block copied from the committed scss
const literalDeclarations = (block: string): [string, string][] =>
  block
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const at = part.indexOf(':');
      return [part.slice(0, at).trim(), norm(part.slice(at + 1))] as [string, string];
    });

// Block copied from `git show HEAD` of the scss, rule `.dasar-tabs-container.appearance-subtle .dasar-tabs-list-wrapper`
const DEFAULT_RULE_AT_HEAD = `background-color: var(--dasar-theme-bg-hover-color);
  transition: background-color 0.3s ease`;

describe('tabs borderless appearance', () => {
  let fixture: ComponentFixture<DasarTabs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarTabs] }).compileComponents();
    fixture = TestBed.createComponent(DasarTabs);
    // The union has no borderless member yet, so the input is set through a cast
    // that keeps the other cases running. Remove the cast when the type is widened
    fixture.componentRef.setInput('appearance', 'borderless' as never);
    fixture.detectChanges();
  });

  it('puts appearance-borderless on .dasar-tabs-container', () => {
    const node = (fixture.nativeElement as HTMLElement).querySelector('.dasar-tabs-container');
    expect(node?.classList.contains('appearance-borderless')).toBe(true);
  });

  it('removes border and box shadow in the borderless rule', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-tabs-container.appearance-borderless .dasar-tabs-list-wrapper');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
    expect(everyRemoves(rules, removesShadow)).toBe(true);
  });

  it('removes the active tab underline shadow under borderless', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-tabs-container.appearance-borderless .dasar-tab-trigger-btn.active');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
  });

  it('removes the tab button border under borderless', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-tabs-container.appearance-borderless .dasar-tab-trigger-btn .dasar-button-native');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
  });

  it('keeps the focus ring under borderless', () => {
    const rules = borderlessRules();
    expect(rules.length).toBeGreaterThan(0);
    const killsRing = borderlessRules().some(
      (rule) =>
        rule.selector.includes(':focus') &&
        ['none', '0'].includes(norm(rule.style.getPropertyValue('outline'))),
    );
    expect(killsRing).toBe(false);
  });

  it('leaves the default appearance rule unchanged', () => {
    const rule = ruleFor('.dasar-tabs-container.appearance-subtle .dasar-tabs-list-wrapper');
    expect(rule).toBeDefined();
    for (const [property, value] of literalDeclarations(DEFAULT_RULE_AT_HEAD)) {
      expect(norm(rule!.style.getPropertyValue(property))).toBe(value);
    }
  });
});
