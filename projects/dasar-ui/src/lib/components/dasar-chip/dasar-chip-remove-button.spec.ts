import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChipComponent } from './dasar-chip';

/**
 * Chip structure under A1, contracts sections 8.1 to 8.4.
 *
 * The remove control must leave the main button and become a native `button.chip-close-wrapper`
 * that is a sibling of `dasar-button` inside `dasar-chip`. A native button gives the control a tab
 * stop and the platform key handling for Enter and Space. This environment cannot turn a key press
 * into a click, so the tests below check the machine visible part of that fix: the element is a
 * native button of type `button` in the tab order, and a native click activates it. The key press
 * itself is listed for the browser check.
 */
@Component({
  selector: 'test-chip-remove-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `
    <div class="app-wrapper" (click)="wrapperClicks = wrapperClicks + 1">
      <dasar-chip
        [label]="label()"
        [removable]="removable()"
        [disabled]="disabled()"
        (onClick)="mainClicks.push($event)"
        (onRemove)="removeClicks.push($event)"
      ></dasar-chip>
    </div>
  `,
})
class ChipRemoveHostComponent {
  label = signal<string | undefined>('Test Chip');
  removable = signal(true);
  disabled = signal(false);
  wrapperClicks = 0;
  mainClicks: Event[] = [];
  removeClicks: Event[] = [];
}

/**
 * A close slot is projected statically here, because a content query does not refresh on a later
 * change of the host. The chip decides between the slot and the default icon itself.
 */
@Component({
  selector: 'test-chip-close-slot-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `
    <dasar-chip label="Test Chip" [removable]="true">
      <span chip-close-slot class="app-close-content">Close me</span>
    </dasar-chip>
  `,
})
class ChipCloseSlotHostComponent {}

type ChipFixture = ComponentFixture<ChipRemoveHostComponent>;

const createChip = async (): Promise<ChipFixture> => {
  await TestBed.configureTestingModule({
    imports: [ChipRemoveHostComponent, ChipCloseSlotHostComponent],
  }).compileComponents();
  const fixture = TestBed.createComponent(ChipRemoveHostComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const chipElement = (fixture: ChipFixture): HTMLElement => {
  const chip = (fixture.nativeElement as HTMLElement).querySelector('dasar-chip') as HTMLElement;
  expect(chip, 'the host must render one dasar-chip').not.toBeNull();
  return chip;
};

const mainButtonHost = (fixture: ChipFixture): HTMLElement => {
  const button = chipElement(fixture).querySelector(':scope > dasar-button') as HTMLElement;
  expect(button, 'the chip must keep dasar-button as the main control').not.toBeNull();
  return button;
};

const nativeMainButton = (fixture: ChipFixture): HTMLButtonElement => {
  const button = chipElement(fixture).querySelector(
    'dasar-button .dasar-button-native',
  ) as HTMLButtonElement;
  expect(button, 'the main control must render its native button').not.toBeNull();
  return button;
};

const closeWrapper = (fixture: ChipFixture): HTMLElement => {
  const close = chipElement(fixture).querySelector('.chip-close-wrapper') as HTMLElement;
  expect(close, 'a removable chip must render the .chip-close-wrapper control').not.toBeNull();
  return close;
};

describe('DasarChip remove control structure under A1', () => {
  let fixture: ChipFixture;
  let host: ChipRemoveHostComponent;

  beforeEach(async () => {
    fixture = await createChip();
    host = fixture.componentInstance;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the remove control as a native button that is a direct sibling of dasar-button', () => {
    const chip = chipElement(fixture);
    const close = closeWrapper(fixture);
    expect(
      close.parentElement,
      'the remove control must be a direct child of dasar-chip, not a descendant of dasar-button',
    ).toBe(chip);
    expect(
      chip.querySelector(':scope > button.chip-close-wrapper'),
      'the remove control must be a native button.chip-close-wrapper and a direct child of dasar-chip',
    ).not.toBeNull();
    expect(
      mainButtonHost(fixture).querySelector('.chip-close-wrapper'),
      'the remove control must no longer sit inside the main dasar-button',
    ).toBeNull();
  });

  it('declares type button and no role attribute on the remove control', () => {
    const close = closeWrapper(fixture);
    expect(
      close.getAttribute('type'),
      'the native remove button must declare type="button" so it never submits a form',
    ).toBe('button');
    expect(
      close.getAttribute('role'),
      'the remove control is a native button, so it must not carry a role attribute',
    ).toBeNull();
  });

  it('exposes the remove control as a native button so the platform supplies Enter and Space', () => {
    const close = closeWrapper(fixture);
    expect(
      close.tagName.toLowerCase(),
      'the remove control must be a native button element, and only a native button gets the platform key handling',
    ).toBe('button');
    expect(close.getAttribute('type')).toBe('button');
  });

  it('puts the remove control in the tab order and lets it take focus', () => {
    const close = closeWrapper(fixture);
    expect(
      close.tabIndex,
      'the remove control must be reachable by keyboard, so it must have a tab index of 0 or more',
    ).toBeGreaterThanOrEqual(0);
    close.focus();
    expect(
      document.activeElement,
      'the remove control must take focus, which a span with role="button" and no tab stop cannot do',
    ).toBe(close);
  });

  it('activates the remove control through a native click', () => {
    const close = closeWrapper(fixture);
    close.click();
    fixture.detectChanges();
    expect(
      host.removeClicks.length,
      'a native click on the remove control must emit onRemove once',
    ).toBe(1);
    expect(
      host.wrapperClicks,
      'the click on the remove control must still stop at the chip host',
    ).toBe(0);
  });

  it('keeps the fixed name Remove and the suffix-slot attribute on the close control', () => {
    const close = closeWrapper(fixture);
    expect(close.getAttribute('aria-label'), 'the close control keeps its fixed name').toBe(
      'Remove',
    );
    expect(
      close.hasAttribute('suffix-slot'),
      'the close control keeps its suffix-slot attribute',
    ).toBe(true);
  });

  it('keeps the default close icon and its class', () => {
    const close = closeWrapper(fixture);
    expect(
      close.querySelector('dasar-icon.chip-close-icon'),
      'the default close slot must keep rendering dasar-icon.chip-close-icon',
    ).not.toBeNull();
  });

  it('keeps the chip-close-slot projection inside the close control', async () => {
    const slotFixture = TestBed.createComponent(ChipCloseSlotHostComponent);
    slotFixture.detectChanges();
    await slotFixture.whenStable();
    const close = (slotFixture.nativeElement as HTMLElement).querySelector(
      '.chip-close-wrapper',
    ) as HTMLElement;
    expect(close, 'a removable chip must render the close control').not.toBeNull();
    expect(
      close.querySelector('.app-close-content'),
      'the chip-close-slot content must keep projecting into the close control',
    ).not.toBeNull();
    expect(close.getAttribute('aria-label')).toBe('Remove');
  });

  it('renders no remove control when the chip is not removable', async () => {
    host.removable.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      chipElement(fixture).querySelector('.chip-close-wrapper'),
      'a chip that is not removable must render no close control',
    ).toBeNull();
  });

  it('disables the remove control together with the chip so it leaves the tab order', async () => {
    host.disabled.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const close = closeWrapper(fixture) as HTMLButtonElement;
    expect(
      close.disabled,
      'a disabled chip must disable the remove button so it is inert and out of the tab order',
    ).toBe(true);
    expect(
      close.hasAttribute('disabled'),
      'the disabled remove button must carry the native disabled attribute',
    ).toBe(true);
  });
});

describe('DasarChip click and remove behaviour, contracts section 8.3', () => {
  let fixture: ChipFixture;
  let host: ChipRemoveHostComponent;

  beforeEach(async () => {
    fixture = await createChip();
    host = fixture.componentInstance;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('removes without firing the main click', () => {
    const close = closeWrapper(fixture);
    close.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.removeClicks.length, 'a click on the remove control must emit onRemove once').toBe(
      1,
    );
    expect(
      host.mainClicks.length,
      'removing must never fire the main click, and the new sibling button leaves the main button out of the path',
    ).toBe(0);
  });

  it('fires the main click once from the main button and never onRemove', () => {
    const native = nativeMainButton(fixture);
    native.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.mainClicks.length, 'a click on the main button must emit onClick once').toBe(1);
    expect(host.removeClicks.length, 'the main click must never emit onRemove').toBe(0);
    expect(host.wrapperClicks, 'the click must stop at the chip host').toBe(0);
  });

  it('stops the click at the chip host for both controls', () => {
    const native = nativeMainButton(fixture);
    native.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    closeWrapper(fixture).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(
      host.wrapperClicks,
      'every click inside the chip must stop at the chip host, as the host listener does today',
    ).toBe(0);
  });

  it('emits nothing from a disabled chip', async () => {
    host.disabled.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const native = nativeMainButton(fixture);
    native.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    closeWrapper(fixture).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.mainClicks.length, 'a disabled chip must not emit onClick').toBe(0);
    expect(host.removeClicks.length, 'a disabled chip must not emit onRemove').toBe(0);
  });
});
