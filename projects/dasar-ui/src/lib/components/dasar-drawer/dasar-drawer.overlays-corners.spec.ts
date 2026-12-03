import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawerComponent } from './dasar-drawer';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Cases D9, D10 and D11 of the Drawer test list in CONTRACTS.md
 *
 * The drawer is flat on every corner that touches a screen edge. With the design off it stays
 * square and the close keeps the button default corner chain. With the design on the two corners
 * facing the page take `--dasar-drawer-radius`, which falls back to the 16px design corner, and the
 * close takes the 8px design corner from the radius name. The close corner follows the design table
 * even when an app overrides the drawer radius, which is accepted limit 5
 *
 * The browser check owns the pixel results: the corner tuples are measured in top-left, top-right,
 * bottom-right, bottom-left order at a 16px root, and with `--dasar-drawer-radius: 24px` the
 * page-facing corners measure 24px while the close stays 8px
 */

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index });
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
    visit(rules);
  }
  return found;
};

const plainSelector = (selector: string): string => selector.replace(/:where\(([^()]*)\)/g, '$1');

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^()]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const unquoted = (selector: string): string => compact(selector.replace(/['"]/g, ''));

interface Candidate {
  selector: string;
  value: string;
  weight: number;
  index: number;
}

const candidatesFor = (element: Element, property: string): Candidate[] => {
  const found: Candidate[] = [];
  for (const rule of collectRules()) {
    const value = rule.style.getPropertyValue(property);
    if (!value) continue;
    for (const part of rule.selector.split(',')) {
      const selector = part.trim();
      let matches = false;
      try {
        matches = element.matches(plainSelector(selector));
      } catch {
        matches = false;
      }
      if (!matches) continue;
      found.push({
        selector,
        value: compact(value),
        weight: specificity(selector),
        index: rule.index,
      });
    }
  }
  return found.sort((left, right) => right.weight - left.weight || right.index - left.index);
};

const winnerOf = (element: Element, property: string): Candidate | null =>
  candidatesFor(element, property)[0] ?? null;

function expectPresent<T>(value: T | null | undefined, message: string): T {
  expect(value, message).not.toBeNull();
  return value as T;
}

const IN_SHEET = (): void => {
  const found = collectRules().filter((rule) => rule.selector.includes('.dasar-drawer'));
  expect(
    found.length,
    'the drawer stylesheet rules must be in the document while a drawer renders, so a missing rule is a finding rather than a missing stylesheet',
  ).toBeGreaterThan(0);
};

const PAGE_CORNER = 'var(--dasar-drawer-radius,var(--dasar-ds-radius-8))';

const CORNERS: Record<string, string> = {
  right: `${PAGE_CORNER} 0 0 ${PAGE_CORNER}`,
  left: `0 ${PAGE_CORNER} ${PAGE_CORNER} 0`,
  top: `0 0 ${PAGE_CORNER} ${PAGE_CORNER}`,
  bottom: `${PAGE_CORNER} ${PAGE_CORNER} 0 0`,
};

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true" [placement]="placement()" label="Title">
      <p class="body-text">Body</p>
    </dasar-drawer>
  `,
})
class DrawerCornersHost {
  placement = signal<'top' | 'right' | 'bottom' | 'left'>('right');
}

type Fixture = ComponentFixture<DrawerCornersHost>;

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DrawerCornersHost] }).compileComponents();
};

const settle = async (fixture: Fixture): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const createDrawer = async (placement: 'top' | 'right' | 'bottom' | 'left'): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerCornersHost);
  fixture.componentInstance.placement.set(placement);
  await settle(fixture);
  return fixture;
};

const container = (fixture: Fixture): Element =>
  expectPresent(
    fixture.nativeElement.querySelector('.dasar-drawer-container'),
    'the drawer must render div.dasar-drawer-container',
  );

const nativeClose = (fixture: Fixture): Element =>
  expectPresent(
    fixture.nativeElement.querySelector(
      '.dasar-drawer-close .dasar-button-native.icon-only',
    ) as Element | null,
    'the built in close must render the icon only native button, from the Close geometry section',
  );

const turnDesignOn = (): void => {
  TestBed.inject(DasarThemeService).setNewDesign(true);
};

const turnDesignOff = (): void => {
  document.documentElement.removeAttribute('data-dasar-design');
  TestBed.inject(DasarThemeService).setNewDesign(false);
};

describe('Drawer corners with the design off', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('D9 leaves the panel square and the close on the button default corner chain', async () => {
    const fixture = await createDrawer('right');
    IN_SHEET();

    expect(
      candidatesFor(container(fixture), 'border-radius'),
      'the drawer sets no corner with the design off, so the panel stays square, from decision 1',
    ).toEqual([]);

    const radius = expectPresent(
      winnerOf(nativeClose(fixture), 'border-radius'),
      'the native close must keep a corner, which comes from the button radius chain with the design off',
    );
    expect(
      compact(radius.value),
      'the drawer close keeps the button default corner chain, which is radius-md without a radius input',
    ).toBe('var(--dasar-btn-radius-md,var(--dasar-radius-md))');
    expect(
      unquoted(radius.selector),
      'the design off close corner must come from the button, not from a drawer rule',
    ).not.toContain('.dasar-drawer');
  });
});

describe('Drawer corners with the design on', () => {
  beforeEach(async () => {
    await configure();
    turnDesignOn();
  });

  afterEach(() => {
    turnDesignOff();
  });

  for (const placement of ['right', 'left', 'top', 'bottom'] as const) {
    it(`D10 gives the ${placement} placement the contract corner tuple`, async () => {
      const fixture = await createDrawer(placement);
      IN_SHEET();

      const radius = winnerOf(container(fixture), 'border-radius');
      expect(
        radius,
        `the design block must set the physical corners of the ${placement} placement, from the Corners and clipping section`,
      ).not.toBeNull();
      expect(
        compact(radius!.value),
        `the ${placement} placement is flat on the screen facing corners and 8px on the page facing ones, in top-left, top-right, bottom-right, bottom-left order`,
      ).toBe(compact(CORNERS[placement]));
      expect(
        radius!.selector,
        'the corners must come from a design scoped rule, or the design off panel changes',
      ).toContain('data-dasar-design');
    });
  }

  it('D10 gives the built-in close the 8px design corner after the base close rule', async () => {
    const fixture = await createDrawer('right');
    IN_SHEET();

    const radius = winnerOf(nativeClose(fixture), 'border-radius');
    expect(
      radius,
      'the design block must set the built in close corner, from the Corners and clipping section',
    ).not.toBeNull();
    expect(
      compact(radius!.value),
      'the drawer close corner is the 8px design corner, from the radius table in the Corners and clipping section',
    ).toBe('var(--dasar-ds-radius-8)');

    const base = collectRules().find(
      (rule) =>
        unquoted(rule.selector).includes('.dasar-drawer-close.built-in') &&
        unquoted(rule.selector).includes('.dasar-button-native.icon-only') &&
        compact(rule.style.getPropertyValue('width')) === 'var(--dasar-space-8)',
    );
    expect(
      base,
      'the base built in close rule must set the shared text scaled width first',
    ).toBeDefined();
    expect(
      radius!.weight >= specificity(base!.selector),
      'the close corner rule must weigh at least as much as the base close rule, or a weaker app rule can beat it',
    ).toBe(true);
    expect(
      radius!.index > base!.index,
      'the close corner rule must come after the base close rule, because equal weight decides by order',
    ).toBe(true);
  });

  it('D11 keeps the screen facing corners flat and the close at 8px when an app overrides the drawer radius', async () => {
    document.documentElement.style.setProperty('--dasar-drawer-radius', '24px');
    try {
      const fixture = await createDrawer('right');
      IN_SHEET();

      const radius = winnerOf(container(fixture), 'border-radius');
      expect(
        radius,
        'the app radius variable is read by the same corner declaration, so the declaration must still be there',
      ).not.toBeNull();
      expect(
        compact(radius!.value),
        'the page facing corners read the app radius and the screen facing corners stay zero, so the browser check measures 24px and 0px',
      ).toBe(compact(CORNERS['right']));

      const close = winnerOf(nativeClose(fixture), 'border-radius');
      expect(
        compact(close?.value ?? ''),
        'the close corner follows the radius name, so an app radius of 24px leaves it at 8px, accepted limit 5',
      ).toBe('var(--dasar-ds-radius-8)');
      expect(
        unquoted(close?.value ?? ''),
        'the close corner must not read the drawer radius variable',
      ).not.toContain('--dasar-drawer-radius');
    } finally {
      document.documentElement.style.removeProperty('--dasar-drawer-radius');
    }
  });
});
