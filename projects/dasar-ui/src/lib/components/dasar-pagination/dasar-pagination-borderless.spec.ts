import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarPagination } from './dasar-pagination';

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
        result.push({ selector: styleRule.selectorText, style: styleRule.style });
      }
    }
  }
  return result;
};

const compact = (text: string): string => text.replace(/\s+/g, '');

const winnerOf = (element: Element, property: string, focus = false): string => {
  const candidates: { value: string; weight: number; order: number }[] = [];
  rulesOf().forEach((rule, order) => {
    const value = rule.style.getPropertyValue(property);
    if (!value) return;
    for (const selector of rule.selector.split(',')) {
      if (selector.includes('::')) continue;
      if (!focus && selector.includes(':focus-visible')) continue;
      const match = selector.replace(/:where\(([^()]*)\)/g, '$1')
        .replace(/:focus-visible/g, focus ? '' : ':focus-visible');
      try {
        if (!element.matches(match)) continue;
      } catch {
        continue;
      }
      const plain = selector.replace(/:where\([^)]*\)/g, '');
      const weight = (plain.match(/\[[^\]]*\]|\.[\w-]+|:(?!not\(|where\()[\w-]+/g) ?? []).length;
      candidates.push({ value, weight: weight + (rule.style.getPropertyPriority(property) ? 1000 : 0), order });
    }
  });
  return compact(candidates.sort((a, b) => b.weight - a.weight || b.order - a.order)[0]?.value ?? '');
};

// These declarations are copied from git show HEAD:projects/dasar-ui/src/lib/components/dasar-button/dasar-button.scss
const DEFAULT_PRIMARY = `
  background-color: var(--dasar-btn-primary-bg, var(--dasar-theme-primary-color));
  border-color: var(--dasar-btn-primary-border, var(--dasar-theme-primary-color));
  color: var(--dasar-btn-primary-color, var(--dasar-theme-text-inverse-color));
`;

// The default ghost pagination uses ghost buttons and a primary subtle active button from the same HEAD sheet
const DEFAULT_GHOST = `
  color: var(--dasar-btn-ghost-color, var(--dasar-theme-text-secondary-color));
  background-color: transparent;
  border-color: transparent;
`;
const DEFAULT_ACTIVE = `
  background-color: var(--dasar-btn-primary-subtle-bg, var(--dasar-theme-primary-surface-color));
  color: var(--dasar-btn-primary-subtle-color, var(--dasar-theme-primary-color));
  border-color: transparent;
`;

describe('pagination borderless appearance', () => {
  let fixture: ComponentFixture<DasarPagination>;
  const button = (): HTMLElement => fixture.nativeElement.querySelector('.dasar-pagination-item .dasar-button-native');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarPagination] }).compileComponents();
    fixture = TestBed.createComponent(DasarPagination);
    fixture.componentRef.setInput('display-order', ['pages']);
    fixture.componentRef.setInput('page-count', 3);
    fixture.componentRef.setInput('page', 2);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
  });

  for (const design of ['off', 'on']) {
    describe('design ' + design, () => {
      beforeEach(() => document.documentElement.setAttribute('data-dasar-design', design));

      it('case 1 forwards borderless to the native button class', () => {
        fixture.componentRef.setInput('appearance', 'borderless');
        fixture.detectChanges();
        const items = fixture.nativeElement.querySelectorAll('.dasar-pagination-item .dasar-button-native') as NodeListOf<HTMLElement>;
        expect(items.length).toBe(5);
        for (const item of Array.from(items)) expect(item.classList.contains('borderless')).toBe(true);
      });

      it('case 2 removes borders and shadows while keeping default fill and height', () => {
        const properties = ['background-color', 'color', 'height', 'min-height', 'box-sizing'];
        const defaults = properties.map((property) => winnerOf(button(), property));
        fixture.componentRef.setInput('appearance', 'borderless');
        fixture.detectChanges();
        const borderless = rulesOf().filter((rule) => rule.selector.includes('.borderless'));
        expect(borderless.length).toBeGreaterThan(0);
        expect(winnerOf(button(), 'border-style')).toBe('none');
        expect(winnerOf(button(), 'box-shadow')).toBe('none');
        expect(winnerOf(button(), 'outline')).toBe('none');
        expect(properties.map((property) => winnerOf(button(), property))).toEqual(defaults);
      });

      it('case 3 has no inner divider rules to remove', () => {
        // No divider is drawn, so this case checks absence instead of inventing an override
        const innerLines = rulesOf().filter((rule) =>
          rule.selector.includes('.dasar-pagination-') &&
          ['border', 'border-top', 'border-bottom', 'border-left', 'border-right', 'box-shadow']
            .some((property) => !!rule.style.getPropertyValue(property)),
        );
        expect(innerLines).toEqual([]);
      });

      it('case 4 retains the existing focus visible outline', () => {
        const defaultRing = winnerOf(button(), 'outline', true);
        fixture.componentRef.setInput('appearance', 'borderless');
        fixture.detectChanges();
        expect(defaultRing).not.toBe('');
        expect(defaultRing).not.toBe('none');
        expect(winnerOf(button(), 'outline', true)).toBe(defaultRing);
      });

      it('case 5 preserves the default appearance rule text from HEAD', () => {
        expect(fixture.componentInstance.appearance).toBe('ghost');
        for (const [selector, literal] of [
          ['.dasar-button-native.ghost', DEFAULT_GHOST],
          ['.dasar-button-native.primary.subtle', DEFAULT_ACTIVE],
          ['.dasar-button-native.primary', DEFAULT_PRIMARY],
        ]) {
          const rule = rulesOf().find((entry) => entry.selector === selector);
          expect(compact(rule?.style.cssText ?? '')).toBe(compact(literal));
        }
      });
    });
  }
});
