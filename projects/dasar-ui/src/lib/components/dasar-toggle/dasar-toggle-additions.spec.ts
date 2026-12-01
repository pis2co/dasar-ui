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

describe('DasarToggle host-class and host-style', () => {
  it('adds the host-class names to the host element and keeps the dasar-toggle class', async () => {
    const fixture = await createToggle({ 'host-class': 'app-one app-two' });
    const host = toggleHost(fixture);
    expect(host.classList.contains('dasar-toggle')).toBe(true);
    expect(host.classList.contains('app-one')).toBe(true);
    expect(host.classList.contains('app-two')).toBe(true);
  });

  it('keeps the full-width and disabled host classes when host-class is set', async () => {
    const fixture = await createToggle({
      'host-class': 'app-one',
      fullWidth: true,
      disabled: true,
    });
    const host = toggleHost(fixture);
    expect(host.classList.contains('full-width')).toBe(true);
    expect(host.classList.contains('disabled')).toBe(true);
    expect(host.classList.contains('dasar-toggle')).toBe(true);
    expect(host.classList.contains('app-one')).toBe(true);
  });

  it('applies the host-style declarations to the host element', async () => {
    const fixture = await createToggle({ 'host-style': { 'outline-offset': '3px' } });
    expect(toggleHost(fixture).style.getPropertyValue('outline-offset')).toBe('3px');
  });

  it('keeps a class the application writes on the host', async () => {
    @Component({
      standalone: true,
      imports: [DasarToggle],
      template: `<dasar-toggle class="app-owned">Toggle Text</dasar-toggle>`,
    })
    class AppClassHost {}

    await TestBed.configureTestingModule({ imports: [AppClassHost] }).compileComponents();
    const fixture = TestBed.createComponent(AppClassHost);
    fixture.detectChanges();
    const host = fixture.nativeElement.querySelector('dasar-toggle') as HTMLElement;
    expect(host.classList.contains('app-owned')).toBe(true);
    expect(host.classList.contains('dasar-toggle')).toBe(true);
  });
});

describe('DasarToggle toggle-fluid', () => {
  it('adds the fluid class to the native button when toggle-fluid is set', async () => {
    const fixture = await createToggle({ 'toggle-fluid': true });
    expect(nativeButton(fixture).classList.contains('fluid')).toBe(true);
  });

  it('adds no fluid class to the host element', async () => {
    const fixture = await createToggle({ 'toggle-fluid': true });
    expect(toggleHost(fixture).classList.contains('fluid')).toBe(false);
  });

  it('adds no fluid class by default', async () => {
    const fixture = await createToggle();
    expect(nativeButton(fixture).classList.contains('fluid')).toBe(false);
  });

  it('removes the fluid class again when toggle-fluid goes back to false', async () => {
    const fixture = await createToggle({ 'toggle-fluid': true });
    setToggleInput(fixture, 'toggle-fluid', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(nativeButton(fixture).classList.contains('fluid')).toBe(false);
  });
});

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

describe('DasarToggle new component config keys', () => {
  it('reads hostClass from the provider component config', async () => {
    const fixture = await createToggle({}, [themeProvider({ hostClass: 'from-provider-config' })]);
    expect(toggleHost(fixture).classList.contains('from-provider-config')).toBe(true);
  });

  it('reads hostStyle from the provider component config', async () => {
    const fixture = await createToggle({}, [
      themeProvider({ hostStyle: { 'outline-offset': '4px' } }),
    ]);
    expect(toggleHost(fixture).style.getPropertyValue('outline-offset')).toBe('4px');
  });

  it('reads toggleFluid from the provider component config', async () => {
    const fixture = await createToggle({}, [themeProvider({ toggleFluid: true })]);
    expect(nativeButton(fixture).classList.contains('fluid')).toBe(true);
  });

  it('gives the host-class input priority over the config key', async () => {
    const fixture = await createToggle({ 'host-class': 'from-input' }, [
      themeProvider({ hostClass: 'from-provider-config' }),
    ]);
    const host = toggleHost(fixture);
    expect(host.classList.contains('from-input')).toBe(true);
    expect(host.classList.contains('from-provider-config')).toBe(false);
  });

  it('gives the host-style input priority over the config key', async () => {
    const fixture = await createToggle({ 'host-style': { 'outline-offset': '5px' } }, [
      themeProvider({ hostStyle: { 'outline-offset': '4px' } }),
    ]);
    expect(toggleHost(fixture).style.getPropertyValue('outline-offset')).toBe('5px');
  });

  it('gives the toggle-fluid input priority over the config key', async () => {
    const fixture = await createToggle({ 'toggle-fluid': false }, [
      themeProvider({ toggleFluid: true }),
    ]);
    expect(nativeButton(fixture).classList.contains('fluid')).toBe(false);
  });

  it('keeps the current priority of an explicit input over the config key', async () => {
    const fixture = await createToggle({ size: 'lg' }, [themeProvider({ size: 'sm' })]);
    expect(nativeButton(fixture).classList.contains('size-lg')).toBe(true);
    expect(nativeButton(fixture).classList.contains('size-sm')).toBe(false);
  });
});

describe('DasarToggle content element', () => {
  it('renders the dasar-toggle-content element inside the native button', async () => {
    const fixture = await createToggle();
    const content = toggleContent(fixture);
    expect(content, 'the toggle must render a .dasar-toggle-content element').not.toBeNull();
    expect(content!.parentElement, 'the content element must sit inside the native button').toBe(
      nativeButton(fixture),
    );
  });

  it('holds the projected content in the content element', async () => {
    const fixture = await createToggle();
    const content = toggleContent(fixture);
    expect(content, 'the toggle must render a .dasar-toggle-content element').not.toBeNull();
    expect(content!.textContent?.trim()).toBe('');
    expect(toggleHost(fixture).querySelectorAll('.dasar-toggle-content').length).toBe(1);
    expect(toggleHost(fixture).querySelectorAll('button.dasar-toggle-native').length).toBe(1);
  });

  it('keeps the projected content and one native button when content is projected', async () => {
    @Component({
      standalone: true,
      imports: [DasarToggle],
      template: `<dasar-toggle><span class="app-label">Toggle Text</span></dasar-toggle>`,
    })
    class ProjectedHost {}

    await TestBed.configureTestingModule({ imports: [ProjectedHost] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const content = host.querySelector('.dasar-toggle-content');
    expect(content, 'the toggle must render a .dasar-toggle-content element').not.toBeNull();
    expect(content!.querySelectorAll('.app-label').length).toBe(1);
    expect(host.querySelectorAll('button.dasar-toggle-native').length).toBe(1);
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
    { key: 'focusRing', variable: '--dasar-toggle-focus-ring' },
    { key: 'targetMin', variable: '--dasar-toggle-target-min' },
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
