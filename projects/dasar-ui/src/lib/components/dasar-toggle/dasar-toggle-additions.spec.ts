import { Component, Provider, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, NgModel } from '@angular/forms';
import { DasarToggle } from './dasar-toggle';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { toggleMap } from '../../services/theme.service';

/**
 * Additions and guards for `dasar-toggle`, from the approved actions contracts.
 *
 * A missing input must be reached without a template binding, because a template binding to an
 * undeclared input is a compile error and one compile error stops every spec in the library.
 * `setInput` takes the template name, so `host-class` reaches the `hostClass` property.
 */
type ToggleFixture = ComponentFixture<DasarToggle>;

const setToggleInput = (fixture: ToggleFixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(
      `DasarToggle declares no "${name}" input, which the approved toggle additions require: ${String(
        error,
      )}`,
    );
  }
};

const createToggle = async (
  inputs: Record<string, unknown> = {},
  providers: Provider[] = [],
): Promise<ToggleFixture> => {
  await TestBed.configureTestingModule({ imports: [DasarToggle], providers }).compileComponents();
  const fixture = TestBed.createComponent(DasarToggle);
  for (const [name, value] of Object.entries(inputs)) {
    setToggleInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const toggleHost = (fixture: ToggleFixture): HTMLElement => fixture.nativeElement as HTMLElement;

const nativeButton = (fixture: ToggleFixture): HTMLButtonElement => {
  const button = toggleHost(fixture).querySelector('button.dasar-toggle-native');
  expect(button, 'the toggle must render one native button').not.toBeNull();
  return button as HTMLButtonElement;
};

const toggleContent = (fixture: ToggleFixture): HTMLElement | null =>
  toggleHost(fixture).querySelector('.dasar-toggle-content');

const themeProvider = (toggleConfig: Record<string, unknown>): Provider => ({
  provide: DASAR_THEME_PROVIDER,
  useValue: { componentConfig: { toggle: toggleConfig } } as any,
});

@Component({
  standalone: true,
  imports: [DasarToggle, FormsModule],
  template: `<dasar-toggle [(ngModel)]="value" [disabled]="disabled" #model="ngModel"
    >Toggle Text</dasar-toggle
  >`,
})
class ToggleFormsHost {
  value = false;
  disabled = false;
  @ViewChild('model') model?: NgModel;
}

describe('DasarToggle forwarded accessibility attributes', () => {
  const FORWARDED: { name: string; property: string; value: unknown; rendered: string }[] = [
    { name: 'aria-labelledby', property: 'aria-labelledby', value: 'name-id', rendered: 'name-id' },
    {
      name: 'aria-describedby',
      property: 'aria-describedby',
      value: 'help-id',
      rendered: 'help-id',
    },
    { name: 'aria-expanded', property: 'aria-expanded', value: true, rendered: 'true' },
    { name: 'aria-controls', property: 'aria-controls', value: 'panel-id', rendered: 'panel-id' },
    { name: 'aria-haspopup', property: 'aria-haspopup', value: 'menu', rendered: 'menu' },
    { name: 'aria-current', property: 'aria-current', value: 'page', rendered: 'page' },
  ];

  for (const attribute of FORWARDED) {
    it(`forwards ${attribute.name} to the native button`, async () => {
      const fixture = await createToggle({ [attribute.name]: attribute.value });
      expect(
        nativeButton(fixture).getAttribute(attribute.property),
        `${attribute.name} must reach the focusable native button`,
      ).toBe(attribute.rendered);
    });
  }

  it('renders none of the optional attributes when they are unset', async () => {
    const fixture = await createToggle();
    const button = nativeButton(fixture);
    for (const property of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
      expect(button.getAttribute(property)).toBeNull();
    }
    for (const property of ['aria-expanded', 'aria-haspopup', 'aria-current']) {
      expect(button.getAttribute(property)).toBeNull();
    }
  });

  it('removes a forwarded attribute again when its input is cleared', async () => {
    const fixture = await createToggle({ 'aria-controls': 'panel-id' });
    setToggleInput(fixture, 'aria-controls', undefined);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(nativeButton(fixture).getAttribute('aria-controls')).toBeNull();
  });
});

describe('DasarToggle selection, forms and primitive attributes that must keep working', () => {
  it('keeps aria-pressed, tabindex and the selected state from the toggle primitive', async () => {
    const fixture = await createToggle();
    const button = nativeButton(fixture);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.getAttribute('tabindex')).toBe('0');
    expect(button.hasAttribute('data-selected')).toBe(false);

    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.hasAttribute('data-selected')).toBe(true);
    expect(button.classList.contains('selected')).toBe(true);
    expect(fixture.componentInstance.selected).toBe(true);
  });

  it('keeps the disabled attribute and the primitive disabled state', async () => {
    const fixture = await createToggle({ disabled: true });
    const button = nativeButton(fixture);
    expect(button.disabled).toBe(true);
    expect(button.hasAttribute('data-disabled')).toBe(true);
    expect(toggleHost(fixture).classList.contains('disabled')).toBe(true);
  });

  it('keeps the ngModel value, the write path and the touched state', async () => {
    await TestBed.configureTestingModule({ imports: [ToggleFormsHost] }).compileComponents();
    const fixture = TestBed.createComponent(ToggleFormsHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    host.value = true;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.model?.control?.touched).toBe(false);

    const button = fixture.nativeElement.querySelector(
      'button.dasar-toggle-native',
    ) as HTMLButtonElement;
    expect(
      button.hasAttribute('data-selected'),
      'the model value must reach the toggle primitive',
    ).toBe(true);

    button.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(
      fixture.componentInstance.model?.control?.touched,
      'blur must mark the control touched',
    ).toBe(true);
  });

  it('keeps the native type and the disabled write path of the value accessor', async () => {
    const fixture = await createToggle();
    expect(nativeButton(fixture).getAttribute('type')).toBe('button');

    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(nativeButton(fixture).disabled).toBe(true);
  });
});

describe('DasarToggle theme map additions', () => {
  const REQUIRED: { key: string; variable: string }[] = [
    { key: 'successHoverBg', variable: '--dasar-toggle-success-hover-bg' },
    { key: 'successHoverBorder', variable: '--dasar-toggle-success-hover-border' },
    { key: 'warningHoverBg', variable: '--dasar-toggle-warning-hover-bg' },
    { key: 'warningHoverBorder', variable: '--dasar-toggle-warning-hover-border' },
    { key: 'dangerHoverBg', variable: '--dasar-toggle-danger-hover-bg' },
    { key: 'dangerHoverBorder', variable: '--dasar-toggle-danger-hover-border' },
    { key: 'secondaryHoverBorder', variable: '--dasar-toggle-secondary-hover-border' },
  ];

  for (const { key, variable } of REQUIRED) {
    it(`maps the toggle theme key ${key} to ${variable}`, () => {
      const map = toggleMap as Record<string, string>;
      expect(
        map[key],
        `toggleMap has no ${key} key, so ${variable} can never be set from the theme`,
      ).toBe(variable);
    });
  }

  it('keeps the disabled opacity key it already has', () => {
    const map = toggleMap as Record<string, string>;
    expect(map['disabledOpacity']).toBe('--dasar-toggle-disabled-opacity');
  });
});
