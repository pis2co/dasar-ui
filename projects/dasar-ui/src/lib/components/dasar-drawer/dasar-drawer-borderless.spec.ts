import { TestBed } from '@angular/core/testing';
import { DasarDrawer, DasarDrawerComponent } from './dasar-drawer';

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

// The focus pseudo class cannot match in jsdom, so it is dropped to test the paint it carries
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

const declarationsOf = (selector: string): string[] =>
  collectRules()
    .filter((rule) => compact(rule.selector) === compact(selector))
    .flatMap((rule) =>
      Array.from(rule.style).map(
        (property) => property + ':' + compact(rule.style.getPropertyValue(property)),
      ),
    )
    .sort();

// Text of the default appearance rules, copied from `git show HEAD:` of dasar-drawer.scss
const HEAD_DEFAULT_RULES: Record<string, string[]> = {
  '.dasar-drawer-container': [
    'animation:var(--dasar-drawer-animation-duration,250ms)easeforwards',
    'background-color:var(--dasar-drawer-background,var(--dasar-theme-bg-surface-color))',
    'box-sizing:border-box',
    'color:var(--dasar-drawer-body-color,var(--dasar-theme-text-primary-color))',
    'display:flex',
    'flex-direction:column',
    'font-size:var(--dasar-drawer-font-size,var(--dasar-font-size-base))',
    'outline:none',
    'position:relative',
  ],
  '.dasar-drawer-container.placement-right': [
    'animation-name:dasar-drawer-in-right',
    'border-left:1pxsolidvar(--dasar-drawer-border,var(--dasar-theme-border-strong-color))',
  ],
  '.dasar-drawer-container.placement-left': [
    'animation-name:dasar-drawer-in-left',
    'border-right:1pxsolidvar(--dasar-drawer-border,var(--dasar-theme-border-strong-color))',
  ],
  '.dasar-drawer-container.placement-top': [
    'animation-name:dasar-drawer-in-top',
    'border-bottom:1pxsolidvar(--dasar-drawer-border,var(--dasar-theme-border-strong-color))',
  ],
  '.dasar-drawer-container.placement-bottom': [
    'animation-name:dasar-drawer-in-bottom',
    'border-top:1pxsolidvar(--dasar-drawer-border,var(--dasar-theme-border-strong-color))',
  ],
  '.dasar-drawer-header': [
    'border-bottom:1pxsolidvar(--dasar-drawer-header-border,var(--dasar-theme-border-strong-color))',
  ],
  '.dasar-drawer-actions': [
    'border-top:1pxsolidvar(--dasar-drawer-actions-border,var(--dasar-theme-border-strong-color))',
  ],
};

const SIDE_OF_PLACEMENT: Record<string, string> = {
  right: 'border-left',
  left: 'border-right',
  top: 'border-bottom',
  bottom: 'border-top',
};

describe('drawer borderless appearance', () => {
  let container: HTMLElement;

  const borderlessContainer = (placement: string): HTMLElement => {
    const element = document.createElement('div');
    element.className =
      'dasar-drawer-container placement-' + placement + ' appearance-borderless spacing-normal';
    container.append(element);
    return element;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarDrawerComponent] }).compileComponents();
    const fixture = TestBed.createComponent(DasarDrawer);
    fixture.detectChanges();
    container = document.createElement('div');
    document.body.append(container);
  });

  afterEach(() => {
    container.remove();
    document.documentElement.removeAttribute('data-dasar-design');
  });

  it('accepts borderless and puts appearance-borderless on the drawer container', async () => {
    const fixture = TestBed.createComponent(DasarDrawer);
    // The union does not list borderless yet, so the cast keeps the other cases runnable
    fixture.componentRef.setInput('appearance', 'borderless' as never);
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const panel = document.querySelector('.dasar-drawer-container');
    expect(panel).not.toBeNull();
    expect(panel!.classList.contains('appearance-borderless')).toBe(true);
    fixture.destroy();
  });

  for (const design of ['on', 'off']) {
    describe('design ' + design, () => {
      beforeEach(() => {
        document.documentElement.setAttribute('data-dasar-design', design);
      });

      for (const placement of Object.keys(SIDE_OF_PLACEMENT)) {
        it('removes the ' + placement + ' edge border and the box shadow', () => {
          const panel = borderlessContainer(placement);
          expect(isRemoved(winnerOf(panel, SIDE_OF_PLACEMENT[placement]))).toBe(true);
          expect(winnerOf(panel, 'box-shadow')).toBe('none');
        });
      }

      it('removes the header divider line', () => {
        const header = document.createElement('div');
        header.className = 'dasar-drawer-header';
        borderlessContainer('right').append(header);
        expect(isRemoved(winnerOf(header, 'border-bottom'))).toBe(true);
      });

      it('removes the actions divider line', () => {
        const actions = document.createElement('div');
        actions.className = 'dasar-drawer-actions';
        borderlessContainer('right').append(actions);
        expect(isRemoved(winnerOf(actions, 'border-top'))).toBe(true);
      });
    });
  }

  it('keeps the focus outline under the borderless class', () => {
    const borderlessRules = collectRules().filter((rule) =>
      rule.selector.includes('appearance-borderless'),
    );
    expect(borderlessRules.length).toBeGreaterThan(0);
    const removesFocusRing = borderlessRules.some(
      (rule) => /:focus/.test(rule.selector) && /^(none|0|0px)$/.test(compact(rule.style.outline)),
    );
    expect(removesFocusRing).toBe(false);
  });

  it('leaves the default appearance rules as they were at HEAD', () => {
    for (const selector of Object.keys(HEAD_DEFAULT_RULES)) {
      expect(declarationsOf(selector)).toEqual(
        expect.arrayContaining(HEAD_DEFAULT_RULES[selector]),
      );
    }
  });
});
