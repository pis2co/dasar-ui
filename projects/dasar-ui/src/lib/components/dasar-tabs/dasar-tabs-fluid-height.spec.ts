import { TestBed } from '@angular/core/testing';
import { DasarTabs } from './dasar-tabs';
import { DasarButton } from '../dasar-button/dasar-button';

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList, media: string | null): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules, mediaRule.media.mediaText);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index, media });
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    visit(rules, null);
  }
  return found;
};

const plainSelector = (selector: string): string =>
  selector
    .replace(/:where\(([^()]*)\)/g, '$1')
    .replace(/::(?:after|before|placeholder|selection|first-line)\b/g, '');

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

interface Winner {
  selector: string;
  value: string;
  weight: number;
  index: number;
}

const winnerOf = (element: Element, property: string): Winner | null => {
  const found: Winner[] = [];
  for (const rule of collectRules()) {
    if (rule.media !== null) continue;
    const value = rule.style.getPropertyValue(property);
    if (!value) continue;
    if (!matchesAny(rule.selector, element)) continue;
    found.push({
      selector: rule.selector,
      value,
      weight: specificity(rule.selector),
      index: rule.index,
    });
  }
  if (found.length === 0) return null;
  return found.sort((left, right) => right.weight - left.weight || right.index - left.index)[0];
};

describe('DasarTabs fluid height parity', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarTabs, DasarButton] }).compileComponents();
    TestBed.createComponent(DasarTabs).detectChanges();
    TestBed.createComponent(DasarButton).detectChanges();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
  });

  it('keeps fluid tab label geometry across sizes', () => {
    for (const [size, font] of [
      ['xs', 'xs'],
      ['sm', 'sm'],
      ['md', 'base'],
      ['lg', 'lg'],
      ['xl', 'xl'],
    ]) {
      const container = document.createElement('div');
      container.className = 'dasar-tabs-container fluid';
      const button = document.createElement('button');
      button.className = 'dasar-button-native fluid size-' + size;
      container.append(button);
      document.body.append(container);
      document.documentElement.setAttribute('data-dasar-design', 'on');
      expect(compact(winnerOf(button, 'min-height')?.value ?? '')).toMatch(/^0(px)?$/);
      expect(compact(winnerOf(button, 'font-size')?.value ?? '')).toBe(
        'var(--dasar-font-size-' + font + ')',
      );
      expect(compact(winnerOf(button, 'line-height')?.value ?? '')).toBe('normal');
      document.documentElement.removeAttribute('data-dasar-design');
      container.remove();
    }
  });

  it('preserves the old fluid list padding', () => {
    const container = document.createElement('div');
    container.className = 'dasar-tabs-container fluid';
    const list = document.createElement('div');
    list.className = 'dasar-tabs-list';
    container.append(list);
    expect(compact(winnerOf(list, 'padding')?.value ?? '')).toMatch(/^0(px)?$/);
  });

  it('preserves the old native label line height', () => {
    const container = document.createElement('div');
    container.className = 'dasar-tabs-container fluid';
    const button = document.createElement('button');
    button.className = 'dasar-button-native fluid size-md';
    container.append(button);
    document.body.append(container);
    try {
      expect(winnerOf(button, 'line-height')).toBeNull();
      document.documentElement.setAttribute('data-dasar-design', 'on');
      expect(compact(winnerOf(button, 'line-height')?.value ?? '')).toBe('normal');
    } finally {
      container.remove();
    }
  });
});
