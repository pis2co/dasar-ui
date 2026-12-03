import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawerComponent } from './dasar-drawer';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Cases D6 and D7 of the Drawer test list in CONTRACTS.md
 *
 * The drawer close uses the measured positioned method: the built in close wrapper is absolute
 * against the header, and the extra header row reserves the close width so the title and the extra
 * controls never sit under it. The size comes from the shared text scaled chain, never from a fixed
 * pixel or a design space token. These tests read the emitted declarations and the cascade behind
 * them, so a rule that loses to a button rule is a failure
 *
 * The browser check owns the pixel results. With a 16px root and default tokens, a built in close
 * is 28 by 28px with the top and end inset at 4px, so the header minimum is 28 + 4 + 4 + 1 = 37px
 * with default padding, with app padding 24px, with a fluid header, in ltr and rtl, for the right
 * and bottom placements, with the resize handle enabled and with the design off and on. With app
 * padding 24px the header measures 65px, and the 44px invisible target is measured against the
 * resize handle in the browser run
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

const expectPresent = (element: Element | null, message: string): Element => {
  expect(element, message).not.toBeNull();
  return element as Element;
};

const expectDeclared = (element: Element, property: string, label: string): Candidate => {
  const winner = winnerOf(element, property);
  expect(
    winner,
    `the drawer stylesheet must declare the ${property} of ${label}, from the Close geometry section`,
  ).not.toBeNull();
  return winner as Candidate;
};

const IN_SHEET = (): void => {
  const found = collectRules().filter((rule) => rule.selector.includes('.dasar-drawer'));
  expect(
    found.length,
    'the drawer stylesheet rules must be in the document while a drawer renders, so a missing declaration is a finding rather than a missing stylesheet',
  ).toBeGreaterThan(0);
};

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer
      [show]="true"
      [placement]="placement()"
      [resizable]="resizable()"
      [header-fluid]="headerFluid()"
      [header-style]="headerStyle()"
      [label]="hasLabel() ? 'Title' : ''"
      [closable]="closable()"
      [attr.dir]="dir()"
    >
      <p class="body-text">Body</p>
      @if (withCustomClose()) {
        <button closeable-slot class="custom-close">x</button>
      }
    </dasar-drawer>
  `,
})
class DrawerCloseHost {
  placement = signal<'right' | 'bottom'>('right');
  resizable = signal(false);
  headerFluid = signal(false);
  headerStyle = signal<Record<string, string> | null>(null);
  hasLabel = signal(true);
  closable = signal(true);
  withCustomClose = signal(false);
  dir = signal<'ltr' | 'rtl'>('ltr');
}

type Fixture = ComponentFixture<DrawerCloseHost>;

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DrawerCloseHost] }).compileComponents();
};

const createDrawer = async (): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerCloseHost);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const query = <T extends Element = HTMLElement>(fixture: Fixture, selector: string): T | null =>
  fixture.nativeElement.querySelector(selector) as T | null;

const header = (fixture: Fixture): Element =>
  expectPresent(
    query(fixture, '.dasar-drawer-header'),
    'the drawer must render div.dasar-drawer-header',
  );

const closeWrapper = (fixture: Fixture): Element =>
  expectPresent(
    query(fixture, '.dasar-drawer-header > .dasar-drawer-extra-header > .dasar-drawer-close'),
    'the drawer must render div.dasar-drawer-close inside div.dasar-drawer-extra-header, from the Template structure section',
  );

const builtInWrapper = (fixture: Fixture): Element =>
  expectPresent(
    query(
      fixture,
      '.dasar-drawer-header > .dasar-drawer-extra-header > .dasar-drawer-close.built-in',
    ),
    'a built in close must carry the built-in marker class, so custom close content keeps its own box, from the Template structure section',
  );

const nativeClose = (fixture: Fixture): Element =>
  expectPresent(
    query(fixture, '.dasar-drawer-close.built-in .dasar-button-native.icon-only'),
    'the built in close must render the icon only native button, from the Close geometry section',
  );

const turnDesignOn = (): void => {
  TestBed.inject(DasarThemeService).setNewDesign(true);
};

const turnDesignOff = (): void => {
  document.documentElement.removeAttribute('data-dasar-design');
  TestBed.inject(DasarThemeService).setNewDesign(false);
};

describe('Drawer close geometry', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('D6 positions the built-in close by an absolute inset against the header', async () => {
    const fixture = await createDrawer();
    const wrapper = builtInWrapper(fixture);
    IN_SHEET();

    expect(
      compact(expectDeclared(wrapper, 'position', '.dasar-drawer-close.built-in').value),
      'the built in close leaves the normal flow so the header padding keeps padding the title',
    ).toBe('absolute');
    expect(
      compact(expectDeclared(wrapper, 'inset-block-start', '.dasar-drawer-close.built-in').value),
      'the top inset is the current close inset, which is 0.25rem with the design off',
    ).toBe('var(--dasar-drawer-current-close-inset)');
    expect(
      compact(expectDeclared(wrapper, 'inset-inline-end', '.dasar-drawer-close.built-in').value),
      'the end inset is the same current close inset and uses a logical property, so ltr and rtl match',
    ).toBe('var(--dasar-drawer-current-close-inset)');
    expect(
      compact(expectDeclared(header(fixture), 'position', 'div.dasar-drawer-header').value),
      'the header is the containing block of the absolute close',
    ).toBe('relative');

    const physical = ['left', 'right', 'top', 'bottom'].map(
      (property) => winnerOf(wrapper, property)?.selector,
    );
    expect(
      physical,
      'the close inset must not use a physical property, or rtl would keep the wrong side',
    ).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('D6 sets the current close size, inset and gap on the header, with the 4px inset from the contract', async () => {
    const fixture = await createDrawer();
    const element = header(fixture);
    IN_SHEET();

    expect(
      compact(
        expectDeclared(element, '--dasar-drawer-current-close-size', 'div.dasar-drawer-header')
          .value,
      ),
      'the close size stays on the shared text scaled chain, which is 2em at the native close text size',
    ).toBe('var(--dasar-space-8)');
    expect(
      compact(
        expectDeclared(element, '--dasar-drawer-current-close-inset', 'div.dasar-drawer-header')
          .value,
      ),
      'the design off inset is 0.25rem, which is 4px at a 16px root',
    ).toBe('0.25rem');
    expect(
      compact(
        expectDeclared(element, '--dasar-drawer-current-close-gap', 'div.dasar-drawer-header')
          .value,
      ),
      'the design off reserved gap is 0.5rem',
    ).toBe('0.5rem');
  });

  it('D6 reserves the close box plus the gap in the extra header row', async () => {
    const fixture = await createDrawer();
    const row = expectPresent(
      query(fixture, '.dasar-drawer-header > .dasar-drawer-extra-header'),
      'the drawer must render div.dasar-drawer-extra-header',
    );
    IN_SHEET();

    expect(
      compact(expectDeclared(row, 'padding-inline-end', '.dasar-drawer-extra-header').value),
      'the reserved width is the close size plus the close gap, so extra controls do not sit under the close',
    ).toBe('calc(var(--dasar-drawer-current-close-size)+var(--dasar-drawer-current-close-gap))');
    expect(
      compact(expectDeclared(row, 'align-self', '.dasar-drawer-extra-header').value),
      'the extra row aligns to the header start so a taller header content does not drag the close down',
    ).toBe('flex-start');
  });

  it('D6 gives the icon only native close the shared size chain and resets both minimums', async () => {
    const fixture = await createDrawer();
    const native = nativeClose(fixture);
    IN_SHEET();

    const width = expectDeclared(native, 'width', 'the built in native close');
    expect(compact(width.value), 'the close width is var(--dasar-space-8)').toBe(
      'var(--dasar-space-8)',
    );
    expect(
      unquoted(width.selector),
      'the winning width must come from the drawer close rule, not from a button size rule',
    ).toContain('.dasar-drawer-close.built-in');
    expect(
      compact(expectDeclared(native, 'height', 'the built in native close').value),
      'the close height is var(--dasar-space-8)',
    ).toBe('var(--dasar-space-8)');
    expect(
      compact(expectDeclared(native, 'min-width', 'the built in native close').value),
      'a design minimum cannot be allowed to widen the text scaled close box',
    ).toMatch(/^0(px)?$/);
    expect(
      compact(expectDeclared(native, 'min-height', 'the built-in native close').value),
      'a design minimum height cannot be allowed to make the close taller than it is wide',
    ).toMatch(/^0(px)?$/);
  });

  const MATRIX: [string, string | null][] = [
    ['default padding', null],
    ['app padding 24px', '24px'],
  ];

  it('D6 keeps the same close declarations across the design off matrix', async () => {
    const fixture = await createDrawer();
    for (const [paddingLabel, padding] of MATRIX) {
      fixture.componentInstance.headerStyle.set(
        padding === null ? null : { '--dasar-drawer-header-padding': padding },
      );
      for (const dir of ['ltr', 'rtl'] as const) {
        fixture.componentInstance.dir.set(dir);
        for (const placement of ['right', 'bottom'] as const) {
          fixture.componentInstance.placement.set(placement);
          for (const resizable of [false, true]) {
            fixture.componentInstance.resizable.set(resizable);
            fixture.detectChanges();

            const where = `${paddingLabel}, ${dir}, placement ${placement}, resize handle ${resizable}`;
            const wrapper = builtInWrapper(fixture);
            const native = nativeClose(fixture);
            expect(
              compact(expectDeclared(wrapper, 'inset-block-start', 'the built in close').value),
              `the top inset stays the current close inset with ${where}, which is 4px at a 16px root in the browser check`,
            ).toBe('var(--dasar-drawer-current-close-inset)');
            expect(
              compact(expectDeclared(wrapper, 'inset-inline-end', 'the built in close').value),
              `the end inset stays the current close inset with ${where}, which is 4px in the browser check`,
            ).toBe('var(--dasar-drawer-current-close-inset)');
            expect(
              compact(expectDeclared(native, 'width', 'the built in native close').value),
              `the close width stays 28px with ${where} in the browser check`,
            ).toBe('var(--dasar-space-8)');
            expect(
              compact(expectDeclared(native, 'height', 'the built in native close').value),
              `the close height stays 28px with ${where} in the browser check`,
            ).toBe('var(--dasar-space-8)');
            expect(
              compact(
                expectDeclared(header(fixture), '--dasar-drawer-current-close-inset', 'the header')
                  .value,
              ),
              `the design off inset stays 0.25rem with ${where}`,
            ).toBe('0.25rem');
          }
        }
      }
    }
  });

  it('D6 keeps the same close declarations across the design on matrix', async () => {
    turnDesignOn();
    const fixture = await createDrawer();
    for (const [paddingLabel, padding] of MATRIX) {
      fixture.componentInstance.headerStyle.set(
        padding === null ? null : { '--dasar-drawer-header-padding': padding },
      );
      for (const dir of ['ltr', 'rtl'] as const) {
        fixture.componentInstance.dir.set(dir);
        for (const placement of ['right', 'bottom'] as const) {
          fixture.componentInstance.placement.set(placement);
          for (const resizable of [false, true]) {
            fixture.componentInstance.resizable.set(resizable);
            fixture.detectChanges();

            const where = `${paddingLabel}, ${dir}, placement ${placement}, resize handle ${resizable}`;
            const wrapper = builtInWrapper(fixture);
            const native = nativeClose(fixture);
            const element = header(fixture);
            expect(
              compact(
                expectDeclared(element, '--dasar-drawer-current-close-inset', 'the header').value,
              ),
              `the design inset is var(--dasar-ds-space-4), which is 4px, with ${where}`,
            ).toBe('var(--dasar-ds-space-4)');
            expect(
              compact(
                expectDeclared(element, '--dasar-drawer-current-close-size', 'the header').value,
              ),
              `the close size stays on the shared text scaled chain with ${where}, so the design does not change it`,
            ).toBe('var(--dasar-space-8)');
            expect(
              compact(expectDeclared(wrapper, 'inset-block-start', 'the built in close').value),
              `the top inset is the header padding offset with ${where}, 16px relaxed and 8px compact`,
            ).toBe(
              // the corner beside the close is rounded for a right drawer in right to left
              dir === 'rtl' && placement === 'right'
                ? compact('calc(var(--dasar-drawer-current-close-offset) + 1px)')
                : 'var(--dasar-drawer-current-close-offset)',
            );
            expect(
              compact(expectDeclared(wrapper, 'inset-inline-end', 'the built in close').value),
              `the end inset is the header padding offset with ${where}, 16px relaxed and 8px compact`,
            ).toBe(
              // a bottom drawer has no side border, so the close moves 1px to equal the gaps
              placement === 'bottom'
                ? compact('calc(var(--dasar-drawer-current-close-offset) + 1px)')
                : 'var(--dasar-drawer-current-close-offset)',
            );
            expect(
              compact(expectDeclared(native, 'width', 'the built in native close').value),
              `the design close width stays 28px with ${where}`,
            ).toBe('var(--dasar-space-8)');
            expect(
              compact(expectDeclared(native, 'height', 'the built in native close').value),
              `the design close height stays 28px with ${where}`,
            ).toBe('var(--dasar-space-8)');
          }
        }
      }
    }
  });
});

describe('Drawer header minimum', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  const MINIMUM =
    'calc(var(--dasar-drawer-current-close-size)+2*var(--dasar-drawer-current-close-inset)+1px)';

  it('D7 gives a header with a built in close a border box minimum of the close plus both insets and the border', async () => {
    const fixture = await createDrawer();
    const element = header(fixture);
    IN_SHEET();

    expect(
      compact(expectDeclared(element, 'min-block-size', 'div.dasar-drawer-header').value),
      'the header minimum is the close size plus two insets and the current 1px border, which is 37px at default text in the browser check',
    ).toBe(MINIMUM);
    expect(
      compact(expectDeclared(element, 'box-sizing', 'div.dasar-drawer-header').value),
      'the minimum is a border box minimum, so the border does not add to the drawn header',
    ).toBe('border-box');
  });

  it('D7 keeps the default and app header padding on the title', async () => {
    const fixture = await createDrawer();
    const element = header(fixture);
    IN_SHEET();

    expect(
      compact(expectDeclared(element, 'padding', 'div.dasar-drawer-header').value),
      'the header keeps its padding shorthand, which pads the title, from the Close geometry section',
    ).toBe('var(--dasar-drawer-header-padding,var(--dasar-space-base)var(--dasar-space-4))');
    fixture.componentInstance.headerStyle.set({ '--dasar-drawer-header-padding': '24px' });
    fixture.detectChanges();
    expect(
      compact(expectDeclared(header(fixture), 'padding', 'div.dasar-drawer-header').value),
      'an app value of 24px keeps padding the title through the same shorthand, so the title start padding stays 24px in the browser check',
    ).toBe('var(--dasar-drawer-header-padding,var(--dasar-space-base)var(--dasar-space-4))');
    const title = query(fixture, '.dasar-drawer-title');
    expect(title, 'the drawer must render the title span when a label is supplied').not.toBeNull();
    expect(
      winnerOf(title!, 'padding'),
      'no close rule may override the title padding, which the accepted limits 1 and 3 allow to keep the app padding',
    ).toBeNull();
  });

  it('D7 keeps the header minimum with a fluid header', async () => {
    const fixture = await createDrawer();
    fixture.componentInstance.headerFluid.set(true);
    fixture.detectChanges();
    IN_SHEET();

    expect(
      compact(expectDeclared(header(fixture), 'min-block-size', 'the fluid header').value),
      'the minimum applies to a fluid header too, so the close does not hang into the body, and the browser check measures 37px',
    ).toBe(MINIMUM);
  });

  it('D7 applies no minimum and no reserve when there is no built-in close', async () => {
    const fixture = await createDrawer();
    fixture.componentInstance.withCustomClose.set(true);
    fixture.detectChanges();
    IN_SHEET();

    expect(
      query(fixture, '.dasar-drawer-close.built-in'),
      'a custom closeable-slot close must carry no built-in marker',
    ).toBeNull();
    expect(
      candidatesFor(header(fixture), 'min-block-size'),
      'a header without a built-in close receives no minimum',
    ).toEqual([]);
    const row = query(fixture, '.dasar-drawer-extra-header');
    expect(row, 'the extra header row renders for a custom close').not.toBeNull();
    expect(
      candidatesFor(row!, 'padding-inline-end'),
      'a header without a built-in close reserves no close width',
    ).toEqual([]);
  });
});
