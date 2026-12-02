import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarThemeService } from '../../services/theme.service';
import type { ScaleAttributeType } from '../../models/type.model';
import { DasarModalComponent, DasarModalSize, DasarModalSpacing } from './dasar-modal';

/**
 * Modal cases 9 to 12: the built-in close box and its margins, the design off
 * corner subtraction, the design on corner table and the existing wrapper
 * bindings. jsdom has no layout, so the emitted declarations are resolved by
 * weight and document order and the painted boxes are listed as browser checks
 */

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal
        label="Title"
        [size]="size()"
        [spacing]="spacing()"
        [radius]="radius()"
        [header-fluid]="fluid()"
      >
        <p class="overlays-body">Body</p>
      </dasar-modal>
    </ng-template>
  `,
})
class CloseHost {
  size = signal<DasarModalSize>('md');
  spacing = signal<DasarModalSpacing>('normal');
  radius = signal<ScaleAttributeType>('lg');
  fluid = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal label="Title" close-class="app-close-class" [close-style]="{ marginTop: '9px' }">
        <button class="custom-close" close-slot>X</button>
      </dasar-modal>
    </ng-template>
  `,
})
class CustomCloseHost {}

interface StylesheetRule {
  selector: string;
  style: CSSStyleDeclaration;
}

interface Declaration {
  selector: string;
  value: string;
  weight: number;
}

const collectRules = (): StylesheetRule[] => {
  const found: StylesheetRule[] = [];
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      const mediaRule = rule as CSSMediaRule;
      if (mediaRule.media && mediaRule.cssRules) {
        visit(mediaRule.cssRules);
        continue;
      }
      const styleRule = rule as CSSStyleRule;
      if (typeof styleRule.selectorText === 'string' && styleRule.style) {
        found.push({ selector: styleRule.selectorText, style: styleRule.style });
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

const stripWhere = (selector: string): string =>
  selector.replace(/:where\(([^()]*)\)/g, '$1').trim();

/** `:where` adds no weight, so design scoping is dropped here as well */
const weightOf = (selector: string): number =>
  (selector.replace(/:where\([^()]*\)/g, '').match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;

/** The declaration that wins: highest weight, then the latest in document order */
const winnerOf = (element: Element, property: string): Declaration | null => {
  const found: Declaration[] = [];
  for (const rule of collectRules()) {
    const value = rule.style.getPropertyValue(property);
    if (value === '') continue;
    for (const part of rule.selector.split(',')) {
      const selector = part.trim();
      let matches = false;
      try {
        matches = element.matches(stripWhere(selector));
      } catch {
        matches = false;
      }
      if (!matches) continue;
      found.push({ selector, value, weight: weightOf(selector) });
    }
  }
  if (found.length === 0) return null;
  const highest = Math.max(...found.map((entry) => entry.weight));
  const top = found.filter((entry) => entry.weight === highest);
  return top[top.length - 1];
};

const compact = (value: string): string => value.replace(/\s+/g, '').trim();

const valueOf = (element: Element, property: string, label: string): string => {
  const winner = winnerOf(element, property);
  expect(
    winner,
    `${label} must be declared by a rule that matches the rendered modal`,
  ).not.toBeNull();
  return compact(winner!.value);
};

const selectorOf = (element: Element, property: string, label: string): string => {
  const winner = winnerOf(element, property);
  expect(winner, `${label} must be declared before its scope can be checked`).not.toBeNull();
  return winner!.selector.replace(/\s+/g, ' ');
};

let fixture: ComponentFixture<unknown>;

const createHost = async (host: typeof CloseHost | typeof CustomCloseHost): Promise<void> => {
  fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  (fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement).click();
  await fixture.whenStable();
  fixture.detectChanges();
};

const closeHost = (): CloseHost => fixture.componentInstance as CloseHost;

const setCloseInputs = (
  values: Partial<{
    size: DasarModalSize;
    spacing: DasarModalSpacing;
    radius: ScaleAttributeType;
    fluid: boolean;
  }>,
): void => {
  const host = closeHost();
  if (values.size) host.size.set(values.size);
  if (values.spacing) host.spacing.set(values.spacing);
  if (values.radius) host.radius.set(values.radius);
  if (values.fluid !== undefined) host.fluid.set(values.fluid);
  fixture.detectChanges();
};

const openCloseHost = async (
  values: Partial<{
    size: DasarModalSize;
    spacing: DasarModalSpacing;
    radius: ScaleAttributeType;
    fluid: boolean;
  }> = {},
): Promise<void> => {
  fixture = TestBed.createComponent(CloseHost);
  fixture.detectChanges();
  setCloseInputs(values);
  (fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement).click();
  await fixture.whenStable();
  fixture.detectChanges();
};

const header = (): HTMLElement => {
  const element = document.querySelector('.dasar-modal-header') as HTMLElement | null;
  expect(element, 'the modal must render its header').not.toBeNull();
  return element!;
};

const container = (): HTMLElement => {
  const element = document.querySelector('.dasar-modal-container') as HTMLElement | null;
  expect(element, 'the modal must render .dasar-modal-container').not.toBeNull();
  return element!;
};

const builtInWrapper = (): HTMLElement => {
  const wrapper = document.querySelector('.dasar-modal-close') as HTMLElement | null;
  expect(wrapper, 'the modal must render the .dasar-modal-close wrapper').not.toBeNull();
  expect(
    wrapper!.classList.contains('built-in'),
    'contracts Template structure marks the close wrapper .built-in when the modal draws its own close button',
  ).toBe(true);
  return wrapper!;
};

const nativeClose = (): HTMLElement => {
  const button = builtInWrapper().querySelector('.dasar-button-native') as HTMLElement | null;
  expect(button, 'the built-in close must render its native button').not.toBeNull();
  return button!;
};

const designOn = (): void => {
  const service = TestBed.inject(DasarThemeService) as unknown as {
    setNewDesign?: (value: boolean) => void;
  };
  expect(
    typeof service?.setNewDesign,
    'DasarThemeService.setNewDesign is missing, so the design marker cannot be turned on',
  ).toBe('function');
  service.setNewDesign!(true);
};

const designOff = (): void => {
  document.documentElement.removeAttribute('data-dasar-design');
  const service = TestBed.inject(DasarThemeService) as unknown as {
    setNewDesign?: (value: boolean) => void;
  };
  if (typeof service?.setNewDesign === 'function') service.setNewDesign(false);
};

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({
    imports: [CloseHost, CustomCloseHost],
  }).compileComponents();
};

const MARGIN_BLOCK =
  'calc(var(--dasar-modal-current-close-inset)-var(--dasar-modal-current-header-padding-y,0px))';
const MARGIN_INLINE_END =
  'calc(var(--dasar-modal-current-close-inset)-var(--dasar-modal-current-header-padding-x,0px))';

/**
 * The shared space token is 2em at the native close text size, so the drawn box
 * is 24, 28 and 32px for sm, md and lg with the design off and 28, 28 and 32px
 * with the design on at default typography. Those pixels are a browser check
 */
describe('dasar-modal overlays built-in close box', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  for (const { size, sizeClass } of [
    { size: 'sm' as DasarModalSize, sizeClass: 'size-sm' },
    { size: 'md' as DasarModalSize, sizeClass: 'size-md' },
    { size: 'lg' as DasarModalSize, sizeClass: 'size-lg' },
  ]) {
    it(`M9 gives the built-in close the card size chain for ${size}, with a zero minimum and the 4px margin formula`, async () => {
      await openCloseHost({ size });
      const native = nativeClose();
      expect(
        valueOf(native, 'width', 'the close width'),
        'contracts Close geometry keeps the close on the shared space token, evaluated at the native close text size rather than a fixed pixel or a design token',
      ).toBe('var(--dasar-space-8)');
      expect(valueOf(native, 'height', 'the close height'), 'the close box is square').toBe(
        'var(--dasar-space-8)',
      );
      expect(
        valueOf(native, 'min-width', 'the close minimum width'),
        'no component minimum may widen the text scaled close box',
      ).toMatch(/^0(px)?$/);
      expect(
        valueOf(native, 'min-height', 'the close minimum height'),
        'no design minimum may expand the text scaled close box',
      ).toMatch(/^0(px)?$/);
      expect(
        native.classList.contains(sizeClass),
        `the modal passes its size to the close button, so the ${size} modal draws the ${sizeClass} close of the card table`,
      ).toBe(true);
      expect(
        valueOf(builtInWrapper(), 'margin-block', 'the close block margin'),
        'the close margin cancels the header padding down to the close inset',
      ).toBe(MARGIN_BLOCK);
      expect(
        valueOf(builtInWrapper(), 'margin-inline-end', 'the close end margin'),
        'the close end margin cancels the header padding down to the close inset',
      ).toBe(MARGIN_INLINE_END);
    });
  }

  it('M9 keeps the 4px close inset on the header with the design off', async () => {
    await openCloseHost();
    expect(
      valueOf(header(), '--dasar-modal-current-close-inset', 'the close inset'),
      'contracts Close geometry sets the design off close inset to 0.25rem, which is 4px at the 16px root',
    ).toBe('0.25rem');
  });

  it('M9 feeds the margin formula from the compact padding variable with compact spacing', async () => {
    await openCloseHost({ spacing: 'compact' });
    expect(
      valueOf(header(), '--dasar-modal-current-header-padding-y', 'the compact block padding'),
      'compact spacing uses one padding variable for both axes',
    ).toBe('var(--dasar-modal-compact-header-padding,var(--dasar-space-base))');
    expect(
      valueOf(header(), '--dasar-modal-current-header-padding-x', 'the compact inline padding'),
      'compact spacing uses one padding variable for both axes',
    ).toBe('var(--dasar-modal-compact-header-padding,var(--dasar-space-base))');
  });

  it('M9 feeds the margin formula from the split padding variables with normal spacing', async () => {
    await openCloseHost({ spacing: 'normal' });
    expect(
      valueOf(header(), '--dasar-modal-current-header-padding-y', 'the normal block padding'),
      'normal spacing keeps the vertical padding chain separate',
    ).toBe('var(--dasar-modal-normal-header-padding-vertical,var(--dasar-space-base))');
    expect(
      valueOf(header(), '--dasar-modal-current-header-padding-x', 'the normal inline padding'),
      'normal spacing keeps the horizontal padding chain separate',
    ).toBe('var(--dasar-modal-normal-header-padding-horizontal,var(--dasar-space-4))');
  });

  it('M9 zeroes the effective header padding for a fluid header so the margin only applies the inset', async () => {
    await openCloseHost({ fluid: true });
    const winner = winnerOf(header(), '--dasar-modal-current-header-padding-y');
    expect(
      compact(winner?.value ?? ''),
      'a fluid header keeps its existing zero padding rule, and the close margin follows it',
    ).toMatch(/^0(px)?$/);
    expect(
      winner?.selector ?? '',
      'the zero effective padding must come from the existing fluid rule',
    ).toContain('fluid');
    expect(
      valueOf(nativeClose(), 'width', 'the fluid close width'),
      'a fluid header keeps the text scaled close size',
    ).toBe('var(--dasar-space-8)');
  });

  it('M9 replaces the close inset with the design space token with the design on', async () => {
    designOn();
    await openCloseHost();
    const winner = winnerOf(header(), '--dasar-modal-current-close-inset');
    expect(
      compact(winner?.value ?? ''),
      'with the design on both designs of the modal use the design 4px space token for the close inset',
    ).toBe('var(--dasar-ds-space-4)');
    expect(
      winner?.selector ?? '',
      'the design inset must come from a design scoped rule, so the design off inset is unchanged',
    ).toContain('data-dasar-design');
    expect(
      valueOf(nativeClose(), 'width', 'the close width with the design on'),
      'the close size stays on the shared text scaled chain in both designs',
    ).toBe('var(--dasar-space-8)');
  });
});

describe('dasar-modal overlays design off close corner', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M10 subtracts the close inset from the container corner and never goes below zero', async () => {
    await openCloseHost({ radius: 'lg' });
    expect(
      valueOf(container(), '--dasar-modal-current-radius', 'the current radius'),
      'contracts Corners and clipping keeps the current outer radius chain on the radius variant, so an app radius variable still controls the container corner',
    ).toBe('var(--dasar-modal-radius-lg,var(--dasar-radius-lg))');
    expect(
      valueOf(container(), 'border-radius', 'the container corner'),
      'the container corner keeps its current value with the design off',
    ).toBe('var(--dasar-modal-radius-lg,var(--dasar-radius-lg))');
    expect(
      valueOf(nativeClose(), 'border-radius', 'the close corner'),
      'the design off close corner is the matching curve: container corner minus the inset and the border, never below zero',
    ).toBe(
      compact(
        'max(0px, var(--dasar-modal-current-radius) - var(--dasar-modal-current-close-inset) - var(--dasar-modal-current-border, 0px))',
      ),
    );
    expect(
      selectorOf(nativeClose(), 'border-radius', 'the close corner'),
      'the design off close corner must not come from a design scoped rule',
    ).not.toContain('data-dasar-design');
  });
});

describe('dasar-modal overlays design on corner table', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  const TABLE = [
    { name: 'none' as ScaleAttributeType, radius: '0' },
    { name: 'xs' as ScaleAttributeType, radius: '4' },
    { name: 'sm' as ScaleAttributeType, radius: '4' },
    { name: 'md' as ScaleAttributeType, radius: '8' },
    { name: 'lg' as ScaleAttributeType, radius: '12' },
    { name: 'xl' as ScaleAttributeType, radius: '16' },
    { name: 'full' as ScaleAttributeType, radius: 'full' },
  ];

  for (const entry of TABLE) {
    it(`M11 sets the ${entry.name} container corner and draws the close on the matching curve`, async () => {
      designOn();
      await openCloseHost({ radius: entry.name });
      expect(
        valueOf(container(), '--dasar-modal-current-radius', 'the design current radius'),
        `the ${entry.name} container corner comes from the design radius ${entry.radius} token, and an app radius variable still wins the outer corner because the component variable stays first`,
      ).toBe(`var(--dasar-modal-radius-${entry.name},var(--dasar-ds-radius-${entry.radius}))`);
      expect(
        valueOf(container(), 'border-radius', 'the design container corner'),
        'the same element clips its flush content, so the effective corner sits on the clipping element',
      ).toBe('var(--dasar-modal-current-radius)');
      expect(
        selectorOf(container(), 'border-radius', 'the design container corner'),
        'the design container corner must come from a design scoped rule',
      ).toContain('data-dasar-design');

      const close = nativeClose();
      expect(
        valueOf(close, 'border-radius', 'the design close corner'),
        `the ${entry.name} close corner follows the drawn radius, with the design inset and the border`,
      ).toBe(
        compact(
          'max(0px, var(--dasar-modal-current-radius) - var(--dasar-modal-current-close-inset) - var(--dasar-modal-current-border, 0px))',
        ),
      );
    });
  }
});

describe('dasar-modal overlays close wrapper bindings', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M12 keeps close-class and close-style on the existing wrapper', async () => {
    await createHost(CustomCloseHost);
    const wrapper = document.querySelector('.dasar-modal-close') as HTMLElement | null;
    expect(
      wrapper,
      'a custom close slot still renders the .dasar-modal-close wrapper',
    ).not.toBeNull();
    expect(
      wrapper!.classList.contains('app-close-class'),
      'contracts Cascade and overrides keeps close-class on the existing close wrapper',
    ).toBe(true);
    expect(
      wrapper!.style.marginTop,
      'an inline wrapper style keeps its precedence over the built-in margins, so 9px stays 9px',
    ).toBe('9px');
  });

  it('M12 leaves custom close content without any built-in geometry', async () => {
    await createHost(CustomCloseHost);
    const wrapper = document.querySelector('.dasar-modal-close') as HTMLElement | null;
    expect(
      wrapper,
      'a custom close slot still renders the .dasar-modal-close wrapper',
    ).not.toBeNull();
    const custom = document.querySelector('.custom-close') as HTMLElement | null;
    expect(custom, 'the custom close content must render').not.toBeNull();
    const builtInRules = collectRules().filter((entry) => entry.selector.includes('built-in'));
    expect(
      builtInRules.length,
      'the modal styles must ship built-in close rules before their absence on a custom close can be checked',
    ).toBeGreaterThan(0);
    const offenders: string[] = [];
    for (const rule of builtInRules) {
      for (const part of rule.selector.split(',')) {
        for (const element of [wrapper!, custom!]) {
          let matches = false;
          try {
            matches = element.matches(stripWhere(part.trim()));
          } catch {
            matches = false;
          }
          if (matches) offenders.push(part.trim());
        }
      }
    }
    expect(
      offenders,
      'contracts Close geometry gives the new size, margin and corner rules to built-in controls only, so no rule that mentions a built-in close may reach custom close content',
    ).toEqual([]);
  });
});
