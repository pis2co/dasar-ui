import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarToggle } from './dasar-toggle';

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

// Block copied from `git show HEAD` of the scss, rule `.dasar-toggle-native`
const DEFAULT_RULE_AT_HEAD = `font-weight: var(--dasar-toggle-font-weight, var(--dasar-font-weight-medium));
  gap: var(--dasar-toggle-gap, var(--dasar-space-base));
  border: 1px solid transparent;
  justify-content: center;
  box-sizing: border-box;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  width: auto;
  user-select: none`;

describe('toggle borderless appearance', () => {
  let fixture: ComponentFixture<DasarToggle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarToggle] }).compileComponents();
    fixture = TestBed.createComponent(DasarToggle);
    // The union has no borderless member yet, so the input is set through a cast
    // that keeps the other cases running. Remove the cast when the type is widened
    fixture.componentRef.setInput('appearance', 'borderless' as never);
    fixture.detectChanges();
  });

  it('puts borderless on .dasar-toggle-native', () => {
    const node = (fixture.nativeElement as HTMLElement).querySelector('.dasar-toggle-native');
    expect(node?.classList.contains('borderless')).toBe(true);
  });

  it('removes border and box shadow in the borderless rule', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-toggle-native.borderless');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
    expect(everyRemoves(rules, removesShadow)).toBe(true);
  });

  it('removes the selected state inset shadow under borderless', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-toggle-native.borderless.selected');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
  });

  it('removes the pressed state inset shadow under borderless', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-toggle-native.borderless[data-press]');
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
    const rule = ruleFor('.dasar-toggle-native');
    expect(rule).toBeDefined();
    for (const [property, value] of literalDeclarations(DEFAULT_RULE_AT_HEAD)) {
      expect(norm(rule!.style.getPropertyValue(property))).toBe(value);
    }
  });
});
