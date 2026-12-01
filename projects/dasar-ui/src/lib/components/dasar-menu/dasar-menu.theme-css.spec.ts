import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DasarMenuComponent,
  DasarMenuItem,
  DasarMenuRadiusType,
  DasarMenuSizeType,
} from './dasar-menu';
import { DasarThemeService } from '../../services/theme.service';

type CssRule = { selector: string; body: string; index: number };

@Component({
  standalone: true,
  imports: [DasarMenuComponent],
  template: `
    <button class="trigger-css" [dasarMenuTrigger]="menuTpl">Open</button>
    <ng-template #menuTpl>
      <dasar-menu [items]="items" [size]="size()" [radius]="radius()" />
    </ng-template>
  `,
})
class MenuCssHost {
  size = signal<DasarMenuSizeType>('sm');
  radius = signal<DasarMenuRadiusType>('md');
  items: DasarMenuItem[] = [
    { label: 'One', value: 1 },
    { label: 'Divider', value: 'divider', divider: true },
    { label: 'Two', value: 2 },
  ];
}

const DESIGN_PREFIX = /^:where\(\s*\[data-dasar-design=(['"])?on\1\]\s*\)/;

const normalise = (text: string) => text.replace(/\s+/g, ' ').trim();

const isDesignRule = (rule: CssRule) =>
  DESIGN_PREFIX.test(rule.selector) || rule.selector.includes('data-dasar-design');

const baseSelector = (rule: CssRule) => rule.selector.replace(DESIGN_PREFIX, '').trim();

/** Specificity of classes and attributes, ignoring `:where(...)` and pseudo classes. */
const specificity = (selector: string) => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

/** Drops the interaction pseudo classes jsdom cannot evaluate on `matches`. */
const interactionFree = (selector: string) =>
  selector.replace(/:focus-visible/g, '').replace(/:hover/g, '');

function menuCss(): string {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .find((text) => text.includes('.dasar-menu-panel') && text.includes('.dasar-menu-item'));
  expect(
    css,
    'the dasar-menu stylesheet must be in the test document while the menu renders',
  ).toBeTruthy();
  return css!;
}

function cssRules(css: string): CssRule[] {
  return Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g)).map((match) => ({
    selector: normalise(match[1]),
    body: normalise(match[2]),
    index: match.index ?? 0,
  }));
}

function findRule(rules: CssRule[], label: string, predicate: (rule: CssRule) => boolean): CssRule {
  const rule = rules.find(predicate);
  expect(rule, `the menu styles must ship ${label}`).toBeTruthy();
  return rule as CssRule;
}

function findDesignRule(
  rules: CssRule[],
  label: string,
  predicate: (rule: CssRule) => boolean,
): CssRule {
  return findRule(
    rules,
    `${label} inside a design rule`,
    (rule) => isDesignRule(rule) && predicate(rule),
  );
}

function reducedMotionBlock(css: string): { text: string; index: number } {
  const at = css.indexOf('prefers-reduced-motion');
  expect(at, 'the menu styles must ship a prefers-reduced-motion block').toBeGreaterThanOrEqual(0);
  const open = css.indexOf('{', at);
  let depth = 0;
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1;
    else if (css[index] === '}') {
      depth -= 1;
      if (depth === 0) {
        return { text: css.slice(open, index + 1), index: at };
      }
    }
  }
  throw new Error('the prefers-reduced-motion block is not balanced');
}

let designMarkerBefore: string | null = null;

/**
 * Escape closes the menu through the primitive, which is the only way to let
 * the overlay detach its content and unregister itself. Removing the element
 * by hand would leave an open overlay and its timers behind.
 */
async function closeOpenMenus(): Promise<void> {
  for (let round = 0; round < 2; round += 1) {
    if (!document.querySelector('dasar-menu')) return;
    const menu = document.querySelector('dasar-menu') as HTMLElement;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const started = Date.now();
    while (document.querySelector('dasar-menu') && Date.now() - started < 300) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }
}

describe('DasarMenu design CSS cascade', () => {
  let fixture: ComponentFixture<MenuCssHost>;

  const panel = () => document.querySelector('.dasar-menu-panel') as HTMLElement | null;
  const renderedItems = () =>
    Array.from(document.querySelectorAll('.dasar-menu-item')) as HTMLElement[];

  const withMarker = <T>(enabled: boolean, run: () => T): T => {
    if (enabled) document.documentElement.setAttribute('data-dasar-design', 'on');
    else document.documentElement.removeAttribute('data-dasar-design');
    try {
      return run();
    } finally {
      document.documentElement.removeAttribute('data-dasar-design');
    }
  };

  beforeEach(async () => {
    designMarkerBefore = document.documentElement.getAttribute('data-dasar-design');
    document.documentElement.removeAttribute('data-dasar-design');
    await TestBed.configureTestingModule({ imports: [MenuCssHost] }).compileComponents();
    fixture = TestBed.createComponent(MenuCssHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('.trigger-css') as HTMLElement;
    trigger.click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    fixture.detectChanges();
  });

  afterEach(async () => {
    await closeOpenMenus();
    if (!fixture.componentRef.hostView.destroyed) fixture.destroy();
    try {
      TestBed.inject(DasarThemeService, null as unknown as DasarThemeService)?.setNewDesign(false);
    } catch {
      // the test module is already gone, so no design setting is left to put back
    }
    if (designMarkerBefore === null) document.documentElement.removeAttribute('data-dasar-design');
    else document.documentElement.setAttribute('data-dasar-design', designMarkerBefore);
    TestBed.resetTestingModule();
    document.querySelectorAll('dasar-menu').forEach((element) => element.remove());
    await new Promise((resolve) => setTimeout(resolve, 0));
    designMarkerBefore = null;
  });

  it('gives the item a visible focus ring in both modes and the design width and offset under the design', () => {
    const rules = cssRules(menuCss());
    const isItemRing = (rule: CssRule) =>
      baseSelector(rule).includes('.dasar-menu-item') &&
      /:focus-visible|\[data-focus-visible\]/.test(rule.selector) &&
      rule.body.includes('outline') &&
      !/outline:\s*none/.test(rule.body);

    const base = findRule(
      rules,
      'an item focus ring rule outside the design',
      (rule) => !isDesignRule(rule) && isItemRing(rule),
    );
    const baseRing = base.body.match(/outline:[^;]*/)?.[0] ?? '';
    expect(
      baseRing,
      'the item focus ring must use the menu focus ring variable with the shared colour fallback, DR-15 is not fixed',
    ).toContain('var(--dasar-menu-item-focus-ring, var(--dasar-ds-focus-ring-color))');
    expect(baseRing, 'the item focus ring must stay 2px wide with the design off').toContain('2px');
    expect(baseRing, 'the item focus ring must not stay invisible').not.toMatch(/outline:\s*none/);

    const design = findDesignRule(rules, 'an item focus ring rule', isItemRing);
    expect(
      design.body,
      'the design item focus ring must take its width from the design token',
    ).toMatch(
      /outline:\s*var\(--dasar-ds-focus-ring-width\)[^;]*var\(--dasar-menu-item-focus-ring, var\(--dasar-ds-focus-ring-color\)\)/,
    );
    expect(
      design.body,
      'the design item focus ring must take its offset from the design token',
    ).toContain('outline-offset: var(--dasar-ds-focus-ring-offset)');

    const lastOutlineNone = Math.max(
      -1,
      ...rules
        .filter((rule) => baseSelector(rule).includes('.dasar-menu-item'))
        .filter((rule) => /outline:\s*none/.test(rule.body))
        .map((rule) => rule.index),
    );
    expect(
      base.index,
      'the focus ring rule must come after every item rule that removes the outline',
    ).toBeGreaterThan(lastOutlineNone);
    expect(
      design.index,
      'the design focus ring must come after the ring rule it replaces',
    ).toBeGreaterThan(base.index);

    const item = renderedItems()[0];
    item.setAttribute('data-focus-visible', '');
    try {
      expect(withMarker(true, () => item.matches(interactionFree(design.selector)))).toBe(true);
      expect(withMarker(false, () => item.matches(interactionFree(base.selector)))).toBe(true);
    } finally {
      item.removeAttribute('data-focus-visible');
    }
  });

  it('gives the item a pressed background in both modes above the hover rule', () => {
    const rules = cssRules(menuCss());
    const hover = findRule(rules, 'the current item hover background rule', (rule) =>
      rule.body.includes('--dasar-menu-item-hover-background'),
    );
    const press = findRule(
      rules,
      'an item pressed background rule',
      (rule) =>
        baseSelector(rule).includes('.dasar-menu-item') &&
        rule.selector.includes('data-press') &&
        rule.body.includes('background-color'),
    );
    expect(
      press.body,
      'the pressed item background must use the menu active background with the primary surface fallback, DR-14 is not fixed',
    ).toContain(
      'background-color: var(--dasar-menu-item-active-background, var(--dasar-theme-primary-surface-color))',
    );
    expect(
      press.index,
      'the pressed rule must come after the hover rule it overrides',
    ).toBeGreaterThan(hover.index);

    const item = renderedItems()[0];
    item.setAttribute('data-press', '');
    try {
      expect(withMarker(true, () => item.matches(press.selector))).toBe(true);
      expect(withMarker(false, () => item.matches(press.selector))).toBe(true);
    } finally {
      item.removeAttribute('data-press');
    }
  });
});
