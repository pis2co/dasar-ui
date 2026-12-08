import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DasarMenuAppearanceType, DasarMenuComponent } from './dasar-menu';

// The panel lives in an overlay, so the menu is opened through its trigger
@Component({
  imports: [DasarMenuComponent],
  template:
    '<button [dasarMenuTrigger]="menu">Open</button><ng-template #menu><dasar-menu [appearance]="appearance" /></ng-template>',
})
class BorderlessHost {
  @Input() appearance: DasarMenuAppearanceType = 'outline';
}

const openMenu = async (appearance?: string) => {
  const fixture = TestBed.createComponent(BorderlessHost);
  if (appearance) fixture.componentRef.setInput('appearance', appearance as never);
  fixture.detectChanges();
  (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 50));
  fixture.detectChanges();
  return fixture;
};

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
}

// CSSOM keeps variables, so the specs compare declarations instead of jsdom geometry
const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) continue;
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index });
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

// The focus pseudo classes cannot match in jsdom, so they are dropped to test the paint they carry
const plainSelector = (selector: string): string =>
  selector
    .replace(/:where\(([^()]*)\)/g, '$1')
    .replace(/:focus-visible|:focus/g, '')
    .replace(/::(?:after|before)\b/g, '');

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const specificity = (selector: string): number =>
  (selector.replace(/:where\([^)]*\)/g, '').match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const winnerOf = (element: Element, property: string): string => {
  const found = collectRules()
    .filter((rule) => rule.style.getPropertyValue(property) && matchesAny(rule.selector, element))
    .map((rule) => ({
      value: compact(rule.style.getPropertyValue(property)),
      weight: specificity(rule.selector),
      index: rule.index,
    }));
  return found.sort((a, b) => b.weight - a.weight || b.index - a.index)[0]?.value ?? '';
};

const isRemoved = (value: string): boolean => /^(none|0|0px|0pxnone)$/.test(value);

// The menu divider is a 1px bar painted with a background, so a removed line is a clear
// background or a collapsed bar
const isLineGone = (divider: Element): boolean =>
  /^(transparent|none|initial)$/.test(winnerOf(divider, 'background-color')) ||
  isRemoved(winnerOf(divider, 'height')) ||
  winnerOf(divider, 'display') === 'none';

const declarationsOf = (selector: string): string[] =>
  collectRules()
    .filter((rule) => compact(rule.selector) === compact(selector))
    .flatMap((rule) =>
      Array.from(rule.style).map(
        (property) => property + ':' + compact(rule.style.getPropertyValue(property)),
      ),
    )
    .sort();

// Text of the default appearance rules, copied from `git show HEAD:` of dasar-menu.scss. The design
// on panel rule is left out because earlier uncommitted work changed it
const HEAD_DEFAULT_RULES: Record<string, string[]> = {
  '.dasar-menu-panel': [
    '--dasar-menu-current-border:1px',
    'animation:fadeIn0.15sease-outforwards',
    'background-color:var(--dasar-menu-panel-background,var(--dasar-theme-bg-surface-color))',
    'border:1pxsolidvar(--dasar-menu-panel-border,var(--dasar-theme-border-subtle-color))',
    'border-radius:var(--dasar-menu-panel-radius,var(--dasar-radius-md))',
    'box-shadow:var(--dasar-menu-panel-shadow,010px15px-3pxrgba(0,0,0,0.1),04px6px-4pxrgba(0,0,0,0.1))',
    'display:flex',
    'flex-direction:column',
    'min-width:var(--dasar-menu-panel-min-width,180px)',
    'padding:var(--dasar-menu-panel-padding,var(--dasar-space-1))',
    'z-index:var(--dasar-menu-z-index,1030)',
  ],
  '.dasar-menu-panel.appearance-outline': [
    'border:1pxsolidvar(--dasar-menu-outline-border,var(--dasar-theme-border-strong-color))',
  ],
  '.dasar-menu-divider': [
    'background-color:var(--dasar-menu-divider-background,var(--dasar-theme-border-subtle-color))',
    'height:var(--dasar-menu-divider-height,1px)',
  ],
};

describe('menu borderless appearance', () => {
  let host: HTMLElement;

  const borderlessPanel = (): HTMLElement => {
    const panel = document.createElement('div');
    panel.className = 'dasar-menu-panel appearance-borderless size-md radius-md';
    host.append(panel);
    return panel;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BorderlessHost] }).compileComponents();
    await openMenu();
    host = document.createElement('div');
    document.body.append(host);
  });

  afterEach(() => {
    host.remove();
    document.documentElement.removeAttribute('data-dasar-design');
  });

  it('accepts borderless and puts appearance-borderless on the menu panel', async () => {
    // The union does not list borderless yet, so the cast in openMenu keeps the host input accepting it
    await openMenu('borderless');
    const panels = Array.from(document.querySelectorAll('.dasar-menu-panel'));
    expect(panels.some((panel) => panel.classList.contains('appearance-borderless'))).toBe(true);
  });

  for (const design of ['on', 'off']) {
    describe('design ' + design, () => {
      beforeEach(() => {
        document.documentElement.setAttribute('data-dasar-design', design);
      });

      it('removes the panel border and the box shadow', () => {
        const panel = borderlessPanel();
        expect(isRemoved(winnerOf(panel, 'border'))).toBe(true);
        expect(winnerOf(panel, 'box-shadow')).toBe('none');
      });

      it('removes the divider line between items', () => {
        const divider = document.createElement('div');
        divider.className = 'dasar-menu-divider';
        borderlessPanel().append(divider);
        expect(isLineGone(divider)).toBe(true);
      });
    });
  }

  it('keeps the item focus ring under the borderless class', () => {
    const borderlessRules = collectRules().filter((rule) =>
      rule.selector.includes('appearance-borderless'),
    );
    expect(borderlessRules.length).toBeGreaterThan(0);
    const removesFocusRing = borderlessRules.some(
      (rule) =>
        /:focus|data-focus-visible/.test(rule.selector) &&
        /^(none|0|0px)$/.test(compact(rule.style.outline)),
    );
    expect(removesFocusRing).toBe(false);
    const item = document.createElement('div');
    item.className = 'dasar-menu-item';
    borderlessPanel().append(item);
    expect(winnerOf(item, 'outline')).toMatch(/^2pxsolid/);
  });

  it('leaves the default appearance rules as they were at HEAD', () => {
    for (const selector of Object.keys(HEAD_DEFAULT_RULES)) {
      expect(declarationsOf(selector)).toEqual(
        expect.arrayContaining(HEAD_DEFAULT_RULES[selector]),
      );
    }
  });
});
