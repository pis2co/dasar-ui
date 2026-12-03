import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDrawer, DasarDrawerComponent } from './dasar-drawer';

/**
 * Case D15 of the Drawer test list in CONTRACTS.md, the Design-off guard list, and the accepted
 * limits
 *
 * These guards describe drawer behaviour that must not change while the new slots, close geometry
 * and corners arrive: the square design off panel, the placement borders, the overlay, the
 * animation names and durations including reduced motion, the body and actions padding, typography,
 * colors, dimensions, the resize handle geometry, the resizing events, the focus restore, the
 * Escape key and the value accessor. They pass before the change and must keep passing after it
 */

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const collectRules = (): FoundRule[] => {
  const found: FoundRule[] = [];
  let index = 0;
  const visit = (rules: CSSRuleList, media: string | null): void => {
    for (const rule of Array.from(rules)) {
      index += 1;
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules, mediaRule.media.mediaText);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style, index, media });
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
    visit(rules, null);
  }
  return found;
};

const plainSelector = (selector: string): string => selector.replace(/:where\(([^()]*)\)/g, '$1');

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^()]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

interface Candidate {
  selector: string;
  value: string;
  weight: number;
  index: number;
}

const candidatesFor = (element: Element, property: string): Candidate[] => {
  const found: Candidate[] = [];
  for (const rule of collectRules()) {
    if (rule.media !== null) continue;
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

const IN_SHEET = (): void => {
  const found = collectRules().filter((rule) => rule.selector.includes('.dasar-drawer'));
  expect(
    found.length,
    'the drawer stylesheet rules must be in the document while a drawer renders, so a missing declaration is a finding rather than a missing stylesheet',
  ).toBeGreaterThan(0);
};

const expectUnchanged = (
  element: Element,
  property: string,
  expected: string,
  label: string,
): void => {
  const winner = winnerOf(element, property);
  expect(
    winner,
    `the design off drawer must keep its ${property} on ${label}, from the Design-off guard list`,
  ).not.toBeNull();
  if (compact(expected) === '0') {
    expect(compact(winner!.value), `the design off ${property} of ${label} must stay zero`).toMatch(
      /^0(px)?$/,
    );
    return;
  }
  expect(
    compact(winner!.value),
    `the design off ${property} of ${label} must stay ${expected}`,
  ).toBe(compact(expected));
};

const animationEnd = (target: Element, animationName: string): void => {
  const event = new Event('animationend', { bubbles: true });
  Object.assign(event, { animationName });
  target.dispatchEvent(event);
};

const pointer = (target: Element, type: string, x: number, y: number): void => {
  target.dispatchEvent(
    new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true }),
  );
};

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <button class="trigger" (click)="show.set(true)">Open</button>
    <dasar-drawer
      [show]="show()"
      [placement]="placement()"
      [appearance]="appearance()"
      [resizable]="resizable()"
      label="Title"
      (showChange)="show.set($event)"
    >
      <p class="body-text">Body</p>
      <div action-slot><button class="action-btn">OK</button></div>
    </dasar-drawer>
  `,
})
class DrawerGuardHost {
  show = signal(false);
  placement = signal<'right' | 'bottom'>('right');
  appearance = signal<'outline' | 'elevated'>('outline');
  resizable = signal(false);
}

type Fixture = ComponentFixture<DrawerGuardHost>;

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DrawerGuardHost] }).compileComponents();
};

const settle = async (fixture: Fixture): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const createDrawer = async (setup?: (host: DrawerGuardHost) => void): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DrawerGuardHost);
  setup?.(fixture.componentInstance);
  await settle(fixture);
  return fixture;
};

const query = <T extends Element = HTMLElement>(fixture: Fixture, selector: string): T | null =>
  fixture.nativeElement.querySelector(selector) as T | null;

describe('Drawer design off style guards', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
  });

  it('D15 keeps the panel surface, typography and flex layout', async () => {
    const fixture = await createDrawer((host) => host.show.set(true));
    const panel = query(fixture, '.dasar-drawer-container');
    expect(panel, 'the drawer must render div.dasar-drawer-container').not.toBeNull();
    IN_SHEET();

    expectUnchanged(
      panel!,
      'background-color',
      'var(--dasar-drawer-background, var(--dasar-theme-bg-surface-color))',
      'div.dasar-drawer-container',
    );
    expectUnchanged(
      panel!,
      'color',
      'var(--dasar-drawer-body-color, var(--dasar-theme-text-primary-color))',
      'div.dasar-drawer-container',
    );
    expectUnchanged(
      panel!,
      'font-size',
      'var(--dasar-drawer-font-size, var(--dasar-font-size-base))',
      'div.dasar-drawer-container',
    );
    expectUnchanged(panel!, 'display', 'flex', 'div.dasar-drawer-container');
    expectUnchanged(panel!, 'flex-direction', 'column', 'div.dasar-drawer-container');
    expectUnchanged(panel!, 'box-sizing', 'border-box', 'div.dasar-drawer-container');
    expectUnchanged(panel!, 'position', 'relative', 'div.dasar-drawer-container');
  });

  it('D15 keeps the placement borders, dimensions and animation names', async () => {
    const right = await createDrawer((host) => host.show.set(true));
    const panel = query(right, '.dasar-drawer-container');
    expect(panel, 'the drawer must render div.dasar-drawer-container').not.toBeNull();
    IN_SHEET();

    expectUnchanged(
      panel!,
      'border-left',
      '1px solid var(--dasar-drawer-border, var(--dasar-theme-border-strong-color))',
      'a right placement',
    );
    expectUnchanged(panel!, 'height', '100%', 'a right placement');
    expectUnchanged(panel!, 'max-width', '100%', 'a right placement');
    expectUnchanged(panel!, 'animation-name', 'dasar-drawer-in-right', 'a right placement');

    right.componentInstance.placement.set('bottom');
    await settle(right);
    const bottomPanel = query(right, '.dasar-drawer-container');
    expectUnchanged(
      bottomPanel!,
      'border-top',
      '1px solid var(--dasar-drawer-border, var(--dasar-theme-border-strong-color))',
      'a bottom placement',
    );
    expectUnchanged(bottomPanel!, 'width', '100%', 'a bottom placement');
    expectUnchanged(bottomPanel!, 'max-height', '100%', 'a bottom placement');
    expectUnchanged(bottomPanel!, 'animation-name', 'dasar-drawer-in-bottom', 'a bottom placement');
  });

  it('D15 keeps the overlay declarations and the fade animation', async () => {
    const fixture = await createDrawer((host) => host.show.set(true));
    const overlay = query(fixture, '.dasar-overlay-backdrop.dasar-drawer-overlay');
    expect(
      overlay,
      'the drawer must render div.dasar-overlay-backdrop.dasar-drawer-overlay',
    ).not.toBeNull();
    IN_SHEET();

    expectUnchanged(overlay!, 'padding', '0', 'the drawer overlay');
    expectUnchanged(overlay!, 'align-items', 'stretch', 'the drawer overlay');
    expectUnchanged(
      overlay!,
      'justify-content',
      'flex-end',
      'a right placement overlay, which places the panel at the inline end',
    );
    expectUnchanged(
      overlay!,
      'animation',
      'dasar-drawer-fade-in var(--dasar-drawer-animation-duration, 250ms) ease forwards',
      'the drawer overlay',
    );
  });

  it('D15 keeps the reduced motion override', async () => {
    const fixture = await createDrawer((host) => host.show.set(true));
    expect(query(fixture, '.dasar-drawer-container')).not.toBeNull();
    IN_SHEET();

    const reduced = collectRules().filter(
      (rule) =>
        (rule.media ?? '').includes('prefers-reduced-motion') &&
        rule.selector.includes('.dasar-drawer'),
    );
    expect(
      reduced.length,
      'the drawer keeps a reduced motion rule for its overlay and container',
    ).toBeGreaterThan(0);
    expect(
      reduced.map((rule) => compact(rule.style.getPropertyValue('animation-duration'))),
      'reduced motion shortens the drawer animation to 1ms',
    ).toEqual(reduced.map(() => '1ms'));
  });

  it('D15 keeps the body and actions padding, gap and typography', async () => {
    const fixture = await createDrawer((host) => host.show.set(true));
    const body = query(fixture, '.dasar-drawer-body');
    const actions = query(fixture, '.dasar-drawer-actions');
    const title = query(fixture, '.dasar-drawer-title');
    expect(body, 'the drawer must render div.dasar-drawer-body').not.toBeNull();
    expect(actions, 'the drawer must render div.dasar-drawer-actions').not.toBeNull();
    expect(title, 'the drawer must render span.dasar-drawer-title for a label').not.toBeNull();
    IN_SHEET();

    expectUnchanged(
      body!,
      'padding',
      'var(--dasar-drawer-body-padding, var(--dasar-space-4))',
      'div.dasar-drawer-body',
    );
    expectUnchanged(
      body!,
      'line-height',
      'var(--dasar-line-height-normal)',
      'div.dasar-drawer-body',
    );
    expectUnchanged(
      actions!,
      'padding',
      'var(--dasar-drawer-actions-padding, var(--dasar-space-base) var(--dasar-space-4))',
      'div.dasar-drawer-actions',
    );
    expectUnchanged(
      actions!,
      'background-color',
      'var(--dasar-drawer-actions-background, transparent)',
      'div.dasar-drawer-actions',
    );
    expect(
      compact(winnerOf(actions!, 'gap')?.value ?? ''),
      'the base actions gap chain keeps the app variable first and stays available for the new wrapper rules',
    ).toMatch(/^var\(--dasar-drawer-actions-gap,/);
    expectUnchanged(
      title!,
      'font-weight',
      'var(--dasar-drawer-title-font-weight, var(--dasar-font-weight-semibold))',
      'span.dasar-drawer-title',
    );
  });

  it('D15 keeps the elevated appearance declarations', async () => {
    const fixture = await createDrawer((host) => {
      host.show.set(true);
      host.appearance.set('elevated');
    });
    const panel = query(fixture, '.dasar-drawer-container');
    expect(panel, 'the drawer must render div.dasar-drawer-container').not.toBeNull();
    IN_SHEET();

    expectUnchanged(
      panel!,
      'background-color',
      'var(--dasar-drawer-elevated-bg, var(--dasar-theme-bg-surface-color))',
      'an elevated drawer',
    );
    expectUnchanged(
      panel!,
      'box-shadow',
      'var(--dasar-drawer-elevated-shadow, 0 25px 60px rgba(0, 0, 0, 0.3))',
      'an elevated drawer',
    );
  });

  it('D15 keeps the resize handle geometry on the panel edge', async () => {
    const fixture = await createDrawer((host) => {
      host.show.set(true);
      host.resizable.set(true);
    });
    const handle = query(fixture, '.dasar-drawer-resize-handle');
    expect(handle, 'a resizable drawer must render div.dasar-drawer-resize-handle').not.toBeNull();
    IN_SHEET();

    expectUnchanged(
      handle!,
      'width',
      'var(--dasar-drawer-resize-handle-size, 4px)',
      'a right placement handle',
    );
    expectUnchanged(handle!, 'inset', '0 auto 0 0', 'a right placement handle');
    expectUnchanged(handle!, 'cursor', 'ew-resize', 'a right placement handle');
    expectUnchanged(handle!, 'position', 'absolute', 'the resize handle');
  });
});

describe('Drawer design off behaviour guards', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('D15 keeps the resizing events and the width update', async () => {
    const fixture = await createDrawer((host) => {
      host.show.set(true);
      host.resizable.set(true);
    });
    const drawer = fixture.debugElement.children[1].injector.get(DasarDrawer);
    const widthUpdates: number[] = [];
    drawer.onWidthUpdate.subscribe((value) => widthUpdates.push(value));

    const panel = query(fixture, '.dasar-drawer-container')!;
    panel.getBoundingClientRect = () => ({ width: 400, height: 500 }) as DOMRect;
    const handle = query(fixture, '.dasar-drawer-resize-handle')!;

    pointer(handle, 'pointerdown', 600, 100);
    pointer(handle, 'pointermove', 500, 100);
    await settle(fixture);
    expect(panel.style.width, 'a drag to the left grows a right drawer by 100px').toBe('500px');
    expect(panel.classList, 'the panel reports that it is resizing').toContain('resizing');

    pointer(handle, 'pointerup', 500, 100);
    await settle(fixture);
    expect(widthUpdates, 'the release reports the new width once').toEqual([500]);
    expect(panel.classList).not.toContain('resizing');
  });

  it('D15 keeps the Escape key and the focus restore', async () => {
    const fixture = await createDrawer();
    const trigger = query(fixture, '.trigger') as HTMLElement;
    trigger.focus();
    expect(document.activeElement, 'the trigger must hold the focus before the drawer opens').toBe(
      trigger,
    );

    fixture.componentInstance.show.set(true);
    await settle(fixture);
    expect(query(fixture, '.dasar-drawer-container'), 'the drawer must open').not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle(fixture);
    expect(fixture.componentInstance.show(), 'Escape closes the drawer').toBe(false);

    animationEnd(query(fixture, '.dasar-drawer-container')!, 'dasar-drawer-out-right');
    await settle(fixture);
    expect(
      query(fixture, '.dasar-drawer-container'),
      'the panel is removed after the leave animation',
    ).toBeNull();
    expect(
      document.activeElement,
      'the focus returns to the element that held it before the drawer opened',
    ).toBe(trigger);
  });

  it('D15 keeps the value accessor behaviour', async () => {
    const fixture = await createDrawer();
    const drawer = fixture.debugElement.children[1].injector.get(DasarDrawer);
    const changes: boolean[] = [];
    drawer.registerOnChange((value: boolean) => changes.push(value));
    let touched = 0;
    drawer.registerOnTouched(() => {
      touched += 1;
    });

    drawer.writeValue(true);
    await settle(fixture);
    expect(
      query(fixture, '.dasar-drawer-container'),
      'writeValue true opens the drawer',
    ).not.toBeNull();

    drawer.close();
    await settle(fixture);
    expect(changes, 'closing reports the new value to the registered change handler').toEqual([
      false,
    ]);
    expect(touched, 'closing also reports the touched state').toBeGreaterThan(0);
  });
});
