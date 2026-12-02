import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarThemeService } from '../../services/theme.service';
import { DasarModalComponent } from './dasar-modal';

/**
 * Modal cases 5, 6, 14 and 15: the wrapper layout and its gaps, the alignment
 * rule order, the tall header and the design off guards. jsdom has no real
 * boxes, so the emitted declarations are resolved by weight and document order
 * and every pixel expectation is listed as a browser check in the report
 */

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal label="Title">
        <p class="overlays-body">Body</p>
        <div header-slot><span class="tall-header" style="height: 80px">Tall</span></div>
        <div action-slot>
          <button class="overlays-action first">One</button>
          <button class="overlays-action second">Two</button>
        </div>
      </dasar-modal>
    </ng-template>
  `,
})
class LayoutHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal label="Title">
        <p class="overlays-body">Body</p>
        <div action-slot><button class="overlays-action">OK</button></div>
      </dasar-modal>
    </ng-template>
  `,
})
class LabelHost {}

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

/** `:where` adds no weight, so it is dropped here as well */
const weightOf = (selector: string): number =>
  (selector.replace(/:where\([^()]*\)/g, '').match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;

const candidatesFor = (element: Element, property: string): Declaration[] => {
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
  return found;
};

/** The declaration that wins: highest weight, then the latest in document order */
const winnerOf = (element: Element, property: string): Declaration | null => {
  const found = candidatesFor(element, property);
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
    `${label} must be declared by a rule that matches the rendered modal element`,
  ).not.toBeNull();
  return compact(winner!.value);
};

const selectorOf = (element: Element, property: string, label: string): string => {
  const winner = winnerOf(element, property);
  expect(winner, `${label} must be declared before its scope can be checked`).not.toBeNull();
  return winner!.selector;
};

let fixture: ComponentFixture<unknown>;

const openModal = async (host: Type<unknown> = LayoutHost): Promise<void> => {
  fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  (fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement).click();
  await fixture.whenStable();
  fixture.detectChanges();
};

const hostElement = (): HTMLElement => {
  const element = document.querySelector('dasar-modal') as HTMLElement | null;
  expect(element, 'the trigger must render the dasar-modal host element').not.toBeNull();
  return element!;
};

const container = (): HTMLElement => {
  const element = document.querySelector('.dasar-modal-container') as HTMLElement | null;
  expect(element, 'the modal must render .dasar-modal-container').not.toBeNull();
  return element!;
};

const part = (selector: string, label: string): HTMLElement => {
  const element = document.querySelector(selector) as HTMLElement | null;
  expect(element, `${label} must be rendered`).not.toBeNull();
  return element!;
};

const wrapper = (): HTMLElement =>
  part('.dasar-modal-actions > div[action-slot]', 'the action wrapper');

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
  await TestBed.configureTestingModule({ imports: [LayoutHost, LabelHost] }).compileComponents();
};

describe('dasar-modal overlays action wrapper layout', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M5 lays the direct action wrapper out as a wrapping flex row with the end justification inherited', async () => {
    await openModal();
    const element = wrapper();
    expect(
      valueOf(element, 'display', 'the action wrapper display'),
      'a wrapper element is the only flex child so it lays out its own children',
    ).toBe('flex');
    expect(
      valueOf(element, 'flex-wrap', 'the action wrapper wrap'),
      'the wrapper must wrap its actions',
    ).toBe('wrap');
    expect(
      valueOf(element, 'align-items', 'the action wrapper cross axis'),
      'the wrapper centers its actions',
    ).toBe('center');
    expect(
      valueOf(element, 'justify-content', 'the action wrapper justification'),
      'the wrapper inherits the alignment of the actions row, so one justification drives both',
    ).toBe('inherit');
    expect(
      valueOf(element, 'flex', 'the action wrapper flex'),
      'the wrapper fills the available row so its own justification has free space to distribute',
    ).toBe(compact('1 1 auto'));
    expect(
      valueOf(element, 'min-width', 'the action wrapper minimum width'),
      'the wrapper may shrink inside the row',
    ).toMatch(/^0(px)?$/);
  });

  it('M5 gives the action wrapper the shared actions gap of the header with the design off', async () => {
    await openModal();
    expect(
      valueOf(wrapper(), 'gap', 'the action wrapper gap'),
      'with the design off the wrapper gap keeps the current actions gap fallback, and the component variable stays first so an app actions gap wins',
    ).toBe('var(--dasar-modal-actions-gap,var(--dasar-space-base))');
  });

  it('M5 gives the action wrapper the design 8px gap with the design on, keeping the component variable first', async () => {
    designOn();
    await openModal();
    const gap = winnerOf(wrapper(), 'gap');
    expect(
      compact(gap?.value ?? ''),
      'with the design on the wrapper gap falls back to the design 8px space token, and an app actions gap of 20px still wins through the component variable',
    ).toBe('var(--dasar-modal-actions-gap,var(--dasar-ds-space-8))');
    expect(
      gap?.selector ?? '',
      'the design gap must come from a design scoped rule, so the design off gap is unchanged',
    ).toContain('data-dasar-design');
  });

  it('M5 keeps the header and extra header gaps on their own chains in both design states', async () => {
    await openModal();
    expect(
      valueOf(part('.dasar-modal-header', 'the modal header'), 'gap', 'the header gap'),
      'the modal header keeps the shared gap with the design off',
    ).toBe('var(--dasar-space-base)');
    expect(
      valueOf(
        part('.dasar-modal-extra-header', 'the extra header row'),
        'gap',
        'the extra header gap',
      ),
      'the extra header row spaces the extra content from the close button',
    ).toBe('var(--dasar-space-base)');
    expect(
      valueOf(
        part('.dasar-modal-extra-header', 'the extra header row'),
        'display',
        'the extra header display',
      ),
      'the extra header row lays its content out in one row',
    ).toBe('flex');
    expect(
      valueOf(
        part('.dasar-modal-extra-header', 'the extra header row'),
        'flex-shrink',
        'the extra header shrink',
      ),
      'the extra header row must not shrink next to a long title',
    ).toMatch(/^0(px)?$/);
    designOn();
    expect(
      valueOf(
        part('.dasar-modal-header', 'the modal header'),
        'gap',
        'the header gap with the design on',
      ),
      'with the design on the header gap is the design 8px space token',
    ).toBe('var(--dasar-ds-space-8)');
    expect(
      valueOf(
        part('.dasar-modal-extra-header', 'the extra header row'),
        'gap',
        'the extra header gap with the design on',
      ),
      'with the design on the extra header gap is the design 8px space token',
    ).toBe('var(--dasar-ds-space-8)');
  });
});

describe('dasar-modal overlays action alignment rules', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M6 wraps two 180px actions in a 360px footer instead of stretching them', async () => {
    await openModal();
    const first = wrapper().querySelector('.first') as HTMLElement;
    const second = wrapper().querySelector('.second') as HTMLElement;
    expect(first, 'the first action must render inside the wrapper').not.toBeNull();
    expect(second, 'the second action must render inside the wrapper').not.toBeNull();
    expect(
      valueOf(wrapper(), 'flex-wrap', 'the wrapper wrap'),
      'the wrapper wraps, so two 180px actions cannot overflow a 360px footer',
    ).toBe('wrap');
    for (const [label, action] of [
      ['the first', first],
      ['the second', second],
    ] as const) {
      const grow = winnerOf(action, 'flex-grow');
      expect(
        compact(grow?.value ?? '0'),
        `contracts Layout declarations adds no growth rule for the children of the wrapper, so ${label} action keeps its natural width instead of being stretched`,
      ).toMatch(/^0(\.0)?$/);
    }
  });
});

describe('dasar-modal overlays tall header', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M14 aligns the built-in close row at the start so a tall header cannot centre it', async () => {
    await openModal();
    const row = part('.dasar-modal-extra-header', 'the extra header row');
    const self = winnerOf(row, 'align-self');
    expect(
      compact(self?.value ?? ''),
      'contracts Close geometry makes the extra header row align itself at the start, so the built-in close stays at the top of a header that grows',
    ).toBe('flex-start');
  });

  it('M14 keeps the body the only scroller and the footer outside it', async () => {
    await openModal();
    const body = part('.dasar-modal-body', 'the modal body');
    expect(valueOf(body, 'overflow-y', 'the body overflow'), 'the body keeps the scrolling').toBe(
      'auto',
    );
    expect(
      valueOf(body, 'flex', 'the body flex'),
      'the body takes the free height in the container',
    ).toBe(compact('1 1 auto'));
    expect(
      valueOf(body, 'min-height', 'the body minimum height'),
      'the body may shrink below its content',
    ).toMatch(/^0(px)?$/);
    expect(
      part('.dasar-modal-actions', 'the actions row').parentElement?.className,
      'the actions row must stay a sibling of the body, so the footer sits outside the scroller',
    ).toContain('dasar-modal-container');
    expect(
      body.querySelector('.dasar-modal-actions'),
      'no footer may be nested inside the scrolling body',
    ).toBeNull();
  });
});

describe('dasar-modal overlays design off guards', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    designOff();
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M15 keeps the overlay positioning and surface of the modal host', async () => {
    await openModal();
    const host = hostElement();
    expect(
      valueOf(host, 'position', 'the overlay position'),
      'the overlay stays fixed over the viewport',
    ).toBe('fixed');
    expect(
      valueOf(host, 'display', 'the overlay display'),
      'the overlay keeps its centring flex box',
    ).toBe('flex');
    expect(
      valueOf(host, 'align-items', 'the overlay cross axis'),
      'the container stays centred',
    ).toBe('center');
    expect(
      valueOf(host, 'justify-content', 'the overlay main axis'),
      'the container stays centred',
    ).toBe('center');
    expect(
      valueOf(host, 'box-sizing', 'the overlay box sizing'),
      'the overlay padding stays inside the viewport',
    ).toBe('border-box');
    expect(
      valueOf(host, 'background', 'the overlay background'),
      'the overlay keeps its component variable and shared fallback',
    ).toBe('var(--dasar-modal-overlay-background,rgba(0,0,0,0.45))');
    expect(
      valueOf(host, 'backdrop-filter', 'the overlay blur'),
      'the overlay keeps its blur chain',
    ).toBe('blur(var(--dasar-modal-overlay-blur,4px))');
  });

  it('M15 keeps the container box, maximum size and clipping', async () => {
    await openModal();
    const element = container();
    expect(
      valueOf(element, 'display', 'the container display'),
      'the container keeps its column flex box',
    ).toBe('flex');
    expect(
      valueOf(element, 'flex-direction', 'the container direction'),
      'header, body and footer keep their order',
    ).toBe('column');
    expect(
      valueOf(element, 'box-sizing', 'the container box sizing'),
      'the container keeps border box sizing',
    ).toBe('border-box');
    expect(
      valueOf(element, 'max-width', 'the container maximum width'),
      'the container stays inside the viewport',
    ).toBe('100%');
    expect(
      valueOf(element, 'max-height', 'the container maximum height'),
      'the container keeps its viewport height budget',
    ).toBe('calc(100dvh-2*var(--dasar-space-4,16px))');
    expect(
      valueOf(element, 'overflow', 'the container overflow'),
      'the container clips its flush content',
    ).toBe('hidden');
  });

  it('M15 keeps the size width chains and the appearance surfaces', async () => {
    await openModal();
    expect(
      valueOf(container(), 'width', 'the md width'),
      'the md modal keeps its width chain',
    ).toBe('var(--dasar-modal-width-md,560px)');
    expect(
      valueOf(container(), 'border', 'the elevated border'),
      'the elevated appearance keeps its border chain',
    ).toBe('1pxsolidvar(--dasar-modal-elevated-border,var(--dasar-theme-border-strong-color))');
    expect(
      valueOf(container(), 'box-shadow', 'the elevated shadow'),
      'the elevated appearance keeps its shadow chain',
    ).toBe('var(--dasar-modal-elevated-shadow,020px50pxrgba(0,0,0,0.25))');
  });

  it('M15 keeps the section padding chains for both spacings', async () => {
    await openModal();
    expect(
      valueOf(part('.dasar-modal-header', 'the header'), 'padding', 'the normal header padding'),
      'the normal header keeps its vertical and horizontal padding chains',
    ).toBe(
      'var(--dasar-modal-normal-header-padding-vertical,var(--dasar-space-base))var(--dasar-modal-normal-header-padding-horizontal,var(--dasar-space-4))',
    );
    expect(
      valueOf(part('.dasar-modal-body', 'the body'), 'padding', 'the normal body padding'),
      'the normal body keeps its padding chains',
    ).toBe(
      'var(--dasar-modal-normal-body-padding-vertical,var(--dasar-space-4))var(--dasar-modal-normal-body-padding-horizontal,var(--dasar-space-4))',
    );
    expect(
      valueOf(part('.dasar-modal-actions', 'the actions'), 'padding', 'the normal actions padding'),
      'the normal footer keeps its padding chain',
    ).toBe(
      compact(
        'var(--dasar-modal-normal-actions-padding, var(--dasar-space-base) var(--dasar-space-4))',
      ),
    );
  });

  it('M15 keeps the body and footer surface, type and border declarations', async () => {
    await openModal(LabelHost);
    const body = part('.dasar-modal-body', 'the body');
    expect(
      valueOf(body, 'line-height', 'the body line height'),
      'the body keeps its line height variable',
    ).toBe('var(--dasar-line-height-normal)');
    expect(valueOf(body, 'color', 'the body colour'), 'the body keeps its colour chain').toBe(
      'var(--dasar-modal-body-color,var(--dasar-theme-text-primary-color))',
    );
    const title = part('.dasar-modal-title', 'the title');
    expect(valueOf(title, 'color', 'the title colour'), 'the title keeps its colour chain').toBe(
      'var(--dasar-modal-title-color,var(--dasar-theme-text-primary-color))',
    );
    expect(
      valueOf(title, 'font-weight', 'the title weight'),
      'the title keeps its weight chain',
    ).toBe('var(--dasar-modal-title-font-weight,var(--dasar-font-weight-semibold))');
    const header = part('.dasar-modal-header', 'the header');
    expect(
      valueOf(header, 'border-bottom', 'the header border'),
      'the header keeps its separator chain',
    ).toBe('1pxsolidvar(--dasar-modal-header-border,var(--dasar-theme-border-strong-color))');
    const actions = part('.dasar-modal-actions', 'the actions');
    expect(
      valueOf(actions, 'border-top', 'the footer border'),
      'the footer keeps its separator chain',
    ).toBe('1pxsolidvar(--dasar-modal-actions-border,var(--dasar-theme-border-strong-color))');
    expect(
      valueOf(actions, 'background-color', 'the footer background'),
      'the footer keeps its background chain',
    ).toBe('var(--dasar-modal-actions-background,transparent)');
    expect(
      valueOf(actions, 'gap', 'the footer gap'),
      'the footer keeps its actions gap chain while no wrapper is measured',
    ).toBe('var(--dasar-modal-actions-gap,var(--dasar-space-base))');
  });

  it('M15 keeps the trigger lifecycle and the built-in close behaviour with the design off', async () => {
    fixture = TestBed.createComponent(LayoutHost);
    fixture.detectChanges();
    expect(
      document.querySelector('.dasar-modal-container'),
      'the modal must not render before its trigger is activated',
    ).toBeNull();

    (fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(container(), 'the trigger must open the modal').not.toBeNull();

    const close = part('.dasar-modal-close dasar-button', 'the built-in close button');
    close.click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    expect(
      document.querySelector('.dasar-modal-container'),
      'the built-in close button must still close the modal',
    ).toBeNull();
  });
});
