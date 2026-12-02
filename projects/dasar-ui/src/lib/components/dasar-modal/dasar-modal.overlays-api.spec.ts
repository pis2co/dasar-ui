import { Component, ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DasarThemeService } from '../../services/theme.service';
import type { DasarThemeConfig } from '../../models/theme.model';
import * as modalModule from './dasar-modal';
import { DasarModal, DasarModalComponent } from './dasar-modal';

/**
 * Modal cases 1 to 4: the public names, the new inputs, their defaults, the
 * config keys and which one wins. The new input aliases and the resolved values
 * are read through a loose type, because the input and the config key do not
 * exist until the change that this file describes is written
 */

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
class ModalHost {}

type LooseModal = Record<string, unknown>;

const moduleExports = modalModule as unknown as Record<string, unknown>;

const identityLabels = (): Map<unknown, string> => {
  const labels = new Map<unknown, string>();
  labels.set(modalModule.DasarModalHeaderSlot, 'DasarModalHeaderSlot');
  labels.set(modalModule.DasarModalCloseSlot, 'DasarModalCloseSlot');
  labels.set(modalModule.DasarModalActionSlot, 'DasarModalActionSlot');
  labels.set(modalModule.DasarModalTrigger, 'DasarModalTrigger');
  labels.set(modalModule.DasarModal, 'DasarModal');
  labels.set(moduleExports['DasarModalExtraHeaderSlot'], 'DasarModalExtraHeaderSlot');
  return labels;
};

const exportLabels = (): string[] => {
  const labels = identityLabels();
  return (DasarModalComponent as unknown as readonly unknown[]).map(
    (entry, index) => labels.get(entry) ?? `unknown entry ${index}`,
  );
};

const selectorOf = (directive: unknown): string[][] | undefined =>
  (directive as { ɵdir?: { selectors?: string[][] } } | undefined)?.ɵdir?.selectors;

/** The component metadata maps each public template name to the property it sets */
const declaredInputsOf = (): Record<string, string> => {
  const definition = (
    DasarModal as unknown as { ɵcmp?: { declaredInputs?: Record<string, string> } }
  ).ɵcmp;
  return definition?.declaredInputs ?? {};
};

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

/** Design scoping contributes no weight, so `:where(...)` is dropped here too */
const weightOf = (selector: string): number =>
  (selector.replace(/:where\([^()]*\)/g, '').match(/\[[^\]]*\]|\.[\w-]+/g) ?? []).length;

/** The declarations that can apply, highest weight first, then latest in document order */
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

const configure = async (): Promise<void> => {
  await TestBed.configureTestingModule({ imports: [ModalHost] }).compileComponents();
};

const openModal = async (): Promise<ComponentFixture<ModalHost>> => {
  const fixture = TestBed.createComponent(ModalHost);
  fixture.detectChanges();
  (fixture.nativeElement.querySelector('.overlays-trigger') as HTMLElement).click();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const modalDebug = (fixture: ComponentFixture<ModalHost>) => {
  const debug = fixture.debugElement.query(By.directive(DasarModal));
  expect(debug, 'the trigger must render a dasar-modal').not.toBeNull();
  return debug;
};

const modalInstance = (fixture: ComponentFixture<ModalHost>): LooseModal => {
  const debug = modalDebug(fixture);
  // a direct property write redraws an OnPush view only once it is marked
  debug.injector.get(ChangeDetectorRef).markForCheck();
  return debug.componentInstance as LooseModal;
};

const actionsRow = (): HTMLElement => {
  const row = document.querySelector('.dasar-modal-actions') as HTMLElement | null;
  expect(row, 'an action slot must render the .dasar-modal-actions row').not.toBeNull();
  return row!;
};

const setGlobalModalConfig = (modal: Record<string, unknown>): void => {
  const service = TestBed.inject(DasarThemeService);
  service.setGlobalTheme({
    mode: 'light',
    components: { modal },
  } as unknown as DasarThemeConfig);
};

const ALIGNMENTS = [
  { value: 'start', justify: 'flex-start' },
  { value: 'center', justify: 'center' },
  { value: 'end', justify: 'flex-end' },
  { value: 'between', justify: 'space-between' },
] as const;

describe('dasar-modal overlays public API', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M1 keeps the modal export array in the order the contract lists', () => {
    expect(
      exportLabels(),
      'contracts Public API puts DasarModalExtraHeaderSlot first in DasarModalComponent, ahead of the header, close, action and trigger entries',
    ).toEqual([
      'DasarModalExtraHeaderSlot',
      'DasarModalHeaderSlot',
      'DasarModalCloseSlot',
      'DasarModalActionSlot',
      'DasarModalTrigger',
      'DasarModal',
    ]);
  });

  it('M1 declares the extra header slot as a standalone directive on [extra-header-slot]', () => {
    const directive = moduleExports['DasarModalExtraHeaderSlot'];
    expect(
      directive,
      'contracts Public API adds DasarModalExtraHeaderSlot as a standalone directive with selector [extra-header-slot]',
    ).toBeTruthy();
    expect(
      selectorOf(directive),
      'the extra header slot must be an attribute directive on [extra-header-slot], so a host can project an element carrying that attribute',
    ).toEqual([['', 'extra-header-slot', '']]);
  });

  it('M1 exposes action-align, extra-header-class and extra-header-style as inputs with those aliases', () => {
    const inputs = declaredInputsOf();
    expect(
      inputs['label'],
      'the modal input metadata must be readable, so a missing alias below is the modal and not the harness',
    ).toBe('label');
    expect(
      inputs['action-align'],
      'contracts Public API aliases the actionAlign input as action-align, like the card',
    ).toBe('actionAlign');
    expect(
      inputs['extra-header-class'],
      'contracts Public API aliases the extraHeaderClass input as extra-header-class',
    ).toBe('extraHeaderClass');
    expect(
      inputs['extra-header-style'],
      'contracts Public API aliases the extraHeaderStyle input as extra-header-style',
    ).toBe('extraHeaderStyle');
  });

  it('M1 maps only the four named action align values onto the actions row', async () => {
    const fixture = await openModal();
    for (const alignment of ALIGNMENTS) {
      modalInstance(fixture)['actionAlign'] = alignment.value;
      fixture.detectChanges();
      expect(
        actionsRow().getAttribute('data-align'),
        `the action-align input accepts ${alignment.value}, so the actions row must carry data-align="${alignment.value}"`,
      ).toBe(alignment.value);
      expect(
        compact(winnerOf(actionsRow(), 'justify-content')?.value ?? ''),
        `action-align ${alignment.value} must justify the actions with ${alignment.justify}`,
      ).toBe(alignment.justify);
    }
  });

  it('M1 leaves an unnamed align value without an alignment rule, because the type has four members', async () => {
    const fixture = await openModal();
    modalInstance(fixture)['actionAlign'] = 'middle';
    fixture.detectChanges();
    expect(
      actionsRow().getAttribute('data-align'),
      'the actions row mirrors the resolved action align, so a loose value still reaches the attribute',
    ).toBe('middle');
    expect(
      compact(winnerOf(actionsRow(), 'justify-content')?.value ?? ''),
      'the action align type names only start, center, end and between, so any other value keeps the end position',
    ).toBe('flex-end');
  });
});

describe('dasar-modal overlays input defaults', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M2 leaves actionAlign undefined and both extra header bindings null with no config', async () => {
    const fixture = await openModal();
    const instance = modalInstance(fixture);
    expect(
      instance['actionAlign'],
      'contracts Public API gives actionAlign the fallback default undefined, so no alignment is asserted',
    ).toBeUndefined();
    expect(
      instance['extraHeaderClass'],
      'contracts Public API gives extraHeaderClass the fallback default null',
    ).toBeNull();
    expect(
      instance['extraHeaderStyle'],
      'contracts Public API gives extraHeaderStyle the fallback default null',
    ).toBeNull();
  });

  it('M2 leaves data-align off and keeps the actions at the end with no config', async () => {
    await openModal();
    expect(
      actionsRow().getAttribute('data-align'),
      'an unset actionAlign leaves the data-align attribute absent, unlike an unaligned card',
    ).toBeNull();
    expect(
      compact(winnerOf(actionsRow(), 'justify-content')?.value ?? ''),
      'an absent data-align keeps the current end position of the actions row',
    ).toBe('flex-end');
  });

  for (const alignment of ALIGNMENTS) {
    it(`M3 maps the ${alignment.value} action-align input to data-align and ${alignment.justify}`, async () => {
      const fixture = await openModal();
      modalInstance(fixture)['actionAlign'] = alignment.value;
      fixture.detectChanges();
      expect(
        actionsRow().getAttribute('data-align'),
        `the ${alignment.value} input must reach the actions row as data-align="${alignment.value}"`,
      ).toBe(alignment.value);
      expect(
        compact(winnerOf(actionsRow(), 'justify-content')?.value ?? ''),
        `data-align="${alignment.value}" must justify the actions with ${alignment.justify}`,
      ).toBe(alignment.justify);
    });
  }

  for (const alignment of ALIGNMENTS) {
    it(`M3 maps the ${alignment.value} modal.actionAlign config value to data-align and ${alignment.justify}`, async () => {
      setGlobalModalConfig({ actionAlign: alignment.value });
      await openModal();
      expect(
        actionsRow().getAttribute('data-align'),
        `the modal.actionAlign config key must reach the actions row as data-align="${alignment.value}"`,
      ).toBe(alignment.value);
      expect(
        compact(winnerOf(actionsRow(), 'justify-content')?.value ?? ''),
        `the ${alignment.value} config value must justify the actions with ${alignment.justify}`,
      ).toBe(alignment.justify);
    });
  }
});

describe('dasar-modal overlays input priority', () => {
  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
    document.querySelectorAll('dasar-modal').forEach((element) => element.remove());
  });

  it('M4 lets an explicit action-align of end beat a config actionAlign of start', async () => {
    setGlobalModalConfig({ actionAlign: 'start' });
    const fixture = await openModal();
    modalInstance(fixture)['actionAlign'] = 'end';
    fixture.detectChanges();
    expect(
      actionsRow().getAttribute('data-align'),
      'an explicit input keeps priority over a provider or service config value, which contracts Public API requires',
    ).toBe('end');
    expect(
      compact(winnerOf(actionsRow(), 'justify-content')?.value ?? ''),
      'the explicit end alignment must win over the start config value',
    ).toBe('flex-end');
  });

  it('M4 lets an explicit extra header class and style beat the config values', async () => {
    setGlobalModalConfig({
      extraHeaderClass: 'config-extra-header',
      extraHeaderStyle: { backgroundColor: 'rgb(1, 2, 3)' },
    });
    const fixture = await openModal();
    const instance = modalInstance(fixture);
    instance['extraHeaderClass'] = 'input-extra-header';
    instance['extraHeaderStyle'] = { backgroundColor: 'rgb(4, 5, 6)' };
    fixture.detectChanges();

    const row = document.querySelector('.dasar-modal-extra-header') as HTMLElement | null;
    expect(
      row,
      'a closeable modal must render the .dasar-modal-extra-header row, which carries the extra header bindings',
    ).not.toBeNull();
    expect(
      row!.classList.contains('input-extra-header'),
      `the explicit extra-header-class must apply to the extra header row, whose classes are ${row!.className}`,
    ).toBe(true);
    expect(
      row!.classList.contains('config-extra-header'),
      'the config extraHeaderClass must lose to the explicit input',
    ).toBe(false);
    expect(
      row!.style.backgroundColor,
      'the explicit extra-header-style must apply to the extra header row',
    ).toBe('rgb(4, 5, 6)');
  });
});
