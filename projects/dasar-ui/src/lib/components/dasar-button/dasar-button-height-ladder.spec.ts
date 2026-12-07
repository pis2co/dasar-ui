import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton } from './dasar-button';
import { DasarThemeService } from '../../services/theme.service';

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
): Promise<ComponentFixture<DasarButton>> => {
  const fixture = TestBed.createComponent(DasarButton);
  for (const [name, value] of Object.entries(inputs)) {
    try {
      fixture.componentRef.setInput(name, value);
    } catch (error) {
      throw new Error(`DasarButton declares no "${name}" input: ${String(error)}`);
    }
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

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

// CSSOM leaves var() padding shorthands unexpanded, so split only outside parentheses
const blockPadding = (value: string): string => {
  let depth = 0;
  const text = value.trim();
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    if (text[index] === ')') depth -= 1;
    if (/\s/.test(text[index]) && depth === 0) return text.slice(0, index);
  }
  return text;
};

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

describe('DasarButton height ladder contracts C2 and C4', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    turnDesignOff();
  });

  for (const size of SIZES) {
    it(`C2 gives the ${size} label button a design scoped ladder minimum height`, async () => {
      turnDesignOn();
      const native = nativeOf(await createButton({ size }));
      const winner = winnerOf(native, 'min-height');
      expect(compact(winner?.value ?? '')).toBe(
        `var(--dasar-btn-height-${size},var(--dasar-ds-control-height-${size}))`,
      );
      expect(isDesignScoped(winner?.selector ?? '')).toBe(true);
    });

    it(`C2 keeps auto height for the ${size} label button`, async () => {
      turnDesignOn();
      const native = nativeOf(await createButton({ size }));
      expect(compact(winnerOf(native, 'height')?.value ?? '')).toBe('auto');
    });
  }

  for (const size of ['sm', 'md', 'lg', 'xl'] as const) {
    it(`C8 preserves the ${size} label button vertical padding default`, async () => {
      turnDesignOn();
      const native = nativeOf(await createButton({ size }));
      const winner = winnerOf(native, 'padding');
      expect(compact(blockPadding(winner?.value ?? ''))).toBe(
        size === 'sm'
          ? 'var(--dasar-btn-padding-vertical-sm,0.125rem)'
          : `var(--dasar-btn-padding-vertical-${size},var(--dasar-ds-space-4))`,
      );
      expect(isDesignScoped(winner?.selector ?? '')).toBe(true);
    });
  }

  it('C2 keeps zero vertical padding for xs', async () => {
    turnDesignOn();
    const native = nativeOf(await createButton({ size: 'xs' }));
    expect(compact(blockPadding(winnerOf(native, 'padding')?.value ?? ''))).toBe('0');
  });

  for (const size of SIZES) {
    it(`C2 keeps the icon only ${size} button height rules`, async () => {
      turnDesignOn();
      const native = nativeOf(await createButton({ size, 'icon-only': true }));
      const height = winnerOf(native, 'height');
      expect(compact(winnerOf(native, 'min-height')?.value ?? '')).toMatch(/^0(px)?$/);
      expect(compact(height?.value ?? '')).toBe(
        `var(--dasar-btn-icon-size-${size},var(--dasar-ds-control-height-${size}))`,
      );
      expect(isDesignScoped(height?.selector ?? '')).toBe(true);
    });
  }

  it('C4 leaves the design off button rules alone', async () => {
    turnDesignOff();
    const native = nativeOf(await createButton({ size: 'md' }));
    expect(compact(winnerOf(native, 'height')?.value ?? '')).toBe(
      'var(--dasar-btn-height-md,var(--dasar-space-10))',
    );
    expect(
      collectRules().some(
        (rule) => isDesignScoped(rule.selector) && matchesAny(rule.selector, native),
      ),
    ).toBe(false);
  });
});
