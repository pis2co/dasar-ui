import { Component, Provider, reflectComponentType } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChip, DasarChipComponent } from './dasar-chip';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';

/**
 * Chip additions from contracts section 2.4, plus guards for the chip surface that must keep
 * working.
 *
 * A missing input or config key cannot be reached from a test template, because an unknown binding
 * is a compile error, so every new name goes through `setInput` after a check that the component
 * declares it. The component is the fixture root, so no host binding can overwrite an input.
 */
type Fixture = ComponentFixture<DasarChip>;

@Component({
  selector: 'test-chip-label-slot-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `
    <dasar-chip>
      <span chip-label-slot class="app-label-slot">Slot label</span>
    </dasar-chip>
  `,
})
class ChipLabelSlotHostComponent {}

@Component({
  selector: 'test-chip-projection-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `
    <dasar-chip>
      <span class="app-projected-label">Projected label</span>
    </dasar-chip>
  `,
})
class ChipProjectionHostComponent {}

const chipInputNames = (): string[] =>
  (reflectComponentType(DasarChip)?.inputs ?? []).map((entry) => entry.templateName);

const configure = async (providers: Provider[] = []): Promise<void> => {
  await TestBed.configureTestingModule({
    imports: [DasarChip, ChipLabelSlotHostComponent, ChipProjectionHostComponent],
    providers,
  }).compileComponents();
};

const setChipInput = (fixture: Fixture, name: string, value: unknown): void => {
  expect(
    chipInputNames(),
    `dasar-chip must declare the "${name}" input required by contracts section 2.4`,
  ).toContain(name);
  fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
};

const createChip = async (inputs: Record<string, unknown> = {}): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DasarChip);
  for (const [name, value] of Object.entries(inputs)) {
    setChipInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const chipElement = (fixture: Fixture): HTMLElement => fixture.nativeElement as HTMLElement;

const innerContent = (fixture: Fixture): HTMLElement => {
  const element = chipElement(fixture).querySelector('.chip-inner-content') as HTMLElement;
  expect(element, 'the chip must keep its .chip-inner-content element').not.toBeNull();
  return element;
};

const labelWrapper = (fixture: Fixture): HTMLElement => {
  const element = chipElement(fixture).querySelector('.chip-label-wrapper') as HTMLElement;
  expect(element, 'the chip must keep its .chip-label-wrapper element').not.toBeNull();
  return element;
};

const closeWrapper = (fixture: Fixture): HTMLElement => {
  const element = chipElement(fixture).querySelector('.chip-close-wrapper') as HTMLElement;
  expect(element, 'a removable chip must render the .chip-close-wrapper control').not.toBeNull();
  return element;
};

const nativeMainButton = (fixture: Fixture): HTMLButtonElement => {
  const element = chipElement(fixture).querySelector(
    'dasar-button .dasar-button-native',
  ) as HTMLButtonElement;
  expect(element, 'the main control must render its native button').not.toBeNull();
  return element;
};

const buttonHost = (fixture: Fixture): HTMLElement => {
  const element = chipElement(fixture).querySelector('dasar-button') as HTMLElement;
  expect(element, 'the chip must keep dasar-button as the main control').not.toBeNull();
  return element;
};

const chipConfigProviders = (chipConfig: Record<string, unknown>): Provider[] => [
  { provide: DASAR_THEME_PROVIDER, useValue: { componentConfig: { chip: chipConfig } } },
];

const styleValue = (element: HTMLElement, property: string): string =>
  (element.style.getPropertyValue(property) || '').replace(/\s/g, '');

describe('DasarChip new inputs, contracts section 2.4', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('applies content-fluid as the fluid class on .chip-inner-content', async () => {
    fixture = await createChip();
    expect(innerContent(fixture).classList).not.toContain('fluid');
    setChipInput(fixture, 'content-fluid', true);
    expect(
      innerContent(fixture).classList,
      'content-fluid must add the fluid class to .chip-inner-content',
    ).toContain('fluid');
    setChipInput(fixture, 'content-fluid', false);
    expect(innerContent(fixture).classList).not.toContain('fluid');
  });

  it('applies icon-class to the chip icon', async () => {
    fixture = await createChip({ 'icon-name': 'check' });
    setChipInput(fixture, 'icon-class', 'app-icon');
    const icon = innerContent(fixture).querySelector('dasar-icon.chip-icon') as HTMLElement;
    expect(icon, 'the chip must render dasar-icon.chip-icon when icon-name is set').not.toBeNull();
    expect(
      icon.classList,
      'icon-class must be applied as a class on dasar-icon.chip-icon',
    ).toContain('app-icon');
  });

  it('applies icon-style to the chip icon', async () => {
    fixture = await createChip({ 'icon-name': 'check' });
    setChipInput(fixture, 'icon-style', { color: 'rgb(255, 0, 0)' });
    const icon = innerContent(fixture).querySelector('dasar-icon.chip-icon') as HTMLElement;
    expect(
      styleValue(icon, 'color'),
      'icon-style must be applied as an inline style on dasar-icon.chip-icon',
    ).toBe('rgb(255,0,0)');
  });

  it('applies close-class and close-style to the remove control', async () => {
    fixture = await createChip({ removable: true });
    setChipInput(fixture, 'close-class', 'app-close');
    setChipInput(fixture, 'close-style', { color: 'rgb(0, 0, 255)' });
    const close = closeWrapper(fixture);
    expect(
      close.classList,
      'close-class must be applied as a class on the remove control',
    ).toContain('app-close');
    expect(
      styleValue(close, 'color'),
      'close-style must be applied as an inline style on the remove control',
    ).toBe('rgb(0,0,255)');
  });
});

describe('DasarChip new config keys, contracts sections 2.4 and 14', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('reads contentFluid from the chip config', async () => {
    await configure(chipConfigProviders({ contentFluid: true }));
    const fixture = await createChip();
    expect(
      innerContent(fixture).classList,
      'the chip config key contentFluid must add the fluid class to .chip-inner-content',
    ).toContain('fluid');
  });

  it('reads iconClass and iconStyle from the chip config', async () => {
    await configure(
      chipConfigProviders({
        iconName: 'check',
        iconClass: 'cfg-icon',
        iconStyle: { color: 'rgb(1, 2, 3)' },
      }),
    );
    const fixture = await createChip();
    const icon = innerContent(fixture).querySelector('dasar-icon.chip-icon') as HTMLElement;
    expect(icon, 'a config iconName must render dasar-icon.chip-icon').not.toBeNull();
    expect(icon.classList, 'the chip config key iconClass must reach the chip icon').toContain(
      'cfg-icon',
    );
    expect(
      styleValue(icon, 'color'),
      'the chip config key iconStyle must reach the chip icon',
    ).toBe('rgb(1,2,3)');
  });

  it('reads closeClass and closeStyle from the chip config', async () => {
    await configure(
      chipConfigProviders({
        removable: true,
        closeClass: 'cfg-close',
        closeStyle: { color: 'rgb(4, 5, 6)' },
      }),
    );
    const fixture = await createChip();
    const close = closeWrapper(fixture);
    expect(
      close.classList,
      'the chip config key closeClass must reach the remove control',
    ).toContain('cfg-close');
    expect(
      styleValue(close, 'color'),
      'the chip config key closeStyle must reach the remove control',
    ).toBe('rgb(4,5,6)');
  });

  it('lets an explicit input win over the config value', async () => {
    await configure(chipConfigProviders({ contentFluid: true }));
    const fixture = await createChip();
    expect(
      innerContent(fixture).classList,
      'the config value must reach the chip before an input is set',
    ).toContain('fluid');
    setChipInput(fixture, 'content-fluid', false);
    expect(
      innerContent(fixture).classList,
      'an explicit content-fluid input must win over the chip config value',
    ).not.toContain('fluid');
    setChipInput(fixture, 'content-fluid', true);
    expect(
      innerContent(fixture).classList,
      'an explicit content-fluid input must win over the false default as well',
    ).toContain('fluid');
  });
});

describe('DasarChip forwarded attributes on the main native button, contracts section 2.4', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  const forwarded: Array<[string, unknown, string]> = [
    ['aria-label', 'Chip action', 'Chip action'],
    ['aria-labelledby', 'chip-heading', 'chip-heading'],
    ['aria-describedby', 'chip-help', 'chip-help'],
    ['aria-expanded', true, 'true'],
    ['aria-controls', 'chip-panel', 'chip-panel'],
    ['aria-haspopup', 'menu', 'menu'],
    ['aria-current', 'page', 'page'],
  ];

  it('forwards every aria attribute named in the contracts to the main native button', async () => {
    fixture = await createChip();
    const missing: string[] = [];
    for (const [name, value, expected] of forwarded) {
      setChipInput(fixture, name, value);
      const actual = nativeMainButton(fixture).getAttribute(name);
      if (actual !== expected) {
        missing.push(
          `${name} expected ${JSON.stringify(expected)} but the native button has ${JSON.stringify(actual)}`,
        );
      }
    }
    expect(
      missing,
      'the chip must accept the aria attributes of contracts section 2.4 and pass them to dasar-button, which forwards them to the native button',
    ).toEqual([]);
    setChipInput(fixture, 'aria-label', undefined);
    expect(
      nativeMainButton(fixture).getAttribute('aria-label'),
      'an undefined aria-label must leave no empty aria-label on the native button',
    ).toBeNull();
  });
});

describe('DasarChip surface guards', () => {
  let fixture: Fixture;

  beforeEach(async () => {
    await configure();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('keeps the appearance passthrough to the main native button', async () => {
    fixture = await createChip();
    expect(nativeMainButton(fixture).classList).not.toContain('outline');
    setChipInput(fixture, 'appearance', 'outline');
    expect(nativeMainButton(fixture).classList).toContain('outline');
    setChipInput(fixture, 'appearance', 'subtle');
    expect(nativeMainButton(fixture).classList).toContain('subtle');
    expect(nativeMainButton(fixture).classList).not.toContain('outline');
  });

  it('keeps the variant passthrough to the main native button', async () => {
    fixture = await createChip();
    expect(nativeMainButton(fixture).classList).toContain('primary');
    setChipInput(fixture, 'variant', 'danger');
    expect(nativeMainButton(fixture).classList).toContain('danger');
    expect(nativeMainButton(fixture).classList).not.toContain('primary');
    setChipInput(fixture, 'variant', 'secondary');
    expect(nativeMainButton(fixture).classList).toContain('secondary');
    expect(nativeMainButton(fixture).classList).not.toContain('danger');
  });

  it('keeps the radius passthrough to the main native button', async () => {
    fixture = await createChip();
    expect(nativeMainButton(fixture).classList).toContain('radius-sm');
    setChipInput(fixture, 'radius', 'lg');
    expect(nativeMainButton(fixture).classList).toContain('radius-lg');
  });

  it('keeps the size passthrough to the main native button', async () => {
    fixture = await createChip();
    expect(nativeMainButton(fixture).classList).toContain('size-sm');
    setChipInput(fixture, 'size', 'md');
    expect(nativeMainButton(fixture).classList).toContain('size-md');
  });

  it('keeps the fluid passthrough to the main native button', async () => {
    fixture = await createChip();
    expect(nativeMainButton(fixture).classList).not.toContain('fluid');
    setChipInput(fixture, 'fluid', true);
    expect(nativeMainButton(fixture).classList).toContain('fluid');
  });

  it('keeps the disabled passthrough to the main native button', async () => {
    fixture = await createChip();
    expect(nativeMainButton(fixture).disabled).toBe(false);
    setChipInput(fixture, 'disabled', true);
    expect(
      nativeMainButton(fixture).disabled,
      'a disabled chip must keep disabling the main native button',
    ).toBe(true);
  });

  it('keeps the icon slot rendering inside .chip-inner-content', async () => {
    fixture = await createChip({ 'icon-name': 'check' });
    expect(
      innerContent(fixture).querySelector('dasar-icon.chip-icon'),
      'the icon-name input must keep rendering dasar-icon.chip-icon inside .chip-inner-content',
    ).not.toBeNull();
  });

  it('keeps the label input rendering inside .chip-label-wrapper', async () => {
    fixture = await createChip({ label: 'Guard label' });
    expect(labelWrapper(fixture).textContent?.trim()).toBe('Guard label');
  });

  it('keeps the chip-label-slot projection inside .chip-label-wrapper', async () => {
    const slotFixture = TestBed.createComponent(ChipLabelSlotHostComponent);
    slotFixture.detectChanges();
    await slotFixture.whenStable();
    const wrapper = (slotFixture.nativeElement as HTMLElement).querySelector(
      '.chip-label-wrapper',
    ) as HTMLElement;
    expect(wrapper, 'the chip must keep its .chip-label-wrapper element').not.toBeNull();
    expect(
      wrapper.querySelector('.app-label-slot'),
      'the chip-label-slot content must keep projecting inside .chip-label-wrapper',
    ).not.toBeNull();
  });

  it('keeps the default projection inside .chip-label-wrapper', async () => {
    const projectionFixture = TestBed.createComponent(ChipProjectionHostComponent);
    projectionFixture.detectChanges();
    await projectionFixture.whenStable();
    const wrapper = (projectionFixture.nativeElement as HTMLElement).querySelector(
      '.chip-label-wrapper',
    ) as HTMLElement;
    expect(wrapper, 'the chip must keep its .chip-label-wrapper element').not.toBeNull();
    expect(
      wrapper.querySelector('.app-projected-label'),
      'content without a slot directive must keep projecting inside .chip-label-wrapper',
    ).not.toBeNull();
  });

  it('keeps container-class and container-style on the main control', async () => {
    fixture = await createChip();
    setChipInput(fixture, 'container-class', 'app-container');
    setChipInput(fixture, 'container-style', { color: 'rgb(7, 8, 9)' });
    const element = buttonHost(fixture);
    expect(element.classList, 'container-class must stay on dasar-button').toContain(
      'app-container',
    );
    expect(
      styleValue(element, 'color'),
      'container-style must stay on dasar-button as an inline style',
    ).toBe('rgb(7,8,9)');
  });

  it('keeps content-class and content-style on .chip-inner-content', async () => {
    fixture = await createChip();
    setChipInput(fixture, 'content-class', 'app-content');
    setChipInput(fixture, 'content-style', { color: 'rgb(10, 11, 12)' });
    const content = innerContent(fixture);
    expect(content.classList, 'content-class must stay on .chip-inner-content').toContain(
      'app-content',
    );
    expect(
      styleValue(content, 'color'),
      'content-style must stay on .chip-inner-content as an inline style',
    ).toBe('rgb(10,11,12)');
  });

  it('keeps label-class and label-style on .chip-label-wrapper', async () => {
    fixture = await createChip();
    setChipInput(fixture, 'label-class', 'app-label');
    setChipInput(fixture, 'label-style', { color: 'rgb(13, 14, 15)' });
    const label = labelWrapper(fixture);
    expect(label.classList, 'label-class must stay on .chip-label-wrapper').toContain('app-label');
    expect(
      styleValue(label, 'color'),
      'label-style must stay on .chip-label-wrapper as an inline style',
    ).toBe('rgb(13,14,15)');
  });
});
