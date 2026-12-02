import { Component, reflectComponentType } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarThemeService } from '../../services/theme.service';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import {
  DasarCard,
  DasarCardActionSlot,
  DasarCardCaptionSlot,
  DasarCardComponent,
  DasarCardExtraHeaderSlot,
  DasarCardHeaderSlot,
} from './dasar-card';

/**
 * Cards 1 and 8 of the card test list in CONTRACTS.md, the guards for what must
 * not change. Declarations are read from the style text Angular adds to the test
 * document while a card renders, because jsdom draws no boxes and resolves no
 * custom properties on its own
 */

interface Rule {
  selector: string;
  body: string;
  index: number;
}

const normalise = (text: string): string => text.replace(/\s+/g, ' ').trim();

const cardCss = (): string => {
  const text = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .find(
      (content) =>
        content.includes('.dasar-card-container') && content.includes('.dasar-card-close'),
    );
  expect(
    text,
    'the card stylesheet must be in the test document while a card renders',
  ).toBeTruthy();
  return text as string;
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

const rules = (): Rule[] => {
  const text = withoutAtBlocks(cardCss());
  return Array.from(text.matchAll(/([^{}]+)\{([^{}]*)\}/g)).map((match, index) => ({
    selector: normalise(match[1]).replace(/,\s*/g, ', '),
    body: normalise(match[2]),
    index,
  }));
};

const declarations = (rule: Rule): Map<string, string> => {
  const found = new Map<string, string>();
  for (const part of rule.body.split(';')) {
    const at = part.indexOf(':');
    if (at < 0) continue;
    found.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
  return found;
};

const ruleWithSelector = (found: Rule[], selector: string): Rule => {
  const rule = found.find((candidate) => candidate.selector === selector);
  expect(rule, `the card styles must ship ${selector}`).toBeTruthy();
  return rule as Rule;
};

const isDesignScoped = (selector: string): boolean =>
  /data-dasar-design\s*=\s*['"]?on/.test(selector);

const plainSelector = (selector: string): string => selector.replace(/:where\(([^()]*)\)/g, '$1');

const matchesAny = (selector: string, element: Element): boolean =>
  selector.split(',').some((part) => {
    try {
      return element.matches(plainSelector(part.trim()));
    } catch {
      return false;
    }
  });

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `
    <dasar-card label="Title" [closable]="true" [hide-overflow]="true" [full-width]="true">
      <span caption-slot class="probe-caption">Caption</span>
      <span extra-header-slot class="probe-extra">Extra</span>
      <p class="probe-body">Body</p>
      <button action-slot class="probe-action">Save</button>
    </dasar-card>
  `,
})
class CardStructureHost {}

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `
    <dasar-card>
      <button action-slot>Save</button>
    </dasar-card>
  `,
})
class CardConfigHost {}

const createHost = async <T>(host: new () => T): Promise<ComponentFixture<T>> => {
  await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

describe('DasarCard overlays guards', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
    TestBed.resetTestingModule();
  });

  it('K1 keeps the exported card names in the component array', () => {
    expect(DasarCardComponent.length, 'the card component array must keep five entries').toBe(5);
    expect(DasarCardComponent[0]).toBe(DasarCardExtraHeaderSlot);
    expect(DasarCardComponent[1]).toBe(DasarCardCaptionSlot);
    expect(DasarCardComponent[2]).toBe(DasarCardHeaderSlot);
    expect(DasarCardComponent[3]).toBe(DasarCardActionSlot);
    expect(DasarCardComponent[4]).toBe(DasarCard);
  });

  it('K1 keeps every card input alias and its output', async () => {
    const metadata = reflectComponentType(DasarCard);
    expect(metadata, 'DasarCard must stay a component with readable metadata').toBeTruthy();
    const inputs: Record<string, string> = {};
    for (const input of metadata!.inputs) inputs[input.propName] = input.templateName;
    expect(
      inputs,
      'the card adds no exported name, input or config key, so its input set must not change',
    ).toEqual({
      appearance: 'appearance',
      spacing: 'spacing',
      radius: 'radius',
      size: 'size',
      label: 'label',
      contentHeaderStyle: 'content-header-style',
      extraHeaderStyle: 'extra-header-style',
      containerStyle: 'container-style',
      captionStyle: 'caption-style',
      headerStyle: 'header-style',
      actionStyle: 'action-style',
      bodyStyle: 'body-style',
      contentHeaderClass: 'content-header-class',
      extraHeaderClass: 'extra-header-class',
      containerClass: 'container-class',
      captionClass: 'caption-class',
      actionClass: 'action-class',
      headerClass: 'header-class',
      bodyClass: 'body-class',
      closable: 'closable',
      fluid: 'fluid',
      headerFluid: 'header-fluid',
      actionFluid: 'action-fluid',
      actionAlign: 'action-align',
      bodyFluid: 'body-fluid',
      fullWidth: 'full-width',
      captionFluid: 'caption-fluid',
      hideOverflow: 'hide-overflow',
    });
    expect(
      metadata!.outputs.map((output) => output.templateName),
      'the close output must not change',
    ).toEqual(['onClose']);
  });

  it('K1 keeps the documented card defaults', async () => {
    await TestBed.configureTestingModule({ imports: [DasarCard] }).compileComponents();
    const card = TestBed.createComponent(DasarCard).componentInstance;
    expect(card.appearance).toBe('elevated');
    expect(card.spacing).toBe('normal');
    expect(card.radius).toBe('md');
    expect(card.size).toBe('md');
    expect(card.closable).toBe(false);
    expect(card.actionAlign).toBeUndefined();
    expect(card.hideOverflow).toBe(false);
    expect(card.fullWidth).toBe(false);
    expect(card.fluid).toBe(false);
  });

  it('K1 keeps the card element structure and class names', async () => {
    const fixture = await createHost(CardStructureHost);
    const card = fixture.nativeElement.querySelector('dasar-card') as HTMLElement;
    expect(card.classList.contains('dasar-card'), 'the host keeps its base class').toBe(true);
    expect(card.classList.contains('full-width'), 'the host keeps the full width class').toBe(true);

    const container = card.querySelector(':scope > .dasar-card-container') as HTMLElement;
    expect(container, 'the container is the only child of the host').not.toBeNull();
    for (const className of [
      'appearance-elevated',
      'size-md',
      'radius-md',
      'spacing-normal',
      'hide-overflow',
    ]) {
      expect(container.classList.contains(className), `the container keeps ${className}`).toBe(
        true,
      );
    }

    const header = container.querySelector(':scope > .dasar-card-header') as HTMLElement;
    expect(header, 'a labelled card keeps its header').not.toBeNull();
    const content = header.querySelector(':scope > .dasar-card-header-content') as HTMLElement;
    expect(content, 'the header content wrapper must stay').not.toBeNull();
    expect(
      content.querySelector(':scope > .dasar-card-title')?.textContent,
      'the label stays a title span inside the header content',
    ).toBe('Title');
    expect(
      content.querySelector(':scope > .dasar-card-caption .probe-caption'),
      'the caption slot projects into the caption element inside the header content',
    ).not.toBeNull();

    const extra = header.querySelector(':scope > .dasar-card-extra-header') as HTMLElement;
    expect(extra, 'the extra header row stays a sibling of the header content').not.toBeNull();
    expect(
      extra.querySelector(':scope > .probe-extra'),
      'the extra header slot projects into the extra header row',
    ).not.toBeNull();
    const close = extra.querySelector(':scope > dasar-button.dasar-card-close') as HTMLElement;
    expect(close, 'the close button stays after the extra header content').not.toBeNull();
    expect(
      close.previousElementSibling?.classList.contains('probe-extra'),
      'the extra header content comes before the close button',
    ).toBe(true);

    const body = container.querySelector(':scope > .dasar-card-body') as HTMLElement;
    expect(body, 'the body stays after the header').not.toBeNull();
    expect(
      body.querySelector(':scope > .probe-body'),
      'the default projection stays in the body',
    ).not.toBeNull();

    const actions = container.querySelector(':scope > .dasar-card-actions') as HTMLElement;
    expect(actions, 'an action slot keeps the actions element').not.toBeNull();
    expect(
      actions.querySelector(':scope > .probe-action'),
      'the action slot projects into the actions element',
    ).not.toBeNull();
    expect(
      container.querySelector('.dasar-card-close-wrapper'),
      'the card template must not start rendering the retained close wrapper hook',
    ).toBeNull();
  });

  it('K1 keeps the design off close declarations', async () => {
    await createHost(CardStructureHost);
    const found = rules();

    const close = ruleWithSelector(found, '.dasar-card-header .dasar-card-close');
    const closeDeclarations = declarations(close);
    expect(
      closeDeclarations.get('margin-block'),
      'the design off close margin keeps the shared space chain',
    ).toBe('calc(var(--dasar-space-1) - var(--dasar-card-current-header-padding-y, 0px))');
    expect(
      closeDeclarations.get('margin-inline-end'),
      'the design off close end margin keeps the shared space chain',
    ).toBe('calc(var(--dasar-space-1) - var(--dasar-card-current-header-padding-x, 0px))');

    const native = ruleWithSelector(
      found,
      '.dasar-card-header .dasar-card-close .dasar-button-native.icon-only',
    );
    const nativeDeclarations = declarations(native);
    const corner = nativeDeclarations.get('border-radius') ?? '';
    expect(
      corner,
      'the design off close corner stays the outer corner minus the gap, never below zero',
    ).toMatch(/^max\(0px, (calc\()?var\(--dasar-card-current-radius\)/);
    expect(corner, 'the design off close corner stays the outer corner minus the gap').toContain(
      'var(--dasar-space-1)',
    );
    expect(
      nativeDeclarations.get('width'),
      'the close width stays on the text scaled shared chain',
    ).toBe('var(--dasar-space-8)');
    expect(
      nativeDeclarations.get('height'),
      'the close height stays on the text scaled shared chain',
    ).toBe('var(--dasar-space-8)');
    expect(native.body, 'a design token must not reach the design off close rule').not.toContain(
      '--dasar-ds-',
    );
  });

  it('K1 keeps the design off radius and spacing chains', async () => {
    await createHost(CardStructureHost);
    const found = rules();
    const names = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'full'];
    for (const name of names) {
      const container = ruleWithSelector(found, `.dasar-card-container.radius-${name}`);
      const containerDeclarations = declarations(container);
      expect(
        containerDeclarations.get('--dasar-card-current-radius'),
        `the ${name} container keeps the component radius variable first in its chain`,
      ).toBe(`var(--dasar-card-radius-${name}, var(--dasar-radius-${name}))`);
      expect(
        containerDeclarations.get('border-radius'),
        `the ${name} container keeps the clipping element radius`,
      ).toBe('var(--dasar-card-current-radius)');
    }

    for (const spacing of ['normal', 'compact']) {
      const header = ruleWithSelector(
        found,
        `.dasar-card-container.spacing-${spacing} .dasar-card-header`,
      );
      expect(
        declarations(header).get('padding'),
        `the ${spacing} header padding keeps its documented chain`,
      ).toContain('--dasar-space-');
    }

    const actions = ruleWithSelector(found, '.dasar-card-actions > *');
    expect(
      declarations(actions).get('flex'),
      'an unaligned card keeps stretching its action children',
    ).toBe('1');
    const wrapper = ruleWithSelector(found, '.dasar-card-actions > div[action-slot]');
    expect(
      declarations(wrapper).get('justify-content'),
      'the wrapper keeps inheriting the justification of the actions element',
    ).toBe('inherit');
  });

  it('K1 keeps the card close box on the same rule in both design states', async () => {
    const fixture = await createHost(CardStructureHost);
    const native = fixture.nativeElement.querySelector(
      '.dasar-card-close .dasar-button-native',
    ) as HTMLElement;
    expect(native, 'the guard needs the rendered card close button').not.toBeNull();

    for (const designOn of [false, true]) {
      if (designOn) TestBed.inject(DasarThemeService).setNewDesign(true);
      else document.documentElement.removeAttribute('data-dasar-design');
      for (const property of ['width', 'height']) {
        const candidates = rules().filter(
          (rule) =>
            declarations(rule).has(property) &&
            rule.selector.includes('dasar-card') &&
            matchesAny(rule.selector, native),
        );
        expect(
          candidates.length,
          `the card must keep a rule that sets the close ${property}`,
        ).toBeGreaterThan(0);
        const winner = candidates.sort((left, right) => right.index - left.index)[0];
        expect(
          declarations(winner).get(property),
          `the close ${property} must stay on the text scaled shared chain with the design ${designOn ? 'on' : 'off'}`,
        ).toBe('var(--dasar-space-8)');
      }
      const fontRules = rules().filter(
        (rule) =>
          isDesignScoped(rule.selector) &&
          rule.selector.includes('dasar-card') &&
          declarations(rule).has('font-size') &&
          matchesAny(rule.selector, native),
      );
      expect(
        fontRules.map((rule) => rule.selector),
        'the card must add no design rule that changes the close text size',
      ).toEqual([]);
    }
  });

  it('K1 keeps the card config keys readable from the provider', async () => {
    await TestBed.configureTestingModule({
      imports: [CardConfigHost],
      providers: [
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: { componentConfig: { card: { actionAlign: 'between', radius: 'sm' } } },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(CardConfigHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const actions = fixture.nativeElement.querySelector('.dasar-card-actions') as HTMLElement;
    expect(actions.getAttribute('data-align'), 'the card.actionAlign config key must resolve').toBe(
      'between',
    );
    const container = fixture.nativeElement.querySelector('.dasar-card-container') as HTMLElement;
    expect(
      container.classList.contains('radius-sm'),
      'the card.radius config key must resolve',
    ).toBe(true);
  });
});
