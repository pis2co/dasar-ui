import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarCardComponent } from '../dasar-card/dasar-card';
import { DasarModalComponent } from './dasar-modal';

/**
 * Modal cases 7, 8 and 13: the extra header row, a custom close beside it, and
 * the nested and wrapper limits of the direct slot queries. The extra header
 * directive, the row and the built-in close marker do not exist until the
 * change that this file describes is written
 */

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal [closable]="false">
        <div extra-header-slot><span class="extra-text">Extra</span></div>
      </dasar-modal>
    </ng-template>
  `,
})
class ExtraOnlyHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal [closable]="false">
        <div extra-header-slot><span class="extra-text">Extra</span></div>
        <button class="custom-close" close-slot>X</button>
      </dasar-modal>
    </ng-template>
  `,
})
class CustomCloseHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent, DasarCardComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal label="Outer">
        <dasar-card label="Inner">
          <div action-slot><button class="inner-action">Inner action</button></div>
        </dasar-card>
      </dasar-modal>
    </ng-template>
  `,
})
class NestedActionHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent, DasarCardComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal [closable]="false">
        <dasar-card>
          <div header-slot><span class="inner-header">Inner header</span></div>
          <div extra-header-slot><span class="inner-extra">Inner extra</span></div>
        </dasar-card>
      </dasar-modal>
    </ng-template>
  `,
})
class NestedHeaderHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal label="Outer">
        <div class="real-wrapper">
          <div action-slot><button class="wrapped-action">Wrapped</button></div>
        </div>
      </dasar-modal>
    </ng-template>
  `,
})
class WrapperLimitHost {}

@Component({
  standalone: true,
  imports: [DasarModalComponent],
  template: `
    <button class="overlays-trigger" [dasarModalTrigger]="modalTpl">Open</button>
    <ng-template #modalTpl>
      <dasar-modal label="Outer">
        <ng-container>
          <div action-slot><button class="unmarked-action">Unmarked</button></div>
        </ng-container>
      </dasar-modal>
    </ng-template>
  `,
})
class UnmarkedContainerHost {}

interface StylesheetRule {
  selector: string;
  style: CSSStyleDeclaration;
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

const matches = (element: Element, selector: string): boolean => {
  try {
    return element.matches(stripWhere(selector));
  } catch {
    return false;
  }
};

/** Reports the selectors that mention a built-in close and still land on the element */
const builtInSelectorsMatching = (element: Element): string[] => {
  const rules = collectRules().filter(
    (rule) => rule.selector.includes('built-in') && rule.style.length > 0,
  );
  expect(
    rules.length,
    'the modal styles must ship built-in close rules before their absence on a custom close can be checked',
  ).toBeGreaterThan(0);
  return rules.filter((rule) => matches(element, rule.selector)).map((rule) => rule.selector);
};

const configure = async (host: Type<unknown>): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
};

const openModal = async (component: Type<unknown>): Promise<ComponentFixture<unknown>> => {
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  (fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement).click();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const query = (selector: string): HTMLElement | null =>
  document.querySelector(selector) as HTMLElement | null;

const queryAll = (selector: string): HTMLElement[] =>
  Array.from(document.querySelectorAll(selector)) as HTMLElement[];

const extraRow = (): HTMLElement => {
  const row = query('.dasar-modal-extra-header');
  expect(
    row,
    'contracts Template structure puts a .dasar-modal-extra-header row in the modal header, holding the extra header slot and the close wrapper',
  ).not.toBeNull();
  return row!;
};

describe('dasar-modal overlays extra header row', () => {
  afterEach(() => {
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M7 renders one header and one extra row for an extra slot with no label and no close', async () => {
    await configure(ExtraOnlyHost);
    await openModal(ExtraOnlyHost);

    expect(
      queryAll('.dasar-modal-header').length,
      'the extra header slot alone must render the header',
    ).toBe(1);
    const row = extraRow();
    expect(
      row.querySelector('.extra-text')?.textContent,
      'the supplied extra header content must project into the extra row',
    ).toBe('Extra');
    expect(
      queryAll('.dasar-modal-close').length,
      'contracts Header states keeps the close wrapper out when the modal is not closable and has no custom close',
    ).toBe(0);
  });
});

describe('dasar-modal overlays custom close ordering', () => {
  afterEach(() => {
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M8 projects the extra header content before the custom close in one row', async () => {
    await configure(CustomCloseHost);
    await openModal(CustomCloseHost);

    const row = extraRow();
    const extraWrapper = row.querySelector('.extra-text') as HTMLElement;
    const closeWrapper = row.querySelector('.dasar-modal-close') as HTMLElement;
    expect(extraWrapper, 'the extra header content must sit in the extra row').not.toBeNull();
    expect(
      closeWrapper,
      'a custom close slot still renders the existing .dasar-modal-close wrapper, inside the extra row',
    ).not.toBeNull();
    expect(
      extraWrapper.compareDocumentPosition(closeWrapper) & Node.DOCUMENT_POSITION_FOLLOWING,
      'contracts Template structure projects the extra header slot first and the close wrapper second',
    ).toBeTruthy();
    expect(
      closeWrapper.querySelector('.custom-close')?.textContent,
      'the custom close content must project into the close wrapper',
    ).toBe('X');
  });

  it('M8 marks no built-in close and applies no built-in geometry to a custom close', async () => {
    await configure(CustomCloseHost);
    await openModal(CustomCloseHost);

    const closeWrapper = query('.dasar-modal-close')!;
    expect(
      closeWrapper.classList.contains('built-in'),
      'contracts Template structure adds .built-in only when the modal draws its own close button',
    ).toBe(false);
    expect(
      closeWrapper.querySelector('.dasar-button-native'),
      'a custom close slot replaces the built-in button, so no native close button may render',
    ).toBeNull();
    const leaked = [
      ...builtInSelectorsMatching(closeWrapper),
      ...builtInSelectorsMatching(closeWrapper.querySelector('.custom-close')!),
    ];
    expect(
      leaked,
      'contracts Close geometry gives built-in controls only the new size, margin and corner rules, so no rule that mentions a built-in close may match custom close content',
    ).toEqual([]);
  });
});

describe('dasar-modal overlays nested slots', () => {
  afterEach(() => {
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M13 draws no modal footer for the action slot of a nested card', async () => {
    await configure(NestedActionHost);
    await openModal(NestedActionHost);

    expect(
      query('.inner-action')?.textContent,
      'the nested card must still render its own action slot in its own footer',
    ).toBe('Inner action');
    expect(
      query('.dasar-modal-actions'),
      'contracts Slot ownership uses descendants false, so an action slot on a nested card must not create an empty modal footer',
    ).toBeNull();
  });

  it('M13 draws no slot only modal header or extra row for a nested card header and extra slot', async () => {
    await configure(NestedHeaderHost);
    await openModal(NestedHeaderHost);

    expect(
      query('.inner-header')?.textContent,
      'the nested card must still render its own header slot',
    ).toBe('Inner header');
    expect(
      query('.inner-extra')?.textContent,
      'the nested card must still render its own extra header slot',
    ).toBe('Inner extra');
    expect(
      query('.dasar-modal-header'),
      'with no label, no built-in close and no direct extra header slot the modal must draw no header at all',
    ).toBeNull();
    expect(
      query('.dasar-modal-extra-header'),
      'contracts Slot ownership also keeps the modal extra row out when only a nested card supplies one',
    ).toBeNull();
  });

  it('M13 keeps a real wrapper around a marked child from activating the section', async () => {
    await configure(WrapperLimitHost);
    await openModal(WrapperLimitHost);

    expect(
      query('.wrapped-action')?.textContent,
      'the wrapped content still renders in the modal body',
    ).toBe('Wrapped');
    expect(
      query('.dasar-modal-actions'),
      'contracts Accepted limits says a real wrapper element around a marked child does not qualify as a direct slot, so no footer may appear',
    ).toBeNull();
  });

  it('M13 keeps an unmarked container around a marked child from projecting into the footer', async () => {
    await configure(UnmarkedContainerHost);
    await openModal(UnmarkedContainerHost);

    expect(
      query('.unmarked-action')?.textContent,
      'the unmarked container content still renders in the modal body',
    ).toBe('Unmarked');
    expect(
      query('.dasar-modal-actions .unmarked-action'),
      'contracts Accepted limits keeps projection unchanged for an unmarked container, so its content never reaches the footer',
    ).toBeNull();
  });
});
