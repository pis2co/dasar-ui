import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarRippleDirective } from './dasar-ripple';

/**
 * The ripple motion rows of the approved actions contracts, sections 5.5 and 13.6, and the
 * style text the directive injects, read while a host renders. Each check reads that text, keeps
 * the rules that reach the generated effect, and then checks the scope, the order and the weight
 * of the design rule against the rule it replaces.
 *
 * What this environment cannot compute is left for the browser check: the drawn duration of an
 * animation and the easing curve a pointer press actually shows.
 */

interface Rule {
  selector: string;
  body: string;
  index: number;
}

const normalise = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** Flattens the injected text into selector and body pairs with their document order. */
function parseRules(css: string): Rule[] {
  const rules: Rule[] = [];
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(css)) !== null) {
    rules.push({
      selector: normalise(match[1]),
      body: normalise(match[2]),
      index: match.index,
    });
  }
  return rules;
}

const EFFECT_SELECTOR = '.dasar-ripple-effect';

const isDesignSelector = (selector: string): boolean =>
  /data-dasar-design\s*=\s*(['"])on\1/.test(selector);

const MARKER_PREFIX = /^:where\(\s*\[data-dasar-design\s*=\s*(['"])on\1\s*\]\s*\)/;

const withoutMarker = (selector: string): string => selector.replace(MARKER_PREFIX, '').trim();

/** Weights of classes, attributes and pseudo classes, with `:where(...)` contributing nothing. */
function specificity(selector: string): number {
  const withoutWhere = selector.replace(/:where\([^()]*\)/g, '');
  const attributesAndClasses =
    (withoutWhere.match(/\[[^\]]*\]/g) ?? []).length +
    (withoutWhere.match(/\.[\w-]+/g) ?? []).length;
  const types = (
    withoutWhere.replace(/\[[^\]]*\]|\.[\w-]+|:{1,2}[\w-]+/g, ' ').match(/[a-z][\w-]*/gi) ?? []
  ).length;
  return attributesAndClasses * 10 + types;
}

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div id="motion-host" dasarRipple>Motion host</div>`,
})
class RippleMotionHost {}

const fixtures: ComponentFixture<any>[] = [];
let designMarkerBefore: string | null = null;
let themeAttributeBefore: string | null = null;
let styleBefore: { element: HTMLStyleElement; text: string } | null = null;

const rememberDocumentState = (): void => {
  designMarkerBefore = document.documentElement.getAttribute('data-dasar-design');
  themeAttributeBefore = document.documentElement.getAttribute('data-theme');
  const existing = document.getElementById('dasar-ripple-styles') as HTMLStyleElement | null;
  styleBefore = existing ? { element: existing, text: existing.textContent ?? '' } : null;
};

const restoreDocumentState = (): void => {
  if (designMarkerBefore === null) document.documentElement.removeAttribute('data-dasar-design');
  else document.documentElement.setAttribute('data-dasar-design', designMarkerBefore);
  if (themeAttributeBefore === null) document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', themeAttributeBefore);
  designMarkerBefore = null;
  themeAttributeBefore = null;
  if (styleBefore) {
    styleBefore.element.textContent = styleBefore.text;
  } else {
    document.getElementById('dasar-ripple-styles')?.remove();
  }
  styleBefore = null;
};

async function createHost(): Promise<ComponentFixture<RippleMotionHost>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({ imports: [RippleMotionHost] }).compileComponents();
  const fixture = TestBed.createComponent(RippleMotionHost);
  fixtures.push(fixture);
  fixture.detectChanges();
  return fixture;
}

function injectedStyleText(): string {
  const element = document.getElementById('dasar-ripple-styles') as HTMLStyleElement | null;
  expect(
    element,
    'the directive must inject its style text while a host with the directive renders',
  ).not.toBeNull();
  return element!.textContent ?? '';
}

function reducedMotionIndex(css: string): number {
  const index = css.indexOf('prefers-reduced-motion');
  expect(
    index,
    'the injected styles must keep a prefers-reduced-motion block, contracts section 5.5',
  ).toBeGreaterThanOrEqual(0);
  return index;
}

function baseRule(rules: Rule[], css: string): Rule {
  const index = reducedMotionIndex(css);
  const rule = rules.find(
    (candidate) => candidate.selector === EFFECT_SELECTOR && candidate.index < index,
  );
  expect(
    rule,
    `the injected styles must keep the base ${EFFECT_SELECTOR} rule before the reduced motion block`,
  ).toBeTruthy();
  return rule as Rule;
}

function designRule(rules: Rule[]): Rule {
  const rule = rules.find(
    (candidate) =>
      isDesignSelector(candidate.selector) &&
      withoutMarker(candidate.selector).includes(EFFECT_SELECTOR),
  );
  expect(
    rule,
    `the injected styles must carry a design rule for ${EFFECT_SELECTOR}, contracts section 5.5`,
  ).toBeTruthy();
  return rule as Rule;
}

describe('DasarRipple design motion', () => {
  beforeEach(rememberDocumentState);

  afterEach(() => {
    for (const fixture of fixtures.splice(0)) {
      if (!fixture.componentRef.hostView.destroyed) fixture.destroy();
    }
    restoreDocumentState();
    TestBed.resetTestingModule();
  });

  it('injects a design rule that gives the effect the shared 250ms duration and easing', async () => {
    await createHost();
    const css = injectedStyleText();
    const rule = designRule(parseRules(css));

    expect(
      rule.body,
      'the design rule must use the shared 250ms duration, contracts sections 5.5 and 13.6',
    ).toContain('var(--dasar-ds-duration-250)');
    expect(
      rule.body,
      'the design rule must use the shared easing, contracts sections 5.5 and 13.6',
    ).toContain('var(--dasar-ds-easing)');
    expect(
      /animation(-duration)?\s*:/.test(rule.body),
      'the design rule must set the animation timing of the effect',
    ).toBe(true);
  });

  it('matches the effect only while the design marker is on the document element', async () => {
    const fixture = await createHost();
    const host = fixture.nativeElement.querySelector('#motion-host') as HTMLElement;
    host.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 4, clientY: 4 }),
    );

    const span = host.querySelector('.dasar-ripple-effect') as HTMLElement | null;
    expect(span, 'a pointerdown must generate one effect span').not.toBeNull();

    const selector = designRule(parseRules(injectedStyleText())).selector;
    expect(
      MARKER_PREFIX.test(selector),
      "the design rule must be scoped with :where([data-dasar-design='on']), contracts section 0a",
    ).toBe(true);

    document.documentElement.removeAttribute('data-dasar-design');
    expect(
      span!.matches(selector),
      'the design rule must not match an effect span while the design is off',
    ).toBe(false);

    document.documentElement.setAttribute('data-dasar-design', 'on');
    expect(
      span!.matches(selector),
      'the design rule must match an effect span while the design is on',
    ).toBe(true);
  });

  it('keeps the base weight and comes after the base rule, so order decides', async () => {
    await createHost();
    const css = injectedStyleText();
    const rules = parseRules(css);
    const base = baseRule(rules, css);
    const design = designRule(rules);

    expect(
      specificity(design.selector),
      'the design marker must sit in :where so it adds no weight, contracts section 0a',
    ).toBe(specificity(withoutMarker(design.selector)));
    expect(
      design.index,
      'the design rule must come after the base effect rule it replaces, contracts section 0a',
    ).toBeGreaterThan(base.index);
  });

  it('keeps the reduced motion rule after the design rule so 1ms still wins with the design on', async () => {
    await createHost();
    const css = injectedStyleText();
    const rules = parseRules(css);
    const design = designRule(rules);
    const reducedIndex = reducedMotionIndex(css);
    const reduced = rules.find(
      (candidate) =>
        candidate.index > reducedIndex &&
        candidate.selector === EFFECT_SELECTOR &&
        candidate.body.includes('animation-duration'),
    );

    expect(
      reduced,
      'the reduced motion rule must keep setting animation-duration, contracts section 5.5',
    ).toBeTruthy();
    expect(
      (reduced as Rule).index,
      'the reduced motion rule must come after the design rule, or its 1ms no longer wins',
    ).toBeGreaterThan(design.index);
  });

  it('keeps the current 500ms ease-out timing in the base rule with the design off', async () => {
    await createHost();
    const css = injectedStyleText();
    const base = baseRule(parseRules(css), css);

    expect(
      base.body,
      'the design off timing must stay as today, 500ms ease-out, contracts section 5.5',
    ).toContain('500ms ease-out');
    expect(
      base.body,
      'the design duration must not reach the base rule, contracts section 5.5',
    ).not.toContain('--dasar-ds-duration-250');
    expect(
      base.body,
      'the base rule must not use the design easing, contracts section 5.5',
    ).not.toContain('--dasar-ds-easing');
  });

  it('keeps the reduced motion rule at 1ms and the current colour variable', async () => {
    await createHost();
    const css = injectedStyleText();
    const rules = parseRules(css);
    const reducedIndex = reducedMotionIndex(css);
    const reduced = rules.find(
      (candidate) =>
        candidate.index > reducedIndex &&
        candidate.selector === EFFECT_SELECTOR &&
        candidate.body.includes('animation-duration'),
    );
    const base = baseRule(rules, css);

    expect(reduced?.body, 'reduced motion must still shorten the animation to 1ms').toContain(
      'animation-duration: 1ms',
    );
    expect(
      base.body,
      'the effect must keep reading the current colour variable, contracts section 5.5',
    ).toContain('var(--dasar-ripple-color, currentColor)');
  });
});
