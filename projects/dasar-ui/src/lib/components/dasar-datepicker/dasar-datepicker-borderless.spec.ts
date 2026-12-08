import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDatepicker } from './dasar-datepicker';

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

// Block copied from `git show HEAD` of the scss, rule `.dasar-datepicker-trigger.appearance-outline`
const DEFAULT_RULE_AT_HEAD = `background-color: var(--dasar-datepicker-outline-bg, transparent);
    border: 1px solid var(--dasar-datepicker-outline-border, var(--dasar-theme-border-strong-color))`;

describe('datepicker borderless appearance', () => {
  let fixture: ComponentFixture<DasarDatepicker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarDatepicker] }).compileComponents();
    fixture = TestBed.createComponent(DasarDatepicker);
    // The union has no borderless member yet, so the input is set through a cast
    // that keeps the other cases running. Remove the cast when the type is widened
    fixture.componentRef.setInput('appearance', 'borderless' as never);
    fixture.detectChanges();
  });

  it('puts appearance-borderless on .dasar-datepicker-trigger', () => {
    const node = (fixture.nativeElement as HTMLElement).querySelector('.dasar-datepicker-trigger');
    expect(node?.classList.contains('appearance-borderless')).toBe(true);
  });

  it('removes border and box shadow in the borderless rule', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-datepicker-trigger.appearance-borderless');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
    expect(everyRemoves(rules, removesShadow)).toBe(true);
  });

  it('removes the error state border under borderless', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-datepicker-container.error .dasar-datepicker-trigger.appearance-borderless');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
  });

  it('removes the open state border and ring under borderless', () => {
    const rules = borderlessRules().filter((rule) => rule.selector === '.dasar-datepicker-trigger.appearance-borderless.open');
    expect(everyRemoves(rules, removesBorder)).toBe(true);
  });

  describe('dropdown', () => {
    // The dropdown is a sibling of the trigger, so the trigger class scopes it
    const dropdown = '.dasar-datepicker-trigger.appearance-borderless ~ .dasar-datepicker-dropdown';

    const rulesAt = (selector: string): FlatRule[] =>
      borderlessRules().filter((rule) => rule.selector === selector);

    it('removes the panel border under borderless', () => {
      expect(everyRemoves(rulesAt(dropdown), removesBorder)).toBe(true);
    });

    it('removes the header and footer slot dividers under borderless', () => {
      expect(everyRemoves(rulesAt(`${dropdown} .dropdown-header-slot`), removesBorder)).toBe(true);
      expect(everyRemoves(rulesAt(`${dropdown} .dropdown-footer-slot`), removesBorder)).toBe(true);
    });

    it('removes the time row divider under borderless', () => {
      expect(everyRemoves(rulesAt(`${dropdown} .time-row`), removesBorder)).toBe(true);
    });

    it('removes the footer divider under borderless', () => {
      expect(everyRemoves(rulesAt(`${dropdown} .dasar-datepicker-footer`), removesBorder)).toBe(true);
    });

    // The calendar draws these lines itself, so each selector carries the calendar
    // container chain to outweigh the calendar rules
    const calendar = `${dropdown} dasar-calendar .dasar-calendar-container.variant-dropdown`;

    it('removes the calendar header row line under borderless', () => {
      for (const row of ['.dropdown-day-nav-row', '.dropdown-grid-nav-row']) {
        expect(everyRemoves(rulesAt(`${calendar} ${row}`), removesBorder)).toBe(true);
      }
    });

    it('removes the calendar divider line under borderless', () => {
      const line = rulesAt(`${calendar} .calendar-footer-divider .dasar-divider-line`);
      expect(everyRemoves(line, removesBorder)).toBe(true);
      const host = rulesAt(`${calendar} .calendar-footer-divider`);
      expect(host.length > 0 && host.every((rule) => norm(rule.style.getPropertyValue('background-color')) === 'transparent')).toBe(true);
    });

    it('removes the calendar nav button border under borderless', () => {
      for (const row of ['.dropdown-day-nav-row', '.dropdown-grid-nav-row']) {
        const rules = rulesAt(`${calendar} ${row} .dasar-button-native`);
        expect(everyRemoves(rules, removesBorder)).toBe(true);
      }
    });

    // The open panel is moved to the body, so the sibling selector never reaches it
    it('hooks the borderless panel rules on the panel class too', () => {
      const panel = '.dasar-datepicker-dropdown.appearance-borderless';
      expect(everyRemoves(rulesAt(panel), removesBorder)).toBe(true);
      expect(
        everyRemoves(
          rulesAt(`${panel} dasar-calendar .dasar-calendar-container.variant-dropdown .day-cell .day-number.today`),
          removesShadow,
        ),
      ).toBe(true);
    });

    it('removes the today ring under borderless', () => {
      const rules = rulesAt(`${calendar} .day-cell .day-number.today`);
      expect(everyRemoves(rules, removesShadow)).toBe(true);
    });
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
    const rule = ruleFor('.dasar-datepicker-trigger.appearance-outline');
    expect(rule).toBeDefined();
    for (const [property, value] of literalDeclarations(DEFAULT_RULE_AT_HEAD)) {
      expect(norm(rule!.style.getPropertyValue(property))).toBe(value);
    }
  });
});
