import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawerComponent } from './dasar-drawer';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Case D4 of the Drawer test list in CONTRACTS.md, read from the emitted declarations and the
 * cascade that decides them
 *
 * The wrapper needs the same layout the card gives a `div[action-slot]` wrapper, with the drawer
 * actions gap and no stretching. The base rule must stay in reach of an app that sets
 * `--dasar-drawer-actions-gap`, and the design block replaces only the fallback
 *
 * The browser check owns the pixel results: at a 360px viewport two 180px actions of a wrapped
 * slot fill the row, an app value of 20px on `--dasar-drawer-actions-gap` draws 20px gaps in both
 * design states, and neither action is stretched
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

const expectDeclared = (element: Element, property: string, label: string): Candidate => {
  const winner = winnerOf(element, property);
  expect(
    winner,
    `the drawer stylesheet must declare the ${property} of ${label}, from the Layout declarations section`,
  ).not.toBeNull();
  return winner as Candidate;
};

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true" label="Title">
      <span class="body-text">Body</span>
      <div action-slot class="action-wrapper">
        <button class="wrapped-action">Save</button>
        <button class="wrapped-action">Cancel</button>
      </div>
      <button action-slot class="direct-action">Extra</button>
    </dasar-drawer>
  `,
})
class DrawerLayoutHost {}

type Fixture = ComponentFixture<DrawerLayoutHost>;

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DrawerLayoutHost] }).compileComponents();
};

const createDrawer = async (): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerLayoutHost);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const query = <T extends Element = HTMLElement>(fixture: Fixture, selector: string): T | null =>
  fixture.nativeElement.querySelector(selector) as T | null;

const wrapper = (fixture: Fixture): HTMLElement => {
  const element = query(fixture, '.dasar-drawer-actions > div[action-slot]');
  expect(
    element,
    'the wrapper must stay a direct child of div.dasar-drawer-actions for the drawer layout rule to reach it',
  ).not.toBeNull();
  return element as HTMLElement;
};

const turnDesignOn = (): void => {
  TestBed.inject(DasarThemeService).setNewDesign(true);
};

const turnDesignOff = (): void => {
  document.documentElement.removeAttribute('data-dasar-design');
  TestBed.inject(DasarThemeService).setNewDesign(false);
};

describe('Drawer overlay action wrapper layout', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('D4 lays out a div[action-slot] wrapper as a wrapping flex row that inherits the actions justification', async () => {
    const fixture = await createDrawer();
    const element = wrapper(fixture);
    const label = 'the drawer action wrapper';

    expect(
      compact(expectDeclared(element, 'display', label).value),
      'the wrapper is a flex row',
    ).toBe('flex');
    expect(compact(expectDeclared(element, 'flex-wrap', label).value), 'the wrapper wraps').toBe(
      'wrap',
    );
    expect(
      compact(expectDeclared(element, 'align-items', label).value),
      'it centers its actions',
    ).toBe('center');
    expect(
      compact(expectDeclared(element, 'justify-content', label).value),
      'the wrapper inherits the justification of div.dasar-drawer-actions, so data-align reaches its children',
    ).toBe('inherit');
    expect(
      compact(expectDeclared(element, 'gap', label).value),
      'the base wrapper gap reads the actions gap variable before the shared gap fallback, from the Layout declarations section',
    ).toBe('var(--dasar-drawer-actions-gap,var(--dasar-space-base))');
  });

  it('D4 fills the actions row with the wrapper so its own justification has free space', async () => {
    const fixture = await createDrawer();
    const element = wrapper(fixture);
    const label = 'the drawer action wrapper';

    expect(
      compact(expectDeclared(element, 'flex', label).value),
      'the wrapper fills the available row, from the Layout declarations section',
    ).toBe(compact('1 1 auto'));
    expect(
      compact(expectDeclared(element, 'min-width', label).value),
      'the wrapper may shrink to zero so its children wrap instead of overflowing',
    ).toMatch(/^0(px)?$/);
  });

  it('D4 gives the actions row and its wrapper the design 8px gap after the base rules with the design on', async () => {
    turnDesignOn();
    const fixture = await createDrawer();
    const element = wrapper(fixture);
    const row = query(fixture, '.dasar-drawer-actions') as HTMLElement;

    const rowGap = expectDeclared(row, 'gap', 'div.dasar-drawer-actions');
    expect(
      compact(rowGap.value),
      'the design fallback is var(--dasar-ds-space-8), from the design rule in the Layout declarations section',
    ).toBe('var(--dasar-drawer-actions-gap,var(--dasar-ds-space-8))');
    expect(
      rowGap.selector,
      'the design gap must come from a design scoped rule, or the design off gap changes',
    ).toContain('data-dasar-design');

    const wrapperGap = expectDeclared(element, 'gap', 'the drawer action wrapper');
    expect(compact(wrapperGap.value), 'the design gap also replaces the wrapper fallback').toBe(
      'var(--dasar-drawer-actions-gap,var(--dasar-ds-space-8))',
    );
    expect(wrapperGap.selector, 'the wrapper design gap must be design scoped').toContain(
      'data-dasar-design',
    );

    const baseGapIndex = collectRules().find(
      (rule) =>
        unquoted(rule.selector).includes('.dasar-drawer-actions>div[action-slot]') &&
        compact(rule.style.getPropertyValue('gap')) ===
          'var(--dasar-drawer-actions-gap,var(--dasar-space-base))',
    )?.index;
    expect(
      baseGapIndex,
      'the base wrapper gap rule must still be present so the design block can replace it',
    ).toBeDefined();
    expect(
      wrapperGap.index > (baseGapIndex ?? 0),
      'the design block must come after the base rules so equal weight decides by order',
    ).toBe(true);
  });

  it('D4 keeps the app actions gap first in the chain in both design states', async () => {
    const designOff = await createDrawer();
    const offGap = expectDeclared(wrapper(designOff), 'gap', 'the drawer action wrapper');
    expect(
      compact(offGap.value).startsWith('var(--dasar-drawer-actions-gap,'),
      'the app value of --dasar-drawer-actions-gap stays first in the chain, so an app gap of 20px wins with the design off',
    ).toBe(true);

    turnDesignOn();
    const designOn = await createDrawer();
    const onGap = expectDeclared(wrapper(designOn), 'gap', 'the drawer action wrapper');
    expect(
      compact(onGap.value).startsWith('var(--dasar-drawer-actions-gap,'),
      'the app value of --dasar-drawer-actions-gap stays first in the chain, so an app gap of 20px wins with the design on',
    ).toBe(true);
  });

  it('D4 leaves a direct action at its natural width when an alignment is set', async () => {
    const fixture = await createDrawer();
    const element = query(fixture, '.direct-action') as HTMLElement;
    expect(
      element,
      'a direct action button must stay a child of div.dasar-drawer-actions',
    ).not.toBeNull();

    const rule = collectRules().find(
      (candidate) =>
        unquoted(candidate.selector).includes('.dasar-drawer-actions[data-align]') &&
        unquoted(candidate.selector).includes(':not(div[action-slot])') &&
        compact(candidate.style.getPropertyValue('flex')) === compact('0 1 auto'),
    );
    expect(
      rule,
      'an aligned actions row keeps its other children at natural width with flex 0 1 auto, from the Layout declarations section',
    ).toBeDefined();
  });

  it('D4 adds no stretching rule to the children of the wrapper', async () => {
    const fixture = await createDrawer();
    const element = query(fixture, '.wrapped-action') as HTMLElement;
    expect(element, 'the wrapper children must be in the document').not.toBeNull();

    const stretching = collectRules()
      .filter((rule) => rule.selector.includes('.dasar-drawer'))
      .filter((rule) => {
        try {
          return element.matches(plainSelector(rule.selector));
        } catch {
          return false;
        }
      })
      .filter((rule) => {
        const grow = compact(rule.style.getPropertyValue('flex-grow'));
        const flex = compact(rule.style.getPropertyValue('flex'));
        return grow === '1' || /^1(?![\d.])/.test(flex);
      })
      .map((rule) => rule.selector);
    expect(
      stretching,
      'actions keep their natural widths inside the wrapper, so no drawer rule may grow a child action',
    ).toEqual([]);
  });
});
