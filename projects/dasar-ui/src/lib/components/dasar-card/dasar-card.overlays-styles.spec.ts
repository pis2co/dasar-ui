import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarThemeService } from '../../services/theme.service';
import { DasarCardComponent, DasarCardRadius } from './dasar-card';

/**
 * Cards 2, 3, 4 and 5 of the card test list in CONTRACTS.md
 *
 * jsdom draws no boxes and resolves no custom properties on its own, so these
 * tests read the style text Angular adds while a card renders and resolve the
 * declared values themselves. The resolution follows the cascade: importance,
 * then class and attribute weight, then source order. Lengths are resolved
 * against the element text size, which is what makes the card close 28px at the
 * default text size. Rem lengths use the 16px root the contract assumes
 */

interface Rule {
  selector: string;
  decls: Map<string, Declaration>;
  weight: number;
  index: number;
}

interface Declaration {
  value: string;
  important: boolean;
}

interface Winner extends Declaration {
  selector: string;
  weight: number;
  index: number;
}

const ROOT_PX = 16;

const normalise = (text: string): string =>
  text.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();

const styleText = (): string => {
  const text = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('\n');
  expect(text, 'the component styles must be in the document while a card renders').toContain(
    '.dasar-card-container',
  );
  return text;
};

/** Drops at rule blocks, so a nested style rule is read without its condition */
const withoutAtBlocks = (text: string): string => {
  let kept = '';
  let index = 0;
  while (index < text.length) {
    if (text[index] !== '@') {
      kept += text[index];
      index += 1;
      continue;
    }
    let cursor = index;
    while (cursor < text.length && text[cursor] !== '{' && text[cursor] !== ';') cursor += 1;
    if (text[cursor] === ';') {
      index = cursor + 1;
      continue;
    }
    let depth = 0;
    while (cursor < text.length) {
      if (text[cursor] === '{') depth += 1;
      else if (text[cursor] === '}') {
        depth -= 1;
        if (depth === 0) {
          cursor += 1;
          break;
        }
      }
      cursor += 1;
    }
    index = cursor;
  }
  return kept;
};

const parseDeclarations = (body: string): Map<string, Declaration> => {
  const found = new Map<string, Declaration>();
  for (const part of body.split(';')) {
    const at = part.indexOf(':');
    if (at < 0) continue;
    const property = part.slice(0, at).trim();
    let value = part.slice(at + 1).trim();
    const important = /!\s*important/.test(value);
    value = normalise(value.replace(/!\s*important/g, ''));
    if (property) found.set(property, { value, important });
  }
  return found;
};

const weightOf = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+|:(?!:)[\w-]+/g) ?? []).length;
};

let cached: Rule[] | null = null;

const rules = (): Rule[] => {
  if (cached) return cached;
  const text = withoutAtBlocks(styleText());
  cached = Array.from(text.matchAll(/([^{}]+)\{([^{}]*)\}/g)).map((match, index) => {
    const selector = normalise(match[1]);
    return {
      selector,
      decls: parseDeclarations(normalise(match[2])),
      weight: weightOf(selector),
      index,
    };
  });
  return cached;
};

const plainSelector = (selector: string): string => selector.replace(/:where\(([^()]*)\)/g, '$1');

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const unquoted = (selector: string): string => selector.replace(/["']/g, '');

/** The declaration that wins a property on an element, by importance, weight, order */
const winnerOf = (element: Element, property: string): Winner | null => {
  const found: Winner[] = [];
  for (const rule of rules()) {
    const declaration = rule.decls.get(property);
    if (!declaration) continue;
    if (!matchesAny(rule.selector, element)) continue;
    found.push({
      ...declaration,
      selector: rule.selector,
      weight: rule.weight,
      index: rule.index,
    });
  }
  if (found.length === 0) return null;
  return found.sort(
    (left, right) =>
      Number(right.important) - Number(left.important) ||
      right.weight - left.weight ||
      right.index - left.index,
  )[0];
};

const WINNING = (element: Element, property: string, why: string): Winner => {
  const found = winnerOf(element, property);
  expect(found, `${why}, so the styles must declare ${property} on that element`).not.toBeNull();
  return found as Winner;
};

/** A custom property value reachable from an element, with the element that declares it */
const declaredOn = (element: Element, name: string): { value: string; owner: Element } | null => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const inline = (node as HTMLElement).style?.getPropertyValue?.(name);
    if (inline) return { value: inline, owner: node };
    const found = winnerOf(node, name);
    if (found) return { value: found.value, owner: node };
  }
  return null;
};

const splitArguments = (body: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;
  for (let index = 0; index < body.length; index += 1) {
    if (body[index] === '(') depth += 1;
    else if (body[index] === ')') depth -= 1;
    else if (body[index] === ',' && depth === 0) {
      parts.push(body.slice(from, index));
      from = index + 1;
    }
  }
  parts.push(body.slice(from));
  return parts;
};

const simplePx = (value: string, emPx: number): number | null => {
  const text = value.trim();
  if (/^-?\d*\.?\d+$/.test(text)) return Number(text);
  const px = /^(-?\d*\.?\d+)px$/.exec(text);
  if (px) return Number(px[1]);
  const rem = /^(-?\d*\.?\d+)rem$/.exec(text);
  if (rem) return Number(rem[1]) * ROOT_PX;
  const em = /^(-?\d*\.?\d+)em$/.exec(text);
  if (em) return Number(em[1]) * emPx;
  return null;
};

const resolveFontSize = (element: Element | null, depth = 0): number => {
  if (!element || depth > 8) return ROOT_PX;
  const parent = resolveFontSize(element.parentElement, depth + 1);
  const found = winnerOf(element, 'font-size');
  if (!found) return parent;
  const px = simplePx(found.value, parent) ?? resolveVar(found.value, element, parent, depth + 1);
  return px === null ? parent : px;
};

/**
 * A custom property is a token stream, so an em length inside one is measured
 * against the element where the real property is used, not where it is declared
 */
const resolveVar = (value: string, element: Element, emPx: number, depth = 0): number | null => {
  if (depth > 10) return null;
  const text = value.trim();
  if (!text.startsWith('var(')) return null;
  const [name, fallback] = splitArguments(text.slice(4, -1));
  const declared = declaredOn(element, name.trim());
  if (declared) {
    const px =
      simplePx(declared.value, emPx) ?? resolveExpression(declared.value, element, emPx, depth + 1);
    if (px !== null) return px;
  }
  if (fallback === undefined) return null;
  return resolveExpression(fallback, element, emPx, depth + 1);
};

const sumOf = (body: string, element: Element, emPx: number, depth: number): number | null => {
  const terms: string[] = [];
  let bracket = 0;
  let from = 0;
  for (let index = 0; index < body.length; index += 1) {
    const character = body[index];
    if (character === '(') bracket += 1;
    else if (character === ')') bracket -= 1;
    else if (bracket === 0 && (character === '+' || character === '-')) {
      terms.push(body.slice(from, index));
      from = index;
    }
  }
  terms.push(body.slice(from));
  let total = 0;
  for (const term of terms) {
    const trimmed = term.trim();
    if (!trimmed) continue;
    const negative = trimmed.startsWith('-');
    const px = resolveExpression(negative ? trimmed.slice(1) : trimmed, element, emPx, depth + 1);
    if (px === null) return null;
    total += negative ? -px : px;
  }
  return total;
};

const resolveExpression = (
  value: string,
  element: Element,
  emPx: number,
  depth = 0,
): number | null => {
  if (depth > 12) return null;
  const text = value.trim();
  if (!text) return null;
  const simple = simplePx(text, emPx);
  if (simple !== null) return simple;
  if (text.startsWith('var(')) return resolveVar(text, element, emPx, depth + 1);
  for (const fn of ['max', 'min']) {
    if (!text.startsWith(`${fn}(`)) continue;
    const values = splitArguments(text.slice(fn.length + 1, -1))
      .map((part) => resolveExpression(part, element, emPx, depth + 1))
      .filter((part): part is number => part !== null);
    if (values.length === 0) return null;
    return fn === 'max' ? Math.max(...values) : Math.min(...values);
  }
  if (text.startsWith('calc(')) return sumOf(text.slice(5, -1), element, emPx, depth);
  if (/[+]/.test(text) || /\s-\s/.test(text)) return sumOf(text, element, emPx, depth);
  return null;
};

/** The pixel value a declaration resolves to on an element */
const pxOn = (element: Element, value: string): number | null =>
  resolveExpression(value, element, resolveFontSize(element));

const propertyPx = (element: Element, property: string): number | null => {
  const found = winnerOf(element, property);
  if (!found) return null;
  return pxOn(element, found.value);
};

const designOn = (): void => {
  TestBed.inject(DasarThemeService).setNewDesign(true);
  document.documentElement.setAttribute('data-dasar-design', 'on');
};

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `
    <dasar-card
      [radius]="radius()"
      [size]="size()"
      [spacing]="spacing()"
      [closable]="closable()"
      [hide-overflow]="hideOverflow()"
      [full-width]="fullWidth()"
      [header-fluid]="headerFluid()"
    >
      <button action-slot>Save</button>
    </dasar-card>
  `,
})
class CardStyleHost {
  radius = signal<DasarCardRadius>('lg');
  size = signal<'sm' | 'md' | 'lg'>('md');
  spacing = signal<'normal' | 'compact'>('normal');
  closable = signal(true);
  hideOverflow = signal(false);
  fullWidth = signal(false);
  headerFluid = signal(false);
}

const render = async (): Promise<ComponentFixture<CardStyleHost>> => {
  await TestBed.configureTestingModule({ imports: [CardStyleHost] }).compileComponents();
  const fixture = TestBed.createComponent(CardStyleHost);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const containerOf = (fixture: ComponentFixture<CardStyleHost>): HTMLElement => {
  const container = fixture.nativeElement.querySelector('.dasar-card-container') as HTMLElement;
  expect(container, 'a rendered card must expose its container').not.toBeNull();
  return container;
};

const nativeCloseOf = (fixture: ComponentFixture<CardStyleHost>): HTMLElement => {
  const native = containerOf(fixture).querySelector(
    '.dasar-card-close .dasar-button-native',
  ) as HTMLElement;
  expect(
    native,
    'the contract sizes and corners the drawn button inside the card close, so it must render',
  ).not.toBeNull();
  return native;
};

const closeWrapperOf = (fixture: ComponentFixture<CardStyleHost>): HTMLElement => {
  const wrapper = containerOf(fixture).querySelector('.dasar-card-close') as HTMLElement;
  expect(
    wrapper,
    'the card close wrapper carries the close margins, so it must render',
  ).not.toBeNull();
  return wrapper;
};

const RADIUS_CASES: {
  name: DasarCardRadius;
  token: string;
  containerPx: number;
  closePx: number;
}[] = [
  { name: 'none', token: '0', containerPx: 0, closePx: 0 },
  { name: 'xs', token: '4', containerPx: 4, closePx: 0 },
  { name: 'sm', token: '4', containerPx: 4, closePx: 0 },
  { name: 'md', token: '8', containerPx: 8, closePx: 3 },
  { name: 'lg', token: '12', containerPx: 12, closePx: 7 },
  { name: 'xl', token: '16', containerPx: 16, closePx: 11 },
  { name: 'full', token: 'full', containerPx: 9999, closePx: 9994 },
];

/** Sass drops the calc inside max, which the pixel resolver needs to add the terms */
const withCalc = (value: string): string =>
  value.replace(/\s+/g, ' ').replace(/^max\(\s*0px, (.*)\)$/, 'max(0px, calc($1))');

describe('DasarCard overlays styles', () => {
  beforeEach(() => {
    cached = null;
    document.documentElement.removeAttribute('data-dasar-design');
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
    try {
      TestBed.inject(DasarThemeService).setNewDesign(false);
    } catch {
      // the test module is already gone, so no design setting is left to restore
    }
    TestBed.resetTestingModule();
    cached = null;
  });

  for (const { name, token, containerPx, closePx } of RADIUS_CASES) {
    it(`K2 sets the ${name} container corner to the design corner and its close to the matching curve`, async () => {
      const fixture = await render();
      fixture.componentInstance.radius.set(name);
      fixture.detectChanges();
      await fixture.whenStable();
      designOn();
      cached = null;

      const container = containerOf(fixture);
      expect(
        container.classList.contains(`radius-${name}`),
        `the card must still carry the radius-${name} class it reads the corner from`,
      ).toBe(true);

      const currentRadius = WINNING(
        container,
        '--dasar-card-current-radius',
        `the ${name} container must publish its current corner`,
      );
      expect(
        isDesignScoped(currentRadius.selector),
        `with the design on the ${name} corner must come from a design scoped rule, not the shared radius chain`,
      ).toBe(true);
      expect(
        normalise(currentRadius.value),
        `the ${name} container corner must keep the component radius variable first and fall back to the design radius token`,
      ).toBe(`var(--dasar-card-radius-${name}, var(--dasar-ds-radius-${token}))`);

      const containerRadius = WINNING(
        container,
        'border-radius',
        'the container must set its corner',
      );
      expect(
        normalise(containerRadius.value),
        `the ${name} container must draw its corner from the current corner variable`,
      ).toBe('var(--dasar-card-current-radius)');
      expect(
        propertyPx(container, 'border-radius'),
        `the ${name} container corner must resolve to ${containerPx}px at a 16px root`,
      ).toBe(containerPx);

      const native = nativeCloseOf(fixture);
      const closeRadius = WINNING(native, 'border-radius', 'the drawn close must set its corner');
      expect(
        isDesignScoped(closeRadius.selector),
        `the ${name} close corner must use the design gap from a design scoped rule`,
      ).toBe(true);
      expect(
        normalise(closeRadius.value),
        `the ${name} close corner is the drawn radius minus the gap and the card border`,
      ).toContain(
        'var(--dasar-card-current-radius) - var(--dasar-ds-space-4) - var(--dasar-card-current-border, 0px)',
      );
      expect(
        pxOn(native, withCalc(closeRadius.value)),
        `the ${name} close corner must resolve to ${closePx}px at a 16px root`,
      ).toBe(closePx);

      const baseClose = rules().find(
        (rule) =>
          rule.decls.has('border-radius') &&
          rule.selector.includes('dasar-card') &&
          !isDesignScoped(rule.selector) &&
          rule.selector.includes('.dasar-card-close'),
      );
      expect(baseClose, 'the card must keep its design off close corner rule').toBeTruthy();
      expect(
        closeRadius.index,
        'the design close corner rule must come after the rule it replaces',
      ).toBeGreaterThan((baseClose as Rule).index);
      expect(
        closeRadius.weight,
        'the design close corner rule must weigh at least as much as the rule it replaces',
      ).toBeGreaterThanOrEqual((baseClose as Rule).weight);
    });
  }

  const CLOSE_SIZES: { size: 'sm' | 'md' | 'lg'; px: number }[] = [
    { size: 'sm', px: 28 },
    { size: 'md', px: 28 },
    { size: 'lg', px: 32 },
  ];

  for (const { size, px } of CLOSE_SIZES) {
    for (const spacing of ['normal', 'compact'] as const) {
      it(`K3 keeps the ${size} ${spacing} built in close at ${px}px with a 4px inset`, async () => {
        const fixture = await render();
        fixture.componentInstance.size.set(size);
        fixture.componentInstance.spacing.set(spacing);
        fixture.detectChanges();
        await fixture.whenStable();
        designOn();
        cached = null;

        const container = containerOf(fixture);
        expect(
          container.classList.contains(`size-${size}`) &&
            container.classList.contains(`spacing-${spacing}`),
          `the card must carry the size-${size} and spacing-${spacing} classes`,
        ).toBe(true);

        const native = nativeCloseOf(fixture);
        const wrapper = closeWrapperOf(fixture);
        const width = WINNING(native, 'width', 'the drawn close must set its width');
        expect(
          normalise(width.value),
          'the close width stays on the text scaled shared chain in both designs',
        ).toBe('var(--dasar-space-8)');
        expect(
          pxOn(native, width.value),
          `the ${size} close must stay ${px}px wide, from the text scaled chain and the native text size, not a fixed pixel or design token`,
        ).toBe(px);

        const height = WINNING(native, 'height', 'the drawn close must set its height');
        expect(
          normalise(height.value),
          'the close height stays on the text scaled shared chain in both designs',
        ).toBe('var(--dasar-space-8)');
        expect(pxOn(native, height.value), `the ${size} close must stay ${px}px tall`).toBe(px);

        expect(
          propertyPx(native, 'min-height'),
          'the drawn close must keep no minimum height, or it is drawn taller than wide',
        ).toBe(0);

        const header = container.querySelector('.dasar-card-header') as HTMLElement;
        expect(header, 'a closable card must render its header').not.toBeNull();

        const blockMargin = WINNING(
          wrapper,
          'margin-block',
          'the close must place itself with margins',
        );
        expect(
          isDesignScoped(blockMargin.selector),
          'with the design on the close block margin must come from a design scoped rule',
        ).toBe(true);
        expect(
          normalise(blockMargin.value),
          'the design close block margin replaces the header padding with the 4px design inset',
        ).toBe('calc(var(--dasar-ds-space-4) - var(--dasar-card-current-header-padding-y, 0px))');

        const inlineMargin = WINNING(
          wrapper,
          'margin-inline-end',
          'the close must place itself with margins',
        );
        expect(
          isDesignScoped(inlineMargin.selector),
          'with the design on the close end margin must come from a design scoped rule',
        ).toBe(true);
        expect(
          normalise(inlineMargin.value),
          'the design close end margin replaces the header padding with the 4px design inset',
        ).toBe('calc(var(--dasar-ds-space-4) - var(--dasar-card-current-header-padding-x, 0px))');

        const paddingY = declaredOn(header, '--dasar-card-current-header-padding-y');
        const paddingX = declaredOn(header, '--dasar-card-current-header-padding-x');
        expect(paddingY, 'the header must publish its effective block padding').not.toBeNull();
        expect(paddingX, 'the header must publish its effective inline padding').not.toBeNull();
        const paddingYPx = pxOn(header, (paddingY as { value: string }).value) ?? 0;
        const paddingXPx = pxOn(header, (paddingX as { value: string }).value) ?? 0;
        const insetY = paddingYPx + (pxOn(wrapper, blockMargin.value) ?? 0);
        const insetX = paddingXPx + (pxOn(wrapper, inlineMargin.value) ?? 0);
        expect(insetY, 'the design close sits 4px from the top edge of the card').toBe(4);
        expect(insetX, 'the design close sits 4px from the end edge of the card').toBe(4);
      });
    }
  }

  it('K3 keeps the 4px close inset in a fluid header', async () => {
    const fixture = await render();
    fixture.componentInstance.headerFluid.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    designOn();
    cached = null;

    const container = containerOf(fixture);
    const header = container.querySelector('.dasar-card-header') as HTMLElement;
    const native = nativeCloseOf(fixture);
    expect(header.classList.contains('fluid'), 'the header must carry its fluid flag').toBe(true);

    const paddingY = declaredOn(header, '--dasar-card-current-header-padding-y');
    expect(paddingY, 'the fluid header must publish a zero effective padding').not.toBeNull();
    expect(
      pxOn(header, (paddingY as { value: string }).value),
      'the fluid header keeps zero padding',
    ).toBe(0);

    const wrapper = closeWrapperOf(fixture);
    const blockMargin = WINNING(
      wrapper,
      'margin-block',
      'the close must place itself with margins',
    );
    expect(
      pxOn(wrapper, blockMargin.value),
      'a zero padding header leaves the close margin at the 4px design inset',
    ).toBe(4);
    expect(
      pxOn(native, WINNING(native, 'width', 'the drawn close must set its width').value),
      'a fluid header keeps the 28px default close',
    ).toBe(28);
  });

  it('K4 keeps the app radius variable on the container and the close on its curve', async () => {
    const fixture = await render();
    fixture.componentInstance.radius.set('lg');
    fixture.detectChanges();
    await fixture.whenStable();
    designOn();
    cached = null;

    const container = containerOf(fixture);
    container.style.setProperty('--dasar-card-radius-lg', '30px');

    expect(
      propertyPx(container, 'border-radius'),
      'an app radius variable still wins the container corner, so the app corner is 30px',
    ).toBe(30);

    const native = nativeCloseOf(fixture);
    const closeRadius = WINNING(native, 'border-radius', 'the drawn close must set its corner');
    expect(
      normalise(closeRadius.value),
      'the close corner reads the drawn container radius, so an app override moves both curves',
    ).toContain('var(--dasar-card-current-radius)');
    expect(
      pxOn(native, withCalc(closeRadius.value)),
      '30px outer, minus the 4px gap and the 1px border',
    ).toBe(25);
  });

  it('K5 clips a full width card with hidden overflow at the design corner', async () => {
    const fixture = await render();
    fixture.componentInstance.hideOverflow.set(true);
    fixture.componentInstance.fullWidth.set(true);
    fixture.componentInstance.radius.set('md');
    fixture.detectChanges();
    await fixture.whenStable();
    designOn();
    cached = null;

    const container = containerOf(fixture);
    expect(
      container.classList.contains('hide-overflow'),
      'the clipping element keeps its flag',
    ).toBe(true);
    expect(
      (fixture.nativeElement.querySelector('dasar-card') as HTMLElement).classList.contains(
        'full-width',
      ),
      'a full width card keeps the host flag so flush content reaches the corner',
    ).toBe(true);

    const overflow = WINNING(container, 'overflow', 'the clipping element must clip');
    expect(
      normalise(overflow.value),
      'the container is the clipping element, per the contract it gains no extra wrapper',
    ).toBe('hidden');
    expect(
      propertyPx(container, 'border-radius'),
      'the clipping element must carry the selected effective corner, 8px for md with the design on',
    ).toBe(8);
  });

  it('K5 clips the full radius corner at the design full corner', async () => {
    const fixture = await render();
    fixture.componentInstance.hideOverflow.set(true);
    fixture.componentInstance.fullWidth.set(true);
    fixture.componentInstance.radius.set('full');
    fixture.detectChanges();
    await fixture.whenStable();
    designOn();
    cached = null;

    const container = containerOf(fixture);
    expect(
      normalise(WINNING(container, 'overflow', 'the clipping element must clip').value),
      'a full radius card clips as well',
    ).toBe('hidden');
    expect(
      isDesignScoped(
        WINNING(
          container,
          '--dasar-card-current-radius',
          'the full container must publish its current corner',
        ).selector,
      ),
      'with the design on the full corner must come from a design scoped rule as well',
    ).toBe(true);
    expect(
      propertyPx(container, 'border-radius'),
      'a full radius container corner is the full design token',
    ).toBe(9999);
  });
});
