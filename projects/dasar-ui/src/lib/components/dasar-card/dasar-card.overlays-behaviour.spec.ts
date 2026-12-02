import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarCardComponent } from './dasar-card';

/**
 * Card 8 of the card test list in CONTRACTS.md, the behaviour that must not
 * change. The action alignment rules are read from the style text Angular adds
 * while a card renders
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
    <dasar-card
      [label]="label()"
      [closable]="closable()"
      [action-align]="align()"
      (onClose)="closes = closes + 1"
    >
      @if (withExtra()) {
        <span extra-header-slot class="probe-extra">Extra</span>
      }
      <button action-slot class="probe-action-one">One</button>
      <button action-slot class="probe-action-two">Two</button>
    </dasar-card>
  `,
})
class CardBehaviourHost {
  label = signal<string | undefined>('Label');
  closable = signal(false);
  align = signal<'start' | 'center' | 'end' | 'between' | undefined>(undefined);
  withExtra = signal(false);
  closes = 0;
}

const createHost = async <T>(host: new () => T): Promise<ComponentFixture<T>> => {
  await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

/** A signal change needs one more pass for the content query to reach the template */
const settle = async <T>(fixture: ComponentFixture<T>): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `
    <dasar-card label="Label">
      <span header-slot class="probe-header">Header</span>
      <span caption-slot class="probe-caption">Caption</span>
    </dasar-card>
  `,
})
class CardHeaderHost {}

describe('DasarCard overlays behaviour guards', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-dasar-design');
    TestBed.resetTestingModule();
  });

  it('K8 leaves an unset action align at the stretching default', async () => {
    const fixture = await createHost(CardBehaviourHost);
    const actions = fixture.nativeElement.querySelector('.dasar-card-actions') as HTMLElement;
    expect(actions, 'two action slots must render the actions element').not.toBeNull();
    expect(
      actions.hasAttribute('data-align'),
      'an unset action align leaves the attribute off, so the natural end default applies',
    ).toBe(false);
    const found = rules();
    const children = ruleWithSelector(found, '.dasar-card-actions > *');
    expect(
      declarations(children).get('flex'),
      'an unaligned card keeps stretching its actions, which an aligned card must not',
    ).toBe('1');
  });

  const ALIGNMENTS: { value: 'start' | 'center' | 'end' | 'between'; justify: string }[] = [
    { value: 'start', justify: 'flex-start' },
    { value: 'center', justify: 'center' },
    { value: 'end', justify: 'flex-end' },
    { value: 'between', justify: 'space-between' },
  ];

  for (const { value, justify } of ALIGNMENTS) {
    it(`K8 keeps the ${value} action align on the data attribute and the justification`, async () => {
      const fixture = await createHost(CardBehaviourHost);
      fixture.componentInstance.align.set(value);
      await settle(fixture);
      const actions = fixture.nativeElement.querySelector('.dasar-card-actions') as HTMLElement;
      expect(
        actions.getAttribute('data-align'),
        `the ${value} action align must reach the actions element`,
      ).toBe(value);
      const rule = rules().find(
        (candidate) =>
          candidate.selector.startsWith('.dasar-card-actions[data-align') &&
          candidate.selector.includes(value),
      );
      expect(rule, `the card styles must ship the ${value} justification rule`).toBeTruthy();
      expect(
        declarations(rule as Rule).get('justify-content'),
        `the ${value} action align must lay out as ${justify}`,
      ).toBe(justify);
      const natural = rules().find(
        (candidate) =>
          candidate.selector === '.dasar-card-actions[data-align] > :not(div[action-slot])',
      );
      expect(
        natural && declarations(natural).get('flex'),
        'an aligned card keeps natural action widths so the justification has free space',
      ).toBe('0 1 auto');
    });
  }

  it('K8 keeps the header slot ahead of the label and the caption in the header', async () => {
    const fixture = await createHost(CardHeaderHost);
    const content = fixture.nativeElement.querySelector(
      '.dasar-card-header-content',
    ) as HTMLElement;
    expect(
      content.querySelector('.probe-header')?.textContent,
      'a supplied header slot keeps precedence over the label',
    ).toBe('Header');
    expect(
      content.querySelector('.dasar-card-title'),
      'the label must not render next to a supplied header slot',
    ).toBeNull();
    expect(
      content.querySelector('.dasar-card-caption .probe-caption')?.textContent,
      'the caption slot keeps projecting into the caption element',
    ).toBe('Caption');
  });

  it('K8 keeps an extra only header without a close', async () => {
    const fixture = await createHost(CardBehaviourHost);
    fixture.componentInstance.label.set(undefined);
    fixture.componentInstance.withExtra.set(true);
    await settle(fixture);
    const card = fixture.nativeElement.querySelector('dasar-card') as HTMLElement;
    expect(
      card.querySelector('.dasar-card-header'),
      'an extra header slot alone keeps the header element',
    ).not.toBeNull();
    const extra = card.querySelector('.dasar-card-extra-header') as HTMLElement;
    expect(extra.querySelector('.probe-extra'), 'the extra content keeps its row').not.toBeNull();
    expect(
      card.querySelector('.dasar-card-close'),
      'a card without closable keeps no close button',
    ).toBeNull();
    expect(
      card.querySelector('.dasar-card-title'),
      'a card without a label keeps no title element',
    ).toBeNull();
  });

  it('K8 keeps the close click behaviour and the closable default', async () => {
    const fixture = await createHost(CardBehaviourHost);
    const host = fixture.componentInstance;
    expect(
      fixture.nativeElement.querySelector('.dasar-card-close'),
      'closable defaults to false, so a plain card keeps no close button',
    ).toBeNull();

    host.closable.set(true);
    await settle(fixture);
    const native = fixture.nativeElement.querySelector(
      '.dasar-card-close .dasar-button-native',
    ) as HTMLButtonElement;
    expect(native, 'a closable card must render the built in close button').not.toBeNull();
    expect(native.getAttribute('aria-label'), 'the close button keeps its label').toBe('Close');
    native.click();
    fixture.detectChanges();
    expect(host.closes, 'one close click must emit onClose once').toBe(1);
    expect(
      fixture.nativeElement.querySelector('.dasar-card-close .dasar-button-native'),
      'the click must leave the close button in place, the app owns the removal',
    ).not.toBeNull();
  });
});
