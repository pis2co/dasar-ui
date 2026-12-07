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

  it('scopes every design rule to the document marker with a zero specificity wrapper', () => {
    const rules = cssRules(menuCss());
    const design = rules.filter(isDesignRule);
    expect(design.length, 'the menu styles must ship design rules').toBeGreaterThan(0);
    for (const rule of design) {
      expect(
        DESIGN_PREFIX.test(rule.selector),
        `${rule.selector} must be wrapped in :where([data-dasar-design='on'])`,
      ).toBe(true);
      expect(
        baseSelector(rule),
        `${rule.selector} must not repeat the design marker`,
      ).not.toContain('data-dasar-design');
    }
  });

  it('keeps the current panel values with the design off and moves them to design tokens with it on', () => {
    const rules = cssRules(menuCss());
    const base = findRule(
      rules,
      'the base .dasar-menu-panel rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-panel',
    );
    expect(
      base.body,
      'the base panel padding must keep the current shared variable, DR-02 stays off-only',
    ).toContain('padding: var(--dasar-menu-panel-padding, var(--dasar-space-1))');
    expect(base.body, 'the base panel shadow must keep the current literal fallback').toMatch(
      /box-shadow:[^;]*0 10px 15px -3px/,
    );
    expect(base.body, 'the base panel animation must keep the current literal duration').toContain(
      'animation: fadeIn 0.15s ease-out forwards',
    );
    expect(base.body, 'no design token may leak into the design off rule').not.toContain(
      '--dasar-ds-',
    );

    const design = findDesignRule(
      rules,
      'the panel padding rule',
      (rule) => baseSelector(rule) === '.dasar-menu-panel',
    );
    const designBody = rules
      .filter((rule) => isDesignRule(rule) && baseSelector(rule) === '.dasar-menu-panel')
      .map((rule) => rule.body)
      .join(' ');
    expect(
      designBody,
      'the panel padding keeps the old height with the component override first',
    ).toContain('padding: var(--dasar-menu-panel-padding, var(--dasar-space-1))');
    expect(
      designBody,
      'the panel shadow must become the second elevation with the component override first',
    ).toContain('box-shadow: var(--dasar-menu-panel-shadow, var(--dasar-ds-elevation-2))');
    expect(designBody, 'the panel animation must use the design motion tokens').toContain(
      'animation: fadeIn var(--dasar-ds-duration-150) var(--dasar-ds-easing)',
    );
    expect(
      design.index,
      'the design panel rule must come after the base panel rule it replaces',
    ).toBeGreaterThan(base.index);
    expect(
      specificity(design.selector),
      'the design panel rule must not be stronger than the base rule it replaces',
    ).toBe(specificity(base.selector));

    const panelElement = panel()!;
    expect(withMarker(true, () => panelElement.matches(design.selector))).toBe(true);
    expect(withMarker(false, () => panelElement.matches(design.selector))).toBe(false);
  });

  it('moves the elevated panel shadow to the third elevation with the design on', () => {
    const rules = cssRules(menuCss());
    const base = findRule(
      rules,
      'the base elevated panel rule',
      (rule) => !isDesignRule(rule) && rule.selector.includes('.appearance-elevated'),
    );
    expect(base.body, 'the base elevated shadow keeps its literal fallback').toMatch(
      /box-shadow:[^;]*0 10px 15px -3px rgba\(0, 0, 0, 0\.05\)/,
    );
    const design = findDesignRule(
      rules,
      'the elevated panel shadow rule',
      (rule) => rule.selector.includes('.appearance-elevated') && rule.body.includes('box-shadow'),
    );
    expect(
      design.body,
      'the elevated panel shadow must become the third elevation with the override first',
    ).toContain('box-shadow: var(--dasar-menu-elevated-shadow, var(--dasar-ds-elevation-3))');
    expect(design.index, 'the design elevated rule must come after the base rule').toBeGreaterThan(
      base.index,
    );
  });

  it('removes the fluid panel padding in both modes and keeps the fluid width', () => {
    const rules = cssRules(menuCss());
    const base = findRule(
      rules,
      'the base .dasar-menu-panel rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-panel',
    );
    const fluid = findRule(
      rules,
      'a fluid panel rule that sets padding to zero',
      (rule) =>
        !isDesignRule(rule) && /\.fluid\b/.test(rule.selector) && /padding:\s*0/.test(rule.body),
    );
    expect(fluid.body, 'the fluid panel keeps its current width behaviour').toContain(
      'width: 100%',
    );
    expect(fluid.body, 'the fluid panel keeps its zero minimum width').toContain('min-width: 0');
    expect(
      fluid.index,
      'the fluid padding rule must come after the base panel padding rule',
    ).toBeGreaterThan(base.index);
    expect(
      specificity(fluid.selector),
      'the fluid padding rule must beat the base panel rule',
    ).toBeGreaterThan(specificity(base.selector));
  });

  it('maps every panel radius name to its design corner and keeps the fallback chain', () => {
    const rules = cssRules(menuCss());
    const pairs: [string, string][] = [
      ['none', '0'],
      ['xs', '4'],
      ['sm', '4'],
      ['md', '8'],
      ['lg', '12'],
      ['xl', '16'],
      ['full', 'full'],
    ];
    for (const [name, corner] of pairs) {
      const base = findRule(
        rules,
        `the base radius-${name} panel rule`,
        (rule) =>
          !isDesignRule(rule) &&
          rule.selector === `.dasar-menu-panel.radius-${name}` &&
          rule.body.includes('border-radius'),
      );
      expect(
        base.body,
        `the base radius-${name} rule must keep the current shared variable`,
      ).toContain(`border-radius: var(--dasar-menu-panel-radius-${name},`);
      expect(base.body, `the base radius-${name} rule must not read a design token`).not.toContain(
        '--dasar-ds-',
      );

      const design = findDesignRule(
        rules,
        `the radius-${name} panel corner rule`,
        (rule) => baseSelector(rule) === `.dasar-menu-panel.radius-${name}`,
      );
      expect(
        design.body,
        `the radius-${name} panel corner must be --dasar-ds-radius-${corner} with the override first`,
      ).toContain(
        `border-radius: var(--dasar-menu-panel-radius-${name}, var(--dasar-ds-radius-${corner}))`,
      );
      expect(
        design.index,
        `the design radius-${name} rule must come after its base rule`,
      ).toBeGreaterThan(base.index);
      expect(
        specificity(design.selector),
        `the design radius-${name} rule must not be stronger than its base rule`,
      ).toBe(specificity(base.selector));

      const probe = document.createElement('div');
      probe.className = `dasar-menu-panel radius-${name}`;
      // the marker sits on the document element, so the probe must be inside the document
      document.body.appendChild(probe);
      expect(
        withMarker(true, () => probe.matches(design.selector)),
        design.selector,
      ).toBe(true);
      expect(
        withMarker(false, () => probe.matches(design.selector)),
        design.selector,
      ).toBe(false);
      probe.remove();
    }
  });

  it('derives the item corner from each panel radius with the component override first', () => {
    const rules = cssRules(menuCss());
    const pairs: [string, string][] = [
      ['none', '0'],
      ['xs', '4'],
      ['sm', '4'],
      ['md', '4'],
      ['lg', '8'],
      ['xl', '8'],
      ['full', 'full'],
    ];
    const baseItem = findRule(
      rules,
      'the base .dasar-menu-item rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-item',
    );
    expect(
      baseItem.body,
      'the item corner keeps the current shared fallback with the design off',
    ).toContain('border-radius: var(--dasar-menu-item-radius, var(--dasar-radius-xs))');

    for (const [name, corner] of pairs) {
      const design = findDesignRule(
        rules,
        `the item corner rule for panel radius ${name}`,
        (rule) =>
          baseSelector(rule).includes(`.radius-${name}`) &&
          baseSelector(rule).includes('.dasar-menu-item') &&
          rule.body.includes('border-radius'),
      );
      expect(
        design.body,
        `the item corner for panel radius ${name} must be --dasar-ds-radius-${corner} with the override first`,
      ).toContain(`border-radius: var(--dasar-menu-item-radius, var(--dasar-ds-radius-${corner}))`);
      expect(
        design.index,
        `the item corner rule for ${name} must come after the base item rule`,
      ).toBeGreaterThan(baseItem.index);

      const wrapper = document.createElement('div');
      wrapper.className = `dasar-menu-panel radius-${name}`;
      const item = document.createElement('div');
      item.className = 'dasar-menu-item';
      wrapper.appendChild(item);
      // the marker sits on the document element, so the probe must be inside the document
      document.body.appendChild(wrapper);
      expect(
        withMarker(true, () => item.matches(design.selector)),
        design.selector,
      ).toBe(true);
      expect(
        withMarker(false, () => item.matches(design.selector)),
        design.selector,
      ).toBe(false);
      wrapper.remove();
    }
  });

  it('moves the item padding to the grid per size with the design on', () => {
    const rules = cssRules(menuCss());
    const baseItem = findRule(
      rules,
      'the base .dasar-menu-item rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-item',
    );
    expect(
      baseItem.body,
      'the base item padding must keep the current shared variables, DR-02 stays off-only',
    ).toContain(
      'padding: var(--dasar-menu-item-padding-vertical, var(--dasar-space-base)) var(--dasar-menu-item-padding-horizontal, var(--dasar-space-3))',
    );
    expect(baseItem.body, 'no design token may leak into the design off item rule').not.toContain(
      '--dasar-ds-',
    );

    const baseSm = findRule(
      rules,
      'the base size-sm item rule',
      (rule) =>
        !isDesignRule(rule) && rule.selector === '.dasar-menu-panel.size-sm .dasar-menu-item',
    );
    expect(baseSm.body, 'the base size-sm padding keeps its shared variables').toContain(
      'padding: var(--dasar-menu-item-padding-vertical, var(--dasar-space-1)) var(--dasar-menu-item-padding-horizontal, var(--dasar-space-3))',
    );

    const expected: [string, string, string][] = [
      ['sm', '8', '8'],
      ['md', '8', '16'],
      ['lg', '8', '16'],
    ];
    for (const [sizeName, vertical, horizontal] of expected) {
      const design = findDesignRule(
        rules,
        `the item padding rule for size ${sizeName}`,
        (rule) =>
          baseSelector(rule).includes(`.size-${sizeName}`) &&
          baseSelector(rule).includes('.dasar-menu-item') &&
          rule.body.includes('padding'),
      );
      expect(
        design.body,
        `the item padding for size ${sizeName} must use the design space tokens`,
      ).toContain(
        `padding: var(--dasar-menu-item-padding-vertical, var(--dasar-ds-space-${vertical})) var(--dasar-menu-item-padding-horizontal, var(--dasar-ds-space-${horizontal}))`,
      );
      expect(
        design.index,
        `the design padding rule for size ${sizeName} must come after the base item rule`,
      ).toBeGreaterThan(baseItem.index);
    }

    const designSm = findDesignRule(
      rules,
      'the item padding rule for size sm',
      (rule) => baseSelector(rule).includes('.size-sm') && rule.body.includes('padding'),
    );
    expect(
      designSm.index,
      'the design size-sm rule must come after the base size-sm rule it replaces',
    ).toBeGreaterThan(baseSm.index);
    expect(
      specificity(designSm.selector),
      'the design size-sm rule must not be stronger than the base rule it replaces',
    ).toBe(specificity(baseSm.selector));
  });

  it('moves the item text to 14 for sm and md and 16 for lg with the matching line height', () => {
    const rules = cssRules(menuCss());
    const expected: [string, string, string, string][] = [
      ['sm', 'sm', '14', '14'],
      ['md', 'base', '14', '14'],
      ['lg', 'lg', '16', '16'],
    ];
    for (const [sizeName, sharedName, fontSize, lineHeight] of expected) {
      const base = findRule(
        rules,
        `the base size-${sizeName} item rule`,
        (rule) =>
          !isDesignRule(rule) &&
          rule.selector === `.dasar-menu-panel.size-${sizeName} .dasar-menu-item`,
      );
      expect(
        base.body,
        `the base size-${sizeName} text keeps the current shared font variable`,
      ).toContain(`font-size: var(--dasar-font-size-${sharedName})`);

      const design = findDesignRule(
        rules,
        `the item text rule for size ${sizeName}`,
        (rule) =>
          baseSelector(rule).includes(`.size-${sizeName}`) &&
          baseSelector(rule).includes('.dasar-menu-item') &&
          rule.body.includes('font-size'),
      );
      expect(
        design.body,
        `the size ${sizeName} item text must be the design font size ${fontSize}`,
      ).toMatch(new RegExp(`font-size:\\s*[^;]*var\\(--dasar-ds-font-size-${fontSize}\\)`));
      expect(
        design.body,
        `the size ${sizeName} item text must carry the design line height ${lineHeight}`,
      ).toMatch(new RegExp(`line-height:\\s*[^;]*var\\(--dasar-ds-line-height-${lineHeight}\\)`));
      expect(
        design.index,
        `the design text rule for size ${sizeName} must come after its base rule`,
      ).toBeGreaterThan(base.index);
      expect(
        specificity(design.selector),
        `the design text rule for size ${sizeName} must not be stronger than its base rule`,
      ).toBe(specificity(base.selector));
    }
  });

  it('moves the item gap and the divider margin to the design grid', () => {
    const rules = cssRules(menuCss());
    const baseItem = findRule(
      rules,
      'the base .dasar-menu-item rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-item',
    );
    expect(baseItem.body, 'the base item gap keeps the current shared variable').toContain(
      'gap: var(--dasar-menu-item-gap, var(--dasar-space-base))',
    );
    const designGap = findDesignRule(
      rules,
      'the item gap rule',
      (rule) =>
        baseSelector(rule) === '.dasar-menu-item:not(:where(.dasar-menu-panel.fluid *))' &&
        rule.body.includes('gap'),
    );
    expect(
      designGap.body,
      'the item gap must become the 8px design value with the component override first',
    ).toContain('gap: var(--dasar-menu-item-gap, var(--dasar-ds-space-8))');
    expect(
      designGap.index,
      'the design item rule must come after the base item rule',
    ).toBeGreaterThan(baseItem.index);

    const baseDivider = findRule(
      rules,
      'the base .dasar-menu-divider rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-divider',
    );
    expect(
      baseDivider.body,
      'the divider margin keeps the current shared variable with the design off',
    ).toContain('margin: var(--dasar-menu-divider-margin-vertical, var(--dasar-space-1)) 0');
    expect(baseDivider.body, 'the divider keeps one border width').toContain(
      'height: var(--dasar-menu-divider-height, 1px)',
    );

    const designDivider = findDesignRule(
      rules,
      'the divider margin rule',
      (rule) => baseSelector(rule) === '.dasar-menu-divider',
    );
    expect(
      designDivider.body,
      'the divider vertical margin keeps the old panel height with the override first',
    ).toContain('margin: var(--dasar-menu-divider-margin-vertical, var(--dasar-space-1)) 0');
    expect(
      designDivider.index,
      'the design divider rule must come after the base divider rule',
    ).toBeGreaterThan(baseDivider.index);
    expect(
      specificity(designDivider.selector),
      'the design divider rule must not be stronger than the base rule',
    ).toBe(specificity(baseDivider.selector));

    const dividerElement = document.querySelector('.dasar-menu-divider') as HTMLElement | null;
    expect(dividerElement, 'the menu must render one divider').not.toBeNull();
    expect(withMarker(true, () => dividerElement!.matches(designDivider.selector))).toBe(true);
    expect(withMarker(false, () => dividerElement!.matches(designDivider.selector))).toBe(false);
  });

  it('uses the design motion tokens for the item transition and turns both effects off for reduced motion', () => {
    const css = menuCss();
    const rules = cssRules(css);
    const baseItem = findRule(
      rules,
      'the base .dasar-menu-item rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-item',
    );
    expect(baseItem.body, 'the base item transition keeps the current literal duration').toContain(
      'transition: background-color 0.15s ease',
    );

    const design = findDesignRule(
      rules,
      'the item transition rule',
      (rule) => baseSelector(rule) === '.dasar-menu-item' && rule.body.includes('transition'),
    );
    expect(design.body, 'the item transition must use the design duration and easing').toMatch(
      /transition:[^;]*var\(--dasar-ds-duration-150\)[^;]*var\(--dasar-ds-easing\)/,
    );
    expect(design.index, 'the design item rule must come after the base item rule').toBeGreaterThan(
      baseItem.index,
    );

    const block = reducedMotionBlock(css);
    expect(
      block.index,
      'the reduced motion block must come after the design rules',
    ).toBeGreaterThan(design.index);
    const blockRules = cssRules(block.text);
    const panelRule = findRule(
      blockRules,
      'a reduced motion rule for the panel animation',
      (rule) => rule.selector.includes('.dasar-menu-panel'),
    );
    expect(panelRule.body, 'reduced motion must turn the panel animation off').toMatch(
      /animation:\s*none|animation-duration:\s*0m?s/,
    );
    const itemRule = findRule(blockRules, 'a reduced motion rule for the item transition', (rule) =>
      rule.selector.includes('.dasar-menu-item'),
    );
    expect(itemRule.body, 'reduced motion must turn the item transition off').toMatch(
      /transition:\s*none|transition-duration:\s*0m?s/,
    );

    const panelElement = panel()!;
    expect(withMarker(true, () => panelElement.matches(panelRule.selector))).toBe(true);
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

  it('gives the item the height of a button of the same size name with the design on', () => {
    const rules = cssRules(menuCss());
    const rows = [
      {
        size: 'sm',
        height: 'var(--dasar-ds-space-32)',
        chain: /min-height:\s*var\(--dasar-ds-space-32\)/,
      },
      {
        size: 'md',
        height: 'var(--dasar-ds-control-height-md)',
        chain: /min-height:\s*var\(--dasar-ds-control-height-md\)/,
      },
      {
        size: 'lg',
        height: 'var(--dasar-ds-space-48)',
        chain: /min-height:\s*var\(--dasar-ds-space-48\)/,
      },
    ];
    for (const row of rows) {
      const rule = findDesignRule(
        rules,
        `a size-${row.size} item minimum height rule`,
        (entry) =>
          entry.selector.includes(`.dasar-menu-panel.size-${row.size} .dasar-menu-item`) &&
          entry.body.includes('min-height'),
      );
      expect(
        rule.body,
        `contracts section 0a, changed on 2026-12-01, gives a size-${row.size} item the button height ${row.height} as its minimum height`,
      ).toMatch(row.chain);
      if (row.size === 'md') {
        expect(rule.body).toContain(
          'padding-block: var(--dasar-menu-item-padding-vertical, var(--dasar-space-base))',
        );
      }
    }

    const targetMinimum = rules.filter(
      (rule) =>
        isDesignRule(rule) &&
        rule.selector.includes('.dasar-menu-item') &&
        /min-height:[^;]*var\(--dasar-ds-target-min\)/.test(rule.body),
    );
    expect(
      targetMinimum,
      'contracts section 0a drops the 35px target as an item minimum height, because stacked items became far taller than a button',
    ).toEqual([]);

    const borderBox = findDesignRule(
      rules,
      'an item border box rule',
      (rule) => baseSelector(rule) === '.dasar-menu-item' && rule.body.includes('box-sizing'),
    );
    expect(
      borderBox.body,
      'the item minimum height is the drawn height only if the item is a border box, as a button is',
    ).toContain('box-sizing: border-box');

    const baseItem = findRule(
      rules,
      'the base .dasar-menu-item rule',
      (rule) => !isDesignRule(rule) && rule.selector === '.dasar-menu-item',
    );
    expect(
      baseItem.body,
      'the design off item keeps the drawn height as today, with no minimum height',
    ).not.toContain('min-height');
  });

  it('keeps the item label on one line with an ellipsis and a zero minimum width with the design on', () => {
    const rules = cssRules(menuCss());
    const label = findDesignRule(
      rules,
      'a label ellipsis rule',
      (rule) => baseSelector(rule) === '.dasar-menu-item-label',
    );
    const labelBody = rules
      .filter((rule) => isDesignRule(rule) && baseSelector(rule) === '.dasar-menu-item-label')
      .map((rule) => rule.body)
      .join(' ');
    expect(labelBody, 'the label must clip overflow').toContain('overflow: hidden');
    expect(labelBody, 'the label must show an ellipsis').toContain('text-overflow: ellipsis');
    expect(labelBody, 'the label must stay on one line').toContain('white-space: nowrap');
    expect(labelBody, 'the label must be allowed to shrink').toContain('min-width: 0');

    const itemRules = rules.filter(
      (rule) => isDesignRule(rule) && baseSelector(rule) === '.dasar-menu-item',
    );
    expect(
      itemRules.length,
      'the menu styles must ship a design rule for the item',
    ).toBeGreaterThan(0);
    expect(
      itemRules.map((rule) => rule.body).join(' '),
      'the item must be allowed to shrink for the label ellipsis',
    ).toContain('min-width: 0');

    const labelElement = document.querySelector('.dasar-menu-item-label') as HTMLElement | null;
    expect(labelElement, 'the menu must render one default item label').not.toBeNull();
    expect(withMarker(true, () => labelElement!.matches(label.selector))).toBe(true);
    expect(withMarker(false, () => labelElement!.matches(label.selector))).toBe(false);
  });

  it('places every design rule after the base rule it replaces without adding strength', () => {
    const rules = cssRules(menuCss());
    const baseBySelector = new Map<string, CssRule>();
    for (const rule of rules.filter((entry) => !isDesignRule(entry))) {
      baseBySelector.set(rule.selector, rule);
    }
    let compared = 0;
    for (const rule of rules.filter(isDesignRule)) {
      const base = baseBySelector.get(baseSelector(rule));
      if (!base) continue;
      compared += 1;
      expect(rule.index, `${rule.selector} must come after ${base.selector}`).toBeGreaterThan(
        base.index,
      );
      expect(
        specificity(rule.selector),
        `${rule.selector} must not be stronger than ${base.selector}`,
      ).toBe(specificity(base.selector));
    }
    expect(
      compared,
      'some design rule must replace a base rule with the same selector',
    ).toBeGreaterThan(0);
  });
});
