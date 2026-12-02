import { Component, reflectComponentType, signal, ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawer, DasarDrawerComponent, DasarDrawerHeaderSlot } from './dasar-drawer';
import * as drawerExports from './dasar-drawer';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';

/**
 * Cases D1, D2 and D3 of the Drawer test list in CONTRACTS.md
 *
 * A name that does not exist yet cannot be reached from a template, because an unknown binding and
 * an unknown directive are compile errors rather than test failures, so every new export and input
 * goes through the module namespace and through reflectComponentType. A missing name therefore
 * fails on an assertion that names it
 *
 * The expected values come from the Public API and Layout declarations sections of CONTRACTS.md
 */

type Metadata = Record<string, unknown>;

const namespace = drawerExports as unknown as Metadata;

const declaredInputs = (): string[] =>
  (reflectComponentType(DasarDrawer)?.inputs ?? []).map((input) => input.templateName);

const selectorShape = (directive: unknown): string =>
  JSON.stringify(
    (directive as { ɵdir?: { selectors?: unknown } }).ɵdir?.selectors ?? 'no directive metadata',
  );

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

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true" [placement]="placement()" [closable]="closable()" label="Title">
      <p class="body-text">Body</p>
      <div action-slot class="action-wrapper"><button class="action-btn">OK</button></div>
    </dasar-drawer>
  `,
})
class DrawerOverlayHost {
  placement = signal<'right' | 'bottom'>('right');
  closable = signal(true);
}

type Fixture = ComponentFixture<DrawerOverlayHost>;
const configure = async (drawerConfig?: Metadata): Promise<void> => {
  const providers = drawerConfig
    ? [{ provide: DASAR_THEME_PROVIDER, useValue: { componentConfig: { drawer: drawerConfig } } }]
    : [];
  await TestBed.configureTestingModule({
    imports: [DrawerOverlayHost],
    providers,
  }).compileComponents();
};

const createDrawer = async (): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerOverlayHost);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const drawerComponent = (fixture: Fixture): DasarDrawer =>
  fixture.debugElement.children[0].injector.get(DasarDrawer);

/**
 * Writes an input that the component may not declare yet. The metadata lookup is the assertion
 * that fails first, so the failure names the missing input instead of a type error
 */
const applyInput = (fixture: Fixture, name: string, value: unknown): void => {
  const declared = (reflectComponentType(DasarDrawer)?.inputs ?? []).find(
    (input) => input.templateName === name,
  );
  expect(
    declared,
    `dasar-drawer must declare the ${name} input with that template name, from the Public API table`,
  ).toBeTruthy();
  fixture.debugElement.children[0].injector.get(ChangeDetectorRef).markForCheck();
  (drawerComponent(fixture) as unknown as Metadata)[declared!.propName] = value;
  fixture.detectChanges();
};

const query = <T extends Element = HTMLElement>(fixture: Fixture, selector: string): T | null =>
  fixture.nativeElement.querySelector(selector) as T | null;

const actionsRow = (fixture: Fixture): HTMLElement => {
  const row = query(fixture, '.dasar-drawer-actions');
  expect(
    row,
    'the drawer must render the actions row when an action slot is supplied, from the Template structure section',
  ).not.toBeNull();
  return row as HTMLElement;
};

const instanceOf = (fixture: Fixture): Metadata => drawerComponent(fixture) as unknown as Metadata;

const ALIGNMENTS: [string, string][] = [
  ['start', 'flex-start'],
  ['center', 'center'],
  ['end', 'flex-end'],
  ['between', 'space-between'],
];

describe('Drawer overlay public API', () => {
  beforeEach(async () => {
    await configure();
  });

  it('D1 exports DasarDrawerExtraHeaderSlot with the extra-header-slot attribute selector', () => {
    const extraHeader = namespace['DasarDrawerExtraHeaderSlot'];
    expect(
      extraHeader,
      'dasar-drawer must export DasarDrawerExtraHeaderSlot, from the Public API table',
    ).toBeTruthy();
    expect(
      selectorShape(extraHeader),
      'DasarDrawerExtraHeaderSlot must be a standalone directive whose selector is [extra-header-slot], which is the shape the existing header slot directive has with the new attribute name',
    ).toBe(selectorShape(DasarDrawerHeaderSlot).replace('header-slot', 'extra-header-slot'));
  });

  it('D1 keeps the drawer export array in the order the contract lists', () => {
    const names = [
      'DasarDrawerExtraHeaderSlot',
      'DasarDrawerHeaderSlot',
      'DasarDrawerCloseableSlot',
      'DasarDrawerActionSlot',
      'DasarDrawer',
    ];
    for (const name of names) {
      expect(
        namespace[name],
        `dasar-drawer must export ${name}, from the exact export arrays in the Public API section`,
      ).toBeTruthy();
    }
    const array = namespace['DasarDrawerComponent'] as readonly unknown[] | undefined;
    expect(array, 'DasarDrawerComponent must stay exported').toBeTruthy();
    expect(
      (array ?? []).map((entry) => selectorShape(entry)),
      'DasarDrawerComponent must list the extra header slot first, then header, closeable, action and the drawer, from the Public API section',
    ).toEqual(names.map((name) => selectorShape(namespace[name])));
  });

  it('D1 declares the action-align, extra-header-class and extra-header-style inputs', () => {
    const inputs = declaredInputs();
    expect(
      inputs,
      'dasar-drawer must declare the action-align input, from the Public API table',
    ).toContain('action-align');
    expect(
      inputs,
      'dasar-drawer must declare the extra-header-class input, from the Public API table',
    ).toContain('extra-header-class');
    expect(
      inputs,
      'dasar-drawer must declare the extra-header-style input, from the Public API table',
    ).toContain('extra-header-style');
  });

  it('D1 defaults actionAlign to undefined and the extra header class and style to null', async () => {
    const fixture = await createDrawer();
    const drawer = instanceOf(fixture);
    expect(
      'actionAlign' in drawer,
      'dasar-drawer must expose an actionAlign property, from the Public API table',
    ).toBe(true);
    expect(
      drawer['actionAlign'],
      'the actionAlign fallback is undefined, so the actions keep the end position and natural widths',
    ).toBeUndefined();
    expect(
      'extraHeaderClass' in drawer,
      'dasar-drawer must expose an extraHeaderClass property, from the Public API table',
    ).toBe(true);
    expect(drawer['extraHeaderClass'], 'the extraHeaderClass fallback is null').toBeNull();
    expect(
      'extraHeaderStyle' in drawer,
      'dasar-drawer must expose an extraHeaderStyle property, from the Public API table',
    ).toBe(true);
    expect(drawer['extraHeaderStyle'], 'the extraHeaderStyle fallback is null').toBeNull();
  });
});

describe('Drawer overlay action alignment', () => {
  beforeEach(async () => {
    await configure();
  });

  it('D2 leaves data-align absent and the actions row at flex-end when action-align is unset', async () => {
    const fixture = await createDrawer();
    const row = actionsRow(fixture);
    expect(
      row.getAttribute('data-align'),
      'an unset action-align binds a null attribute value, so data-align stays absent and the actions sit at the end',
    ).toBeNull();
    const winner = winnerOf(row, 'justify-content');
    expect(
      winner,
      'the drawer stylesheet must still place the actions at the end when no alignment is set',
    ).not.toBeNull();
    expect(compact(winner!.value), 'the base actions rule keeps justify-content flex-end').toBe(
      'flex-end',
    );
    expect(
      unquoted(winner!.selector),
      'the unset case must not come from a data-align rule',
    ).not.toContain('data-align');
  });

  for (const [value, justify] of ALIGNMENTS) {
    it(`D2 maps the ${value} action-align input to data-align and the ${justify} justification`, async () => {
      const fixture = await createDrawer();
      applyInput(fixture, 'action-align', value);
      const row = actionsRow(fixture);
      expect(
        row.getAttribute('data-align'),
        `the ${value} action-align input must reach data-align on the actions row, from the Template structure section`,
      ).toBe(value);
      const winner = winnerOf(row, 'justify-content');
      expect(
        winner,
        `the drawer stylesheet must ship a data-align ${value} rule that sets justify-content ${justify}, from the Layout declarations section`,
      ).not.toBeNull();
      expect(
        compact(winner!.value),
        `the ${value} alignment is justify-content ${justify}, from the Layout declarations section`,
      ).toBe(justify);
      expect(
        unquoted(winner!.selector),
        `the winning rule must be the data-align ${value} rule`,
      ).toContain(`[data-align=${value}]`);
    });
  }

  for (const [value, justify] of ALIGNMENTS) {
    it(`D2 maps the ${value} drawer.actionAlign config value to the same data-align and justification`, async () => {
      await configure({ actionAlign: value });
      const fixture = await createDrawer();
      const row = actionsRow(fixture);
      expect(
        row.getAttribute('data-align'),
        `the drawer.actionAlign config value ${value} must reach data-align, from the config key modal/drawer row in the Public API section`,
      ).toBe(value);
      const winner = winnerOf(row, 'justify-content');
      expect(
        winner,
        `a config supplied ${value} alignment must resolve to justify-content ${justify}`,
      ).not.toBeNull();
      expect(compact(winner!.value), `the ${value} config value means ${justify}`).toBe(justify);
    });
  }
});

describe('Drawer overlay input priority over config', () => {
  it('D3 lets an explicit action-align input beat a conflicting config value', async () => {
    await configure({ actionAlign: 'start' });
    const fixture = await createDrawer();
    applyInput(fixture, 'action-align', 'end');
    const row = actionsRow(fixture);
    expect(
      row.getAttribute('data-align'),
      'explicit inputs keep priority over the config value, from the Public API section',
    ).toBe('end');
  });

  it('D3 lets explicit extra header class and style inputs beat the config values', async () => {
    await configure({ extraHeaderClass: 'config-extra', extraHeaderStyle: { color: 'red' } });
    const fixture = await createDrawer();
    applyInput(fixture, 'extra-header-class', 'input-extra');
    applyInput(fixture, 'extra-header-style', { color: 'green' });
    const row = query(fixture, '.dasar-drawer-extra-header');
    expect(
      row,
      'the drawer must render div.dasar-drawer-extra-header so the extra header class and style bindings have a target, from the Template structure section',
    ).not.toBeNull();
    expect(
      row!.classList.contains('input-extra'),
      'explicit inputs keep priority over the config value, so the input class wins',
    ).toBe(true);
    expect(
      row!.classList.contains('config-extra'),
      'the config class must not also reach the extra header row when the input is set',
    ).toBe(false);
    expect(row!.style.color, 'the explicit extra header style wins over the config style').toBe(
      'green',
    );
  });
});
