import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawerComponent } from './dasar-drawer';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Case D5 of the Drawer test list in CONTRACTS.md, and the extra header row declarations from the
 * Layout declarations section
 *
 * The `extra-header-slot` attribute is written as a plain attribute, so the host templates compile
 * while the directive and the projection row are still missing. The failures are then assertions on
 * the missing row and on the missing declarations
 *
 * What only a browser can prove is listed for the browser check: that an extra only header has no
 * collision with the body, the drawn gap sizes, and the top alignment of a tall extra control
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

const drawerSheet = (): FoundRule[] => {
  const found = collectRules().filter((rule) => rule.selector.includes('.dasar-drawer'));
  expect(
    found.length,
    'the drawer stylesheet rules must be in the document while a drawer renders, so a missing rule is a finding rather than a missing stylesheet',
  ).toBeGreaterThan(0);
  return found;
};

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true" [closable]="closable()" [label]="hasLabel() ? 'Title' : ''">
      <span class="body-text">Body</span>
      @if (withExtra()) {
        <div extra-header-slot class="extra-content">Extra</div>
      }
      @if (withCustomClose()) {
        <button closeable-slot class="custom-close">x</button>
      }
    </dasar-drawer>
  `,
})
class DrawerHeaderHost {
  closable = signal(true);
  hasLabel = signal(true);
  withExtra = signal(true);
  withCustomClose = signal(false);
}

type Fixture = ComponentFixture<DrawerHeaderHost>;

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DrawerHeaderHost] }).compileComponents();
};

const createDrawer = async (): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerHeaderHost);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const query = <T extends Element = HTMLElement>(fixture: Fixture, selector: string): T | null =>
  fixture.nativeElement.querySelector(selector) as T | null;

const header = (fixture: Fixture): HTMLElement => {
  const element = query(fixture, '.dasar-drawer-header');
  expect(
    element,
    'the drawer must render div.dasar-drawer-header for the header states',
  ).not.toBeNull();
  return element as HTMLElement;
};

const extraRow = (fixture: Fixture): HTMLElement => {
  const element = query(fixture, '.dasar-drawer-extra-header');
  expect(
    element,
    'the drawer must render div.dasar-drawer-extra-header, from the Template structure section',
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

describe('Drawer overlay header states', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('D5 renders the header and the extra row with no close wrapper when there is no label and the close is disabled', async () => {
    const fixture = TestBed.createComponent(DrawerHeaderHost);
    fixture.componentInstance.hasLabel.set(false);
    fixture.componentInstance.closable.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      query(fixture, '.dasar-drawer-header'),
      'the header condition is label || hasHeader || closable || hasCloseable || hasExtraHeader, so an extra slot alone must render the header',
    ).not.toBeNull();
    expect(
      query(fixture, '.dasar-drawer-extra-header'),
      'an extra slot alone must render the extra header row, from the Template structure section',
    ).not.toBeNull();
    expect(
      query(fixture, '.extra-content'),
      'the supplied extra header text must be projected into the extra header row',
    ).not.toBeNull();
    expect(
      query(fixture, '.dasar-drawer-close'),
      'a disabled close must render no close wrapper, from the Header states table',
    ).toBeNull();
  });

  it('D5 keeps the header with no label absent when no close and no extra slot are supplied', async () => {
    const fixture = TestBed.createComponent(DrawerHeaderHost);
    fixture.componentInstance.hasLabel.set(false);
    fixture.componentInstance.closable.set(false);
    fixture.componentInstance.withExtra.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      query(fixture, '.dasar-drawer-header'),
      'no label, no header slot, a disabled close and no extra slot must leave no header element',
    ).toBeNull();
  });

  it('D5 keeps the extra row and applies no built-in reserve when the close is disabled', async () => {
    const fixture = TestBed.createComponent(DrawerHeaderHost);
    fixture.componentInstance.closable.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      query(fixture, '.dasar-drawer-close'),
      'a disabled close must render no close wrapper',
    ).toBeNull();
    drawerSheet();
    const row = extraRow(fixture);
    const reserved = candidatesFor(row, 'padding-inline-end').filter((candidate) =>
      unquoted(candidate.selector).includes('built-in'),
    );
    expect(
      reserved,
      'the reserved close width applies only with a built-in close, so a disabled close must reserve nothing',
    ).toEqual([]);
  });

  it('D5 projects the extra slot before a custom closeable slot with no built-in marker', async () => {
    const fixture = TestBed.createComponent(DrawerHeaderHost);
    fixture.componentInstance.hasLabel.set(false);
    fixture.componentInstance.withCustomClose.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const row = extraRow(fixture);
    const contents = Array.from(row.querySelectorAll('.extra-content, .custom-close'));
    expect(
      contents.map((element) => element.className),
      'a custom close with an extra row projects the extra content first and the custom close second, from the Header states table',
    ).toEqual(['extra-content', 'custom-close']);
    expect(
      query(fixture, '.dasar-drawer-close.built-in'),
      'a custom closeable-slot keeps its own box, so no built-in marker may be added',
    ).toBeNull();
    drawerSheet();
    const geometry = ['.dasar-drawer-close', '.custom-close'].flatMap((selector) => {
      const element = query(fixture, selector);
      return element
        ? ['width', 'height', 'margin-block', 'margin-inline-end', 'position'].map((property) => ({
            element,
            property,
            winner: winnerOf(element, property),
          }))
        : [];
    });
    expect(
      geometry
        .filter((entry) => unquoted(entry.winner?.selector ?? '').includes('built-in'))
        .map((entry) => `${entry.property} from ${entry.winner?.selector}`),
      'a custom closeable-slot must not receive the built-in close size, margins or positioning',
    ).toEqual([]);
  });

  it('D5 lays out the extra header row as a flex row with the base gap', async () => {
    const fixture = await createDrawer();
    const row = extraRow(fixture);

    const display = winnerOf(row, 'display');
    expect(
      display,
      'the extra header row must declare display flex, from the Layout declarations section',
    ).not.toBeNull();
    expect(compact(display!.value), 'the extra header row is a flex row').toBe('flex');
    expect(compact(winnerOf(row, 'align-items')?.value ?? ''), 'it centers its controls').toBe(
      'center',
    );
    expect(compact(winnerOf(row, 'flex-shrink')?.value ?? ''), 'it does not shrink').toBe('0');
    const gap = winnerOf(row, 'gap');
    expect(gap, 'the extra header row must declare the base gap').not.toBeNull();
    expect(
      compact(gap!.value),
      'the base extra header gap is var(--dasar-space-base), from the Layout declarations section',
    ).toBe('var(--dasar-space-base)');
  });

  it('D5 gives the header and the extra row the design 8px gap with the design on', async () => {
    turnDesignOn();
    const fixture = await createDrawer();
    const row = extraRow(fixture);
    drawerSheet();

    const rowGap = winnerOf(row, 'gap');
    expect(rowGap, 'the design block must replace the extra header gap').not.toBeNull();
    expect(
      compact(rowGap!.value),
      'the design gap is var(--dasar-ds-space-8), from the Layout declarations section',
    ).toBe('var(--dasar-ds-space-8)');
    expect(
      rowGap!.selector,
      'the design gap must come from a design scoped rule, or the design off gap changes',
    ).toContain('data-dasar-design');

    const headerGap = winnerOf(header(fixture), 'gap');
    expect(headerGap, 'the design block must also replace the header gap').not.toBeNull();
    expect(
      compact(headerGap!.value),
      'the design header gap is var(--dasar-ds-space-8), from the Layout declarations section',
    ).toBe('var(--dasar-ds-space-8)');
  });
});
