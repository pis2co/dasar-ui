import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { DasarMenuComponent } from './dasar-menu';

@Component({
  imports: [DasarMenuComponent],
  template:
    '<button [dasarMenuTrigger]="menu">Open</button><ng-template #menu><dasar-menu /></ng-template>',
})
class MenuFluidHost {}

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

describe('DasarMenu fluid height parity', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MenuFluidHost] }).compileComponents();
    const fixture = TestBed.createComponent(MenuFluidHost);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    fixture.detectChanges();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
  });

  it('keeps fluid menu item geometry across sizes', () => {
    for (const size of ['sm', 'md', 'lg']) {
      const panel = document.createElement('div');
      panel.className = 'dasar-menu-panel fluid size-' + size;
      const item = document.createElement('div');
      item.className = 'dasar-menu-item';
      panel.append(item);
      document.body.append(panel);
      const properties = ['padding', 'font-size', 'line-height', 'min-height', 'gap'];
      const old = properties.map((property) => compact(winnerOf(item, property)?.value ?? ''));
      document.documentElement.setAttribute('data-dasar-design', 'on');
      expect(properties.map((property) => compact(winnerOf(item, property)?.value ?? ''))).toEqual(
        old,
      );
      expect(compact(winnerOf(panel, 'padding')?.value ?? '')).toMatch(/^0(px)?$/);
      document.documentElement.removeAttribute('data-dasar-design');
      panel.remove();
    }
  });

  it('preserves old fluid panel padding and minimum width', () => {
    const panel = document.createElement('div');
    panel.className = 'dasar-menu-panel fluid';
    expect(compact(winnerOf(panel, 'padding')?.value ?? '')).toMatch(/^0(px)?$/);
    expect(compact(winnerOf(panel, 'min-width')?.value ?? '')).toMatch(/^0(px)?$/);
  });
});
