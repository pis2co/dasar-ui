import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButtonComponent } from '../dasar-button/dasar-button';
import { DasarButtonGroupComponent, DasarButtonGroupOrientationType } from './dasar-button-group';

/**
 * Contracts section 0a, the attached group target rules, which the button group
 * owns in its style sheet:
 *
 * - in an attached horizontal group the target width is 100%
 * - in an attached vertical group the target height is 100%
 * - the reduced axis keeps the button from taking a point inside its neighbour
 * - both hold only with the design on, so a detached group and the design off
 *   keep the button target of max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))
 *
 * The target pseudo element is a style sheet rule, so this file reads the style
 * text Angular adds to the test document. A rule never has to render a box for
 * this check, and nothing here depends on sizes the test environment cannot
 * compute.
 */

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const DESIGN_ATTRIBUTE = 'data-dasar-design';
const TARGET = 'max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))';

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

/** The design guard is kept, so a design rule matches only while the marker is on. */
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

const isDesignScoped = (selector: string): boolean => selector.includes(DESIGN_ATTRIBUTE);

/**
 * The declarations of every `::after` rule that matches the element, applied by
 * weight then document order. Weight decides between the button target rule and
 * the group rule that reduces one axis, because the two rules sit in different
 * style sheets.
 */
const targetStyleOf = (element: Element): Map<string, string> => {
  const merged = new Map<string, string>();
  const applying = collectRules()
    .filter(
      (rule) =>
        rule.media === null &&
        /::after/.test(rule.selector) &&
        matchesElement(rule.selector, element),
    )
    .sort((a, b) => weightOf(a.selector) - weightOf(b.selector) || a.index - b.index);
  for (const rule of applying) {
    for (let position = 0; position < rule.style.length; position += 1) {
      const name = rule.style.item(position);
      merged.set(name, rule.style.getPropertyValue(name));
    }
  }
  return merged;
};

const setDesignMarker = (on: boolean): void => {
  if (on) {
    document.documentElement.setAttribute(DESIGN_ATTRIBUTE, 'on');
  } else {
    document.documentElement.removeAttribute(DESIGN_ATTRIBUTE);
  }
};

@Component({
  selector: 'spec-group-target-host',
  standalone: true,
  imports: [DasarButtonGroupComponent, DasarButtonComponent],
  template: `
    <dasar-button-group [attached]="attached()" [orientation]="orientation()">
      <dasar-button>A</dasar-button>
      <dasar-button>B</dasar-button>
      <dasar-button>C</dasar-button>
    </dasar-button-group>
  `,
})
class GroupTargetHost {
  attached = signal(true);
  orientation = signal<DasarButtonGroupOrientationType>('horizontal');
}

const createHost = async (): Promise<ComponentFixture<GroupTargetHost>> => {
  await TestBed.configureTestingModule({ imports: [GroupTargetHost] }).compileComponents();
  const fixture = TestBed.createComponent(GroupTargetHost);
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

const nativeOf = (fixture: ComponentFixture<unknown>, position: number): HTMLButtonElement => {
  const natives = Array.from(
    containerOf(fixture).querySelectorAll('.dasar-button-native'),
  ) as HTMLButtonElement[];
  expect(natives.length, 'the group must render three native buttons').toBe(3);
  return natives[position];
};

/** The rule that reduces one axis of the target inside the group. */
const axisRule = (
  orientation: DasarButtonGroupOrientationType,
  property: 'width' | 'height',
): FoundRule | undefined =>
  collectRules().find(
    (rule) =>
      rule.media === null &&
      isDesignScoped(rule.selector) &&
      /::after/.test(rule.selector) &&
      /attached/.test(rule.selector) &&
      rule.selector.includes(orientation) &&
      compact(rule.style.getPropertyValue(property)) === '100%',
  );

describe('DasarButtonGroup target inside an attached group', () => {
  afterEach(() => {
    setDesignMarker(false);
  });

  it('sets the target width to 100% in an attached horizontal group, only with the design on', async () => {
    const fixture = await createHost();
    const middle = nativeOf(fixture, 1);

    setDesignMarker(false);
    expect(
      compact(targetStyleOf(middle).get('width') ?? ''),
      'the target is a design rule, so nothing may reduce the width with the design off',
    ).not.toBe('100%');

    setDesignMarker(true);
    expect(
      compact(targetStyleOf(middle).get('width') ?? ''),
      'contracts section 0a sets the target width to 100% in an attached horizontal group, so a button never takes a point inside its neighbour',
    ).toBe('100%');
    expect(
      compact(targetStyleOf(middle).get('height') ?? ''),
      'only the shared axis closes, so the target height stays max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))',
    ).toBe(compact(TARGET));
  });

  it('sets the target height to 100% in an attached vertical group, only with the design on', async () => {
    const fixture = await createHost();
    fixture.componentInstance.orientation.set('vertical');
    fixture.detectChanges();
    await fixture.whenStable();
    const middle = nativeOf(fixture, 1);

    setDesignMarker(false);
    expect(
      compact(targetStyleOf(middle).get('height') ?? ''),
      'the target is a design rule, so nothing may reduce the height with the design off',
    ).not.toBe('100%');

    setDesignMarker(true);
    expect(
      compact(targetStyleOf(middle).get('height') ?? ''),
      'contracts section 0a sets the target height to 100% in an attached vertical group, so a button never takes a point inside its neighbour',
    ).toBe('100%');
    expect(
      compact(targetStyleOf(middle).get('width') ?? ''),
      'only the shared axis closes, so the target width stays max(100%, var(--dasar-btn-target-min, var(--dasar-ds-target-min)))',
    ).toBe(compact(TARGET));
  });

  for (const orientation of ['horizontal', 'vertical'] as const) {
    const property = orientation === 'horizontal' ? 'width' : 'height';
    const other = orientation === 'horizontal' ? 'height' : 'width';

    it(`scopes the attached ${orientation} ${property} rule to the design marker and outranks the button target rule`, async () => {
      const fixture = await createHost();
      fixture.componentInstance.orientation.set(orientation);
      fixture.detectChanges();
      await fixture.whenStable();
      const middle = nativeOf(fixture, 1);

      const rule = axisRule(orientation, property);
      expect(
        rule,
        `contracts section 0a requires a design guarded rule that sets the target ${property} to 100% in an attached ${orientation} group`,
      ).toBeDefined();
      if (!rule) return;

      expect(
        rule.selector.includes(DESIGN_ATTRIBUTE),
        'every design selector wraps its design rules in :where([data-dasar-design="on"]), so the rule matches only with the design on',
      ).toBe(true);

      setDesignMarker(true);
      expect(
        matchesElement(rule.selector, middle),
        `the attached ${orientation} rule must match the native button of a middle button`,
      ).toBe(true);
      expect(
        matchesElement(rule.selector, nativeOf(fixture, 0)),
        `the attached ${orientation} rule must reach the first and the last button too, not only the middle one`,
      ).toBe(true);

      const buttonTarget = collectRules().find(
        (candidate) =>
          candidate.media === null &&
          isDesignScoped(candidate.selector) &&
          /::after/.test(candidate.selector) &&
          !/attached/.test(candidate.selector) &&
          matchesElement(candidate.selector, middle) &&
          compact(candidate.style.getPropertyValue(property)) === compact(TARGET),
      );
      const requiredWeight = buttonTarget ? weightOf(buttonTarget.selector) : 1;
      expect(
        weightOf(rule.selector),
        `the attached ${orientation} ${property} rule must outrank the button target rule it replaces, which is ${buttonTarget ? `"${buttonTarget.selector}"` : 'the one class button target rule'}`,
      ).toBeGreaterThan(requiredWeight);
      expect(
        compact(rule.style.getPropertyValue(other)),
        'the rule must reduce the shared axis only',
      ).toBe('');
    });
  }

  it('keeps both axes of the target in a detached group', async () => {
    const fixture = await createHost();
    fixture.componentInstance.attached.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    const middle = nativeOf(fixture, 1);

    setDesignMarker(true);
    const style = targetStyleOf(middle);
    for (const axis of ['width', 'height']) {
      const value = compact(style.get(axis) ?? '');
      expect(
        value,
        `a detached group shares no edge, so the group must not reduce the target ${axis}`,
      ).not.toBe('100%');
      if (value) {
        expect(value, `a detached group leaves the button target as ${TARGET}`).toBe(
          compact(TARGET),
        );
      }
    }
  });

  it('matches no attached group target rule while the design marker is off', async () => {
    const fixture = await createHost();
    const middle = nativeOf(fixture, 1);

    for (const orientation of ['horizontal', 'vertical'] as const) {
      const property = orientation === 'horizontal' ? 'width' : 'height';
      const rule = axisRule(orientation, property);
      if (!rule) continue;
      expect(
        matchesElement(rule.selector, middle),
        `the attached ${orientation} ${property} rule must not match with the design marker off`,
      ).toBe(false);
    }
  });

  it('leaves the native button target empty with the design off', async () => {
    const fixture = await createHost();
    const middle = nativeOf(fixture, 1);

    expect(
      targetStyleOf(middle).get('content'),
      'the target pseudo element belongs to the design only, so no ::after rule may apply with the design off',
    ).toBeUndefined();
  });
});
