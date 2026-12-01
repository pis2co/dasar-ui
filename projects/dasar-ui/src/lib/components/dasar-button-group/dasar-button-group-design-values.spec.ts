import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButtonComponent } from '../dasar-button/dasar-button';
import {
  DasarButtonGroupComponent,
  DasarButtonGroupOrientationType,
  DasarButtonGroupRadiusType,
} from './dasar-button-group';

/**
 * Contracts sections 5.1, 4.2 and 13.2: the design on gap, the corners per
 * radius name with their priority chains, and the joined corners of an attached
 * group.
 *
 * Each check reads the style text Angular adds to the test document while the
 * group is rendered, keeps `:where([data-dasar-design='on'])` in the selector so
 * a design rule matches only while the design marker is on, resolves the winner
 * by weight then document order, and compares the declaration the contracts name.
 */

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const DESIGN_ATTRIBUTE = 'data-dasar-design';
const DESIGN_GAP = 'var(--dasar-btn-group-gap, var(--dasar-ds-space-8))';
const BASE_GAP = 'var(--dasar-btn-group-gap, var(--dasar-space-base))';

const RADIUS_ROWS = [
  { name: 'none', design: 'var(--dasar-ds-radius-0)', current: 'var(--dasar-radius-none)' },
  { name: 'xs', design: 'var(--dasar-ds-radius-4)', current: 'var(--dasar-radius-xs)' },
  { name: 'sm', design: 'var(--dasar-ds-radius-4)', current: 'var(--dasar-radius-sm)' },
  { name: 'md', design: 'var(--dasar-ds-radius-8)', current: 'var(--dasar-radius-md)' },
  { name: 'lg', design: 'var(--dasar-ds-radius-12)', current: 'var(--dasar-radius-lg)' },
  { name: 'xl', design: 'var(--dasar-ds-radius-16)', current: 'var(--dasar-radius-xl)' },
  { name: 'full', design: 'var(--dasar-ds-radius-full)', current: 'var(--dasar-radius-full)' },
] as const;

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

/**
 * The design guard is kept, so a rule matches only while `data-dasar-design="on"`
 * is on the document element. Only a pseudo element is removed, because a DOM
 * element can never match one.
 */
const matchableSelector = (selector: string): string =>
  selector.replace(/::(?:after|before|placeholder|selection|first-line|marker)\b/g, '');

const matchesElement = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(matchableSelector(part.trim()));
    } catch {
      return false;
    }
  });

const weightOf = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\.[\w-]+|\[[^\]]*\]|#[\w-]+|:[\w-]+\(/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

/** The declarations of every rule that matches, applied by weight then document order. */
const styleOf = (element: Element): Map<string, string> => {
  const merged = new Map<string, string>();
  const applying = collectRules()
    .filter((rule) => rule.media === null && matchesElement(rule.selector, element))
    .sort((a, b) => weightOf(a.selector) - weightOf(b.selector) || a.index - b.index);
  for (const rule of applying) {
    for (let position = 0; position < rule.style.length; position += 1) {
      const name = rule.style.item(position);
      merged.set(name, rule.style.getPropertyValue(name));
    }
  }
  return merged;
};

/** A corner, from its longhand, or from the shorthand when only that is set. */
const cornerOf = (style: Map<string, string>, side: string): string => {
  const longhand = style.get(`border-${side}-radius`);
  if (longhand) return compact(longhand);
  return compact(style.get('border-radius') ?? '');
};

const setDesignMarker = (on: boolean): void => {
  if (on) {
    document.documentElement.setAttribute(DESIGN_ATTRIBUTE, 'on');
  } else {
    document.documentElement.removeAttribute(DESIGN_ATTRIBUTE);
  }
};

const withDesign = async (on: boolean, body: () => Promise<void> | void): Promise<void> => {
  setDesignMarker(on);
  try {
    await body();
  } finally {
    setDesignMarker(false);
  }
};

@Component({
  selector: 'spec-group-design-host',
  standalone: true,
  imports: [DasarButtonGroupComponent, DasarButtonComponent],
  template: `
    <dasar-button-group [attached]="attached()" [orientation]="orientation()" [radius]="radius()">
      <dasar-button>A</dasar-button>
      <dasar-button>B</dasar-button>
      <dasar-button>C</dasar-button>
    </dasar-button-group>
  `,
})
class GroupDesignHost {
  attached = signal(true);
  orientation = signal<DasarButtonGroupOrientationType>('horizontal');
  radius = signal<DasarButtonGroupRadiusType>('md');
}

const createHost = async (): Promise<ComponentFixture<GroupDesignHost>> => {
  await TestBed.configureTestingModule({ imports: [GroupDesignHost] }).compileComponents();
  const fixture = TestBed.createComponent(GroupDesignHost);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const containerOf = (fixture: ComponentFixture<unknown>): HTMLElement => {
  const container = (fixture.nativeElement as HTMLElement).querySelector(
    '.dasar-button-group-container',
  ) as HTMLElement | null;
  expect(container, 'the group must render a .dasar-button-group-container element').not.toBeNull();
  return container as HTMLElement;
};

const buttonHostsOf = (fixture: ComponentFixture<unknown>): HTMLElement[] =>
  Array.from(containerOf(fixture).querySelectorAll(':scope > .dasar-button')) as HTMLElement[];

const nativesOf = (fixture: ComponentFixture<unknown>): HTMLButtonElement[] =>
  Array.from(containerOf(fixture).querySelectorAll('.dasar-button-native')) as HTMLButtonElement[];

const ruleFor = (predicate: (rule: FoundRule) => boolean): FoundRule | undefined =>
  collectRules().find(predicate);

describe('DasarButtonGroup design on gap', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  it('uses the design gap between detached buttons and keeps the component variable first', async () => {
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    const container = containerOf(fixture);

    await withDesign(true, () => {
      const gap = compact(styleOf(container).get('gap') ?? '');
      expect(
        gap,
        'contracts section 5.1 gives the detached gap var(--dasar-btn-group-gap, var(--dasar-ds-space-8)), with the current component variable first',
      ).toBe(compact(DESIGN_GAP));
    });
  });

  it('keeps the current detached gap with the design off', async () => {
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    const gap = compact(styleOf(containerOf(fixture)).get('gap') ?? '');
    expect(
      gap,
      'contracts section 6 keeps the current detached gap with the design off, so the design rule must be guarded by the design marker',
    ).toBe(compact(BASE_GAP));
  });

  it('places the design gap rule after the current gap rule with at least the same weight', async () => {
    // a design guarded rule matches the container only while the design marker is on
    setDesignMarker(true);
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    const container = containerOf(fixture);

    const base = collectRules().find(
      (rule) =>
        rule.media === null &&
        !new RegExp(DESIGN_ATTRIBUTE).test(rule.selector) &&
        compact(rule.style.getPropertyValue('gap')) === compact(BASE_GAP) &&
        matchesElement(rule.selector, container),
    );
    const design = collectRules().find(
      (rule) =>
        rule.media === null &&
        new RegExp(DESIGN_ATTRIBUTE).test(rule.selector) &&
        compact(rule.style.getPropertyValue('gap')) === compact(DESIGN_GAP) &&
        matchesElement(rule.selector, container),
    );

    expect(base, 'the current detached gap rule must exist').toBeDefined();
    expect(
      design,
      'contracts section 5.1 requires a design guarded rule that reads var(--dasar-ds-space-8) for the detached gap',
    ).toBeDefined();
    if (!base || !design) return;
    expect(
      design.index,
      'each design rule must come after the base rule it replaces',
    ).toBeGreaterThan(base.index);
    expect(
      weightOf(design.selector),
      'the design gap rule must not be weaker than the base rule it replaces',
    ).toBeGreaterThanOrEqual(weightOf(base.selector));
  });

  it('adds no gap to an attached group in either mode', async () => {
    const fixture = await createHost();
    const container = containerOf(fixture);

    for (const on of [false, true]) {
      setDesignMarker(on);
      const gap = compact(styleOf(container).get('gap') ?? '');
      expect(
        gap,
        `an attached group joins its buttons with a 1px overlap, so it must have no gap with the design ${on ? 'on' : 'off'}`,
      ).toBe('');
    }
    setDesignMarker(false);
  });
});

describe('DasarButtonGroup design on corners per radius name', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  for (const row of RADIUS_ROWS) {
    it(`gives the radius name ${row.name} the design corner ${row.design}`, async () => {
      const fixture = await createHost();
      fixture.componentInstance.radius.set(row.name);
      fixture.detectChanges();
      await fixture.whenStable();

      await withDesign(true, () => {
        const container = containerOf(fixture);
        const [first] = nativesOf(fixture);
        const local = compact(styleOf(container).get('--dasar-btn-group-radius-local') ?? '');
        const corner = cornerOf(styleOf(first), 'top-left');

        expect(
          local,
          `contracts section 4.2 sets --dasar-btn-group-radius-local to ${row.design} for the radius name ${row.name}, and section 6 stops reaching ${row.current}`,
        ).toBe(compact(row.design));
        expect(
          corner,
          'contracts section 5.1 keeps the group wide override first, then the per radius local value',
        ).toContain(compact('var(--dasar-btn-group-radius'));
        expect(
          corner,
          'contracts section 5.1 reads --dasar-btn-group-radius-local for the group outer corner',
        ).toContain(compact('--dasar-btn-group-radius-local'));
        expect(
          `${corner} ${local}`,
          `the outer corner of the radius name ${row.name} must reach the design corner ${row.design}`,
        ).toContain(compact(row.design));
      });
    });
  }

  it('keeps the current radius chain with the design off', async () => {
    const fixture = await createHost();

    for (const row of RADIUS_ROWS) {
      fixture.componentInstance.radius.set(row.name);
      fixture.detectChanges();
      await fixture.whenStable();
      const container = containerOf(fixture);
      const [first] = nativesOf(fixture);
      const local = compact(styleOf(container).get('--dasar-btn-group-radius-local') ?? '');
      const corner = cornerOf(styleOf(first), 'top-left');

      expect(
        local,
        `contracts section 6 keeps ${row.current} for the radius name ${row.name} with the design off`,
      ).toBe(compact(row.current));
      expect(
        corner,
        `the outer corner of the radius name ${row.name} must keep reading --dasar-btn-group-radius-local with the design off`,
      ).toContain(compact('--dasar-btn-group-radius-local'));
    }
  });

  it('keeps the radius name as a container class for every name', async () => {
    const fixture = await createHost();
    const container = containerOf(fixture);

    for (const row of RADIUS_ROWS) {
      fixture.componentInstance.radius.set(row.name);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(
        container.classList,
        `the radius input must keep reaching the container as the class radius-${row.name}`,
      ).toContain(`radius-${row.name}`);
    }
  });
});

describe('DasarButtonGroup joined corners', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  const outerOf = (orientation: DasarButtonGroupOrientationType): string[] =>
    orientation === 'horizontal' ? ['top-left', 'bottom-right'] : ['top-left', 'bottom-left'];

  for (const on of [false, true]) {
    for (const orientation of ['horizontal', 'vertical'] as const) {
      it(`gives the shared corners of an attached ${orientation} group no corner with the design ${on ? 'on' : 'off'}`, async () => {
        const fixture = await createHost();
        fixture.componentInstance.radius.set('xl');
        fixture.componentInstance.orientation.set(orientation);
        fixture.detectChanges();
        await fixture.whenStable();

        setDesignMarker(on);
        const natives = nativesOf(fixture);
        expect(natives.length, 'the group must render three native buttons').toBe(3);
        const [first, middle, last] = natives;
        const zero = ['0', '0px', compact('var(--dasar-ds-radius-0)')];
        const shared =
          orientation === 'horizontal'
            ? [
                cornerOf(styleOf(first), 'top-right'),
                cornerOf(styleOf(first), 'bottom-right'),
                cornerOf(styleOf(last), 'top-left'),
                cornerOf(styleOf(last), 'bottom-left'),
              ]
            : [
                cornerOf(styleOf(first), 'bottom-left'),
                cornerOf(styleOf(first), 'bottom-right'),
                cornerOf(styleOf(last), 'top-left'),
                cornerOf(styleOf(last), 'top-right'),
              ];

        expect(
          zero,
          `contracts section 5.1 gives the joined inner corners 0, so the shared corner of the second button must be 0 or var(--dasar-ds-radius-0) with the design ${on ? 'on' : 'off'}`,
        ).toContain(cornerOf(styleOf(middle), 'top-left'));
        expect(zero).toContain(cornerOf(styleOf(middle), 'top-right'));
        expect(zero).toContain(cornerOf(styleOf(middle), 'bottom-left'));
        expect(zero).toContain(cornerOf(styleOf(middle), 'bottom-right'));
        for (const corner of shared) {
          expect(
            zero,
            `every corner an attached ${orientation} group shares with a neighbour must be square with the design ${on ? 'on' : 'off'}`,
          ).toContain(corner);
        }
      });
    }
  }

  for (const orientation of ['horizontal', 'vertical'] as const) {
    it(`keeps the outer corners of an attached ${orientation} group on the group radius`, async () => {
      const fixture = await createHost();
      fixture.componentInstance.radius.set('xl');
      fixture.componentInstance.orientation.set(orientation);
      fixture.detectChanges();
      await fixture.whenStable();

      const natives = nativesOf(fixture);
      const [first, , last] = natives;
      const [firstOuter, lastOuter] = outerOf(orientation);
      expect(
        cornerOf(styleOf(first), firstOuter),
        'the first button keeps the group outer corner on its outer side',
      ).toContain(compact('--dasar-btn-group-radius-local'));
      expect(
        cornerOf(styleOf(last), lastOuter),
        'the last button keeps the group outer corner on its outer side',
      ).toContain(compact('--dasar-btn-group-radius-local'));
    });
  }

  it('keeps the button radius in a detached group', async () => {
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.componentInstance.radius.set('xl');
    fixture.detectChanges();
    await fixture.whenStable();

    const [first] = nativesOf(fixture);
    expect(
      cornerOf(styleOf(first), 'top-right'),
      'a detached group joins nothing, so every button keeps its own corner',
    ).not.toBe('0');
    expect(
      cornerOf(styleOf(first), 'top-right'),
      'a detached group joins nothing, so every button keeps its own corner',
    ).not.toBe('0px');
  });

  for (const orientation of ['horizontal', 'vertical'] as const) {
    it(`keeps the 1px shared border overlap of an attached ${orientation} group`, async () => {
      const fixture = await createHost();
      fixture.componentInstance.orientation.set(orientation);
      fixture.detectChanges();
      await fixture.whenStable();

      const property = orientation === 'horizontal' ? 'margin-left' : 'margin-top';
      const buttons = buttonHostsOf(fixture);
      expect(buttons.length, 'the group must render three buttons').toBe(3);
      for (const host of buttons.slice(1)) {
        expect(
          compact(styleOf(host).get(property) ?? ''),
          `contracts section 5.1 keeps the -1px overlap so the shared border reads as one line in an attached ${orientation} group`,
        ).toBe('-1px');
      }
    });
  }
});

describe('DasarButtonGroup design rules and the design marker', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  it('matches the design gap rule only while the design marker is on the document element', async () => {
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    const container = containerOf(fixture);

    const design = ruleFor(
      (rule) =>
        rule.media === null && compact(rule.style.getPropertyValue('gap')) === compact(DESIGN_GAP),
    );
    expect(
      design,
      'contracts section 5.1 requires a design guarded rule that sets the detached gap to var(--dasar-btn-group-gap, var(--dasar-ds-space-8))',
    ).toBeDefined();
    if (!design) return;

    expect(
      matchesElement(design.selector, container),
      'the selector of a design rule must carry :where([data-dasar-design="on"])',
    ).toBe(false);
    setDesignMarker(true);
    expect(
      matchesElement(design.selector, container),
      'the design rule must match the container once the design marker is on',
    ).toBe(true);
  });

  it('leaves no design rule on the button group with the design marker off', async () => {
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    const container = containerOf(fixture);

    setDesignMarker(false);
    const winning = styleOf(container);
    expect(
      compact(winning.get('gap') ?? ''),
      'every design rule reads the design marker, so the current gap must win with the marker off',
    ).toBe(compact(BASE_GAP));
    expect(
      compact(winning.get('--dasar-btn-group-radius-local') ?? ''),
      'the current radius variable must win with the marker off',
    ).toBe(compact('var(--dasar-radius-md)'));
  });
});
