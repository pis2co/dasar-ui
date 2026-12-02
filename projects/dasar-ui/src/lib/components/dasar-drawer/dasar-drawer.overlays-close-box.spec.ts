import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawerComponent } from './dasar-drawer';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Cases D8 and D13 of the Drawer test list in CONTRACTS.md
 *
 * D8 covers the four value header padding shorthand. The positioned close reads only its own inset
 * variables, so the shorthand keeps padding the title and never moves the close. D13 covers a tall
 * header, a custom closeable-slot close and a fluid header. Only the built in close receives the new
 * geometry, and the fluid header keeps its existing zero padding while it still takes the minimum
 * height, because that minimum is not a padding declaration
 *
 * A host state is set before the first change detection, because a content query that is created
 * after the first render is not refreshed on every view in this harness
 *
 * The browser check owns the pixel results. With `--dasar-drawer-header-padding` set to
 * 10px 20px 30px 40px the title top is 10px, the physical left padding is 40px in ltr and 20px in
 * rtl, the header measures 57px and the close keeps its top and end inset at 4px. With a tall
 * header content of 80px the close keeps its 4px top inset, and a fluid header with a built in
 * close measures 37px at default text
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
  important: boolean;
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
        important: rule.style.getPropertyPriority(property) === 'important',
      });
    }
  }
  return found.sort((left, right) => right.weight - left.weight || right.index - left.index);
};

const winnerOf = (element: Element, property: string): Candidate | null => {
  const candidates = candidatesFor(element, property);
  const important = candidates.filter((candidate) => candidate.important);
  return (important.length > 0 ? important : candidates)[0] ?? null;
};

const expectPresent = (element: Element | null, message: string): Element => {
  expect(element, message).not.toBeNull();
  return element as Element;
};

const expectDeclared = (element: Element, property: string, label: string): Candidate => {
  const winner = winnerOf(element, property);
  expect(
    winner,
    `the drawer stylesheet must declare the ${property} of ${label}, from the Close geometry and Layout declarations sections`,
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
      [header-fluid]="headerFluid()"
      [header-style]="headerStyle()"
      [label]="hasLabel() ? 'Title' : ''"
      [closable]="closable()"
      [placement]="placement()"
      [attr.dir]="dir()"
    >
      <p class="body-text">Body</p>
      @if (tallHeader()) {
        <div header-slot class="tall-header" style="height: 80px">Tall header</div>
      }
      @if (withCustomClose()) {
        <button closeable-slot class="custom-close">x</button>
      }
      <div action-slot><button class="action-btn">OK</button></div>
    </dasar-drawer>
  `,
})
class DrawerCloseBoxHost {
  headerFluid = signal(false);
  headerStyle = signal<Record<string, string> | null>(null);
  hasLabel = signal(true);
  closable = signal(true);
  tallHeader = signal(false);
  withCustomClose = signal(false);
  placement = signal<'right' | 'bottom'>('right');
  dir = signal<'ltr' | 'rtl'>('ltr');
}

type Fixture = ComponentFixture<DrawerCloseBoxHost>;

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DrawerCloseBoxHost] }).compileComponents();
};

const settle = async (fixture: Fixture): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const createDrawer = async (setup?: (host: DrawerCloseBoxHost) => void): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerCloseBoxHost);
  setup?.(fixture.componentInstance);
  await settle(fixture);
  return fixture;
};

const query = <T extends Element = HTMLElement>(fixture: Fixture, selector: string): T | null =>
  fixture.nativeElement.querySelector(selector) as T | null;

const header = (fixture: Fixture): Element =>
  expectPresent(
    query(fixture, '.dasar-drawer-header'),
    'the drawer must render div.dasar-drawer-header',
  );

const builtInWrapper = (fixture: Fixture): Element =>
  expectPresent(
    query(
      fixture,
      '.dasar-drawer-header > .dasar-drawer-extra-header > .dasar-drawer-close.built-in',
    ),
    'a built in close must carry the built-in marker class, from the Template structure section',
  );

const turnDesignOff = (): void => {
  document.documentElement.removeAttribute('data-dasar-design');
  TestBed.inject(DasarThemeService).setNewDesign(false);
};

describe('Drawer four value header padding', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('D8 keeps the four value header padding on the shorthand and the close inset independent of it', async () => {
    const fixture = await createDrawer((host) =>
      host.headerStyle.set({ '--dasar-drawer-header-padding': '10px 20px 30px 40px' }),
    );
    IN_SHEET();

    const element = header(fixture);
    expect(
      compact(expectDeclared(element, 'padding', 'div.dasar-drawer-header').value),
      'the four value shorthand stays the header padding, so the title top stays 10px and the physical start padding 40px in ltr in the browser check',
    ).toBe('var(--dasar-drawer-header-padding,var(--dasar-space-base)var(--dasar-space-4))');

    const wrapper = builtInWrapper(fixture);
    const top = expectDeclared(wrapper, 'inset-block-start', 'the built in close');
    expect(
      compact(top.value),
      'the close top inset reads the current close inset, never the header padding, so it stays 4px with the four value shorthand in the browser check',
    ).toBe('var(--dasar-drawer-current-close-inset)');
    expect(
      unquoted(top.selector),
      'no close declaration may read the header padding shorthand, because parsing it is out of scope',
    ).not.toContain('header-padding');

    const row = expectPresent(
      query(fixture, '.dasar-drawer-header > .dasar-drawer-extra-header'),
      'the drawer must render div.dasar-drawer-extra-header',
    );
    const reserve = expectDeclared(row, 'padding-inline-end', '.dasar-drawer-extra-header');
    expect(
      unquoted(reserve.value),
      'the reserved close width is the close size plus the gap, so it stays 40px with the four value shorthand in the browser check',
    ).toBe('calc(var(--dasar-drawer-current-close-size)+var(--dasar-drawer-current-close-gap))');
  });

  it('D8 keeps the header minimum a border box measurement with the four value shorthand', async () => {
    const fixture = await createDrawer((host) =>
      host.headerStyle.set({ '--dasar-drawer-header-padding': '10px 20px 30px 40px' }),
    );
    IN_SHEET();

    expect(
      compact(expectDeclared(header(fixture), 'min-block-size', 'div.dasar-drawer-header').value),
      'the border box minimum contains both 4px insets, so the header measures 57px with the four value shorthand in the browser check',
    ).toBe(
      'calc(var(--dasar-drawer-current-close-size)+2*var(--dasar-drawer-current-close-inset)+1px)',
    );
  });
});

describe('Drawer close header states', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  it('D13 anchors the built-in close to the header corner so a tall header does not move it', async () => {
    const fixture = await createDrawer((host) => host.tallHeader.set(true));
    IN_SHEET();

    expect(
      query(fixture, '.dasar-drawer-header-content .tall-header'),
      'a tall header-slot content must stay in the header content box',
    ).not.toBeNull();
    const wrapper = builtInWrapper(fixture);
    expect(
      compact(expectDeclared(wrapper, 'position', '.dasar-drawer-close.built-in').value),
      'the close is out of flow, so an 80px header content cannot move it in the browser check',
    ).toBe('absolute');
    expect(
      compact(expectDeclared(wrapper, 'inset-block-start', 'the built in close').value),
      'the close keeps the current inset from the header top, which the browser check measures as 4px',
    ).toBe('var(--dasar-drawer-current-close-inset)');
    expect(
      compact(expectDeclared(wrapper, 'inset-inline-end', 'the built in close').value),
      'the close keeps the current inset from the header end, which the browser check measures as 4px',
    ).toBe('var(--dasar-drawer-current-close-inset)');

    fixture.componentInstance.tallHeader.set(false);
    await settle(fixture);
    expect(
      query(fixture, '.dasar-drawer-header-content .tall-header'),
      'the conditional header content must be removed when its condition turns false',
    ).toBeNull();
  });

  it('D13 keeps a custom close normal flow and natural size', async () => {
    const fixture = await createDrawer((host) => {
      host.withCustomClose.set(true);
      host.hasLabel.set(false);
    });
    IN_SHEET();

    const wrapper = expectPresent(
      query(fixture, '.dasar-drawer-header .dasar-drawer-close'),
      'a custom closeable-slot still renders the close wrapper',
    );
    expect(
      query(fixture, '.dasar-drawer-close .custom-close'),
      'the custom closeable-slot content must be projected into the close wrapper',
    ).not.toBeNull();
    expect(
      query(fixture, '.dasar-drawer-close.built-in'),
      'a custom closeable-slot close must carry no built-in marker',
    ).toBeNull();
    expect(
      winnerOf(wrapper, 'position'),
      'a custom close keeps its normal flow position, from the Close geometry section',
    ).toBeNull();
    expect(
      [
        'width',
        'height',
        'margin-block',
        'margin-inline-end',
        'inset-block-start',
        'inset-inline-end',
      ]
        .map((property) => winnerOf(wrapper, property)?.selector)
        .filter((selector) => unquoted(selector ?? '').includes('built-in')),
      'a custom close receives none of the built in size, margin or inset declarations',
    ).toEqual([]);
  });

  it('D13 keeps the fluid header at zero padding and still applies the minimum', async () => {
    const fixture = await createDrawer((host) => host.headerFluid.set(true));
    IN_SHEET();

    const element = header(fixture);
    const padding = expectDeclared(element, 'padding', 'the fluid header');
    expect(compact(padding.value), 'the fluid header keeps its zero padding').toMatch(/^0(px)?$/);
    expect(
      padding.important,
      'the fluid rule keeps its existing importance, so an app padding cannot win over it',
    ).toBe(true);
    expect(
      compact(expectDeclared(element, 'min-block-size', 'the fluid header').value),
      'the minimum is not a padding declaration, so a fluid header with a built in close still measures 37px at default text in the browser check',
    ).toBe(
      'calc(var(--dasar-drawer-current-close-size)+2*var(--dasar-drawer-current-close-inset)+1px)',
    );
  });

  it('D13 keeps the body scrolling and the actions row outside it around a tall header', async () => {
    const fixture = await createDrawer((host) => host.tallHeader.set(true));
    IN_SHEET();

    const body = expectPresent(
      query(fixture, '.dasar-drawer-body'),
      'the drawer must render div.dasar-drawer-body',
    );
    expect(
      compact(expectDeclared(body, 'overflow-y', 'div.dasar-drawer-body').value),
      'the body keeps its own scrolling, from the Corners and clipping section',
    ).toBe('auto');
    expect(
      compact(expectDeclared(body, 'min-height', 'div.dasar-drawer-body').value),
      'the body may shrink, so a tall header pushes its content to scroll instead of the footer',
    ).toMatch(/^0(px)?$/);
    const actions = expectPresent(
      query(fixture, '.dasar-drawer-actions'),
      'the drawer must render div.dasar-drawer-actions for an action slot',
    );
    expect(
      compact(expectDeclared(actions, 'flex-shrink', 'div.dasar-drawer-actions').value),
      'the actions row stays outside the scrolling body and does not shrink',
    ).toMatch(/^0(px)?$/);
  });
});
