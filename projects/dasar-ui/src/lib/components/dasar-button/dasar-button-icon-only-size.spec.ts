import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton } from './dasar-button';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Contracts sections 4.1 and 9.1, and the user browser check of 2026-12-01.
 *
 * Section 9.1 makes the drawn height a minimum only so a wrapped label can grow
 * the button. An icon only button has no label, so with a minimum height on it a
 * component that fixes a smaller box on the icon only button, as the card close
 * button and a pagination item do, is overridden and the button is drawn taller
 * than it is wide. These tests read the emitted style text and resolve the
 * cascade, so they fail on any rule that leaves a minimum height above the size
 * the component sets, in either mode
 */

interface FoundRule {
  selector: string;
  style: CSSStyleDeclaration;
  index: number;
  media: string | null;
}

const PROBE_CLASS = 'probe-card-close';
// The weight and the shape of the card rule at dasar-card.scss, so a fix that
// only works for a rule of the same weight as the design rules is caught here
const PROBE_SELECTOR = `.dasar-card-header .${PROBE_CLASS} .dasar-button-native.icon-only`;
const PROBE_CSS = `${PROBE_SELECTOR} { width: 28px; height: 28px; }`;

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

const plainSelector = (selector: string): string =>
  selector
    .replace(/:where\(([^()]*)\)/g, '$1')
    .replace(/::(?:after|before|placeholder|selection|first-line)\b/g, '');

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

const specificity = (selector: string): number => {
  const withoutWhere = selector.replace(/:where\([^)]*\)/g, '');
  return (withoutWhere.match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

interface Winner {
  selector: string;
  value: string;
  weight: number;
  index: number;
}

/** The declaration that wins a property for an element, by importance, weight, order */
const winnerOf = (element: Element, property: string): Winner | null => {
  const found: Winner[] = [];
  for (const rule of collectRules()) {
    if (rule.media !== null) continue;
    const value = rule.style.getPropertyValue(property);
    if (!value) continue;
    if (!matchesAny(rule.selector, element)) continue;
    found.push({
      selector: rule.selector,
      value,
      weight: specificity(rule.selector),
      index: rule.index,
    });
  }
  if (found.length === 0) return null;
  return found.sort((left, right) => right.weight - left.weight || right.index - left.index)[0];
};

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [DasarButton] }).compileComponents();
};

const createButton = async (
  inputs: Record<string, unknown> = {},
  className?: string,
): Promise<ComponentFixture<DasarButton>> => {
  const fixture = TestBed.createComponent(DasarButton);
  for (const [name, value] of Object.entries(inputs)) {
    try {
      fixture.componentRef.setInput(name, value);
    } catch (error) {
      throw new Error(`DasarButton declares no "${name}" input: ${String(error)}`);
    }
  }
  if (className) {
    const host = fixture.nativeElement as HTMLElement;
    host.classList.add(className);
    const shell = document.createElement('div');
    shell.className = 'dasar-card-header';
    host.parentElement?.insertBefore(shell, host);
    shell.appendChild(host);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const hostOf = (fixture: ComponentFixture<unknown>): HTMLElement =>
  fixture.nativeElement as HTMLElement;

const nativeOf = (fixture: ComponentFixture<unknown>): HTMLButtonElement => {
  const button = hostOf(fixture).querySelector('button.dasar-button-native');
  expect(button, 'the button component must render one native button').not.toBeNull();
  return button as HTMLButtonElement;
};

const turnDesignOn = (): DasarThemeService => {
  const service = TestBed.inject(DasarThemeService) as unknown as {
    setNewDesign?: (value: boolean) => void;
  };
  if (typeof service?.setNewDesign !== 'function') {
    throw new Error('DasarThemeService.setNewDesign is missing, so the design cannot be turned on');
  }
  service.setNewDesign(true);
  return service as unknown as DasarThemeService;
};

const turnDesignOff = (): void => {
  document.documentElement.removeAttribute('data-dasar-design');
  const service = TestBed.inject(DasarThemeService) as unknown as {
    setNewDesign?: (value: boolean) => void;
  };
  if (typeof service?.setNewDesign === 'function') service.setNewDesign(false);
};

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

const HEIGHT_CHAINS: Record<(typeof SIZES)[number], string> = {
  xs: 'var(--dasar-btn-icon-size-xs, var(--dasar-ds-space-24))',
  sm: 'var(--dasar-btn-icon-size-sm, var(--dasar-ds-space-32))',
  md: 'var(--dasar-btn-icon-size-md, calc(var(--dasar-ds-space-32) + var(--dasar-ds-space-8)))',
  lg: 'var(--dasar-btn-icon-size-lg, var(--dasar-ds-space-48))',
  xl: 'var(--dasar-btn-icon-size-xl, calc(var(--dasar-ds-space-48) + var(--dasar-ds-space-8)))',
};

describe('DasarButton icon only size against the design rule', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
    document.querySelectorAll('style[data-icon-only-probe]').forEach((node) => node.remove());
  });

  for (const size of SIZES) {
    it(`gives the icon only ${size} button a design height of the design icon size, not only a minimum`, async () => {
      turnDesignOn();
      const fixture = await createButton({ size, 'icon-only': true });
      const native = nativeOf(fixture);
      const height = winnerOf(native, 'height');
      expect(
        height,
        `an icon only ${size} button has no label that can wrap, so contracts section 9.1 needs no minimum height for it and the drawn size must come from height. The winning height is ${height?.value ?? 'missing'}`,
      ).not.toBeNull();
      expect(
        compact(height?.value ?? ''),
        `contracts section 4.1 makes an icon only ${size} button square, so its design height uses the same var(--dasar-btn-icon-size-${size} chain as its width`,
      ).toBe(compact(HEIGHT_CHAINS[size]));
      expect(
        height?.selector ?? '',
        'the design height must come from a design scoped rule, or the design off box changes',
      ).toMatch(/data-dasar-design/);
    });
  }

  for (const size of SIZES) {
    it(`leaves no minimum height on an icon only ${size} button, so the drawn height is the size it is given`, async () => {
      turnDesignOn();
      const fixture = await createButton({ size, 'icon-only': true });
      const native = nativeOf(fixture);
      const minHeight = winnerOf(native, 'min-height');
      expect(
        compact(minHeight?.value ?? '0'),
        `a minimum height above the box a component sets is what drew the card close button taller than it is wide next to a badge, which the user saw in the browser. The winner is ${minHeight?.selector ?? 'none'} at weight ${minHeight?.weight ?? 0}`,
      ).toMatch(/^0(px)?$/);
    });
  }

  for (const size of SIZES) {
    it(`keeps the size a component sets on an icon only ${size} button, with the design on`, async () => {
      const style = document.createElement('style');
      style.setAttribute('data-icon-only-probe', '');
      style.textContent = PROBE_CSS;
      document.head.appendChild(style);
      turnDesignOn();
      const fixture = await createButton({ size, 'icon-only': true }, PROBE_CLASS);
      const native = nativeOf(fixture);
      const height = winnerOf(native, 'height');
      const minHeight = winnerOf(native, 'min-height');
      expect(
        compact(height?.value ?? ''),
        `the component rule at weight ${specificity(PROBE_SELECTOR)} sets 28px, and the design size rule must not outrank it`,
      ).toBe('28px');
      expect(
        compact(minHeight?.value ?? '0'),
        `the design minimum height must not sit above the 28px the component sets, so the box stays square. The winner is ${minHeight?.selector ?? 'none'}`,
      ).toMatch(/^0(px)?$/);
    });
  }

  it('keeps the design minimum height on a labelled button, which is what lets a wrapped label grow it', async () => {
    turnDesignOn();
    const fixture = await createButton({ size: 'md' });
    const minHeight = winnerOf(nativeOf(fixture), 'min-height');
    expect(
      compact(minHeight?.value ?? ''),
      'contracts section 9.1 still applies to a labelled button',
    ).toBe(
      compact(
        'var(--dasar-btn-height-md, calc(var(--dasar-ds-space-32) + var(--dasar-ds-space-8)))',
      ),
    );
  });

  it('leaves the fluid box alone, because A8 owns the fluid height in both modes', async () => {
    turnDesignOn();
    const fixture = await createButton({ size: 'md', 'icon-only': true, fluid: true });
    const native = nativeOf(fixture);
    const height = winnerOf(native, 'height');
    expect(
      compact(height?.value ?? ''),
      'the fluid rule still wins the height, so the fluid box does not change with the design on',
    ).toBe('auto');
    expect(
      compact(height?.selector ?? ''),
      'the fluid height must still come from the fluid rule',
    ).toContain('fluid');
  });
});
