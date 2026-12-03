import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton } from './dasar-button';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Contracts section 2.1 (A4, DR-47): six attributes are forwarded to the native
 * button, and none of them has a component config key because a name is content
 * and not a theme default. Contracts section 3.1 and section 0a add the theme keys
 * `focusRing` and `targetMin` to `DasarThemeButton`.
 *
 * A new input cannot appear in a test template, because a missing input in a
 * template is a compile error that stops every spec. Every new input is reached
 * through `setInput` and a loose type instead.
 */

type Fixture = ComponentFixture<DasarButton>;

const setButtonInput = (fixture: Fixture, name: string, value: unknown): void => {
  try {
    fixture.componentRef.setInput(name, value);
  } catch (error) {
    throw new Error(
      `DasarButton declares no "${name}" input, which contracts section 2.1 requires: ${String(error)}`,
    );
  }
};

const configure = async (componentConfig: Record<string, unknown> = {}): Promise<void> => {
  await TestBed.configureTestingModule({
    imports: [DasarButton],
    providers: [
      {
        provide: DASAR_THEME_PROVIDER,
        useValue: { componentConfig },
      },
    ],
  }).compileComponents();
};

const createButton = async (inputs: Record<string, unknown> = {}): Promise<Fixture> => {
  const fixture = TestBed.createComponent(DasarButton);
  for (const [name, value] of Object.entries(inputs)) {
    setButtonInput(fixture, name, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const host = (fixture: Fixture): HTMLElement => fixture.nativeElement as HTMLElement;

const nativeButton = (fixture: Fixture): HTMLButtonElement => {
  const button = host(fixture).querySelector('.dasar-button-native');
  expect(button, 'the button must render one native button').not.toBeNull();
  return button as HTMLButtonElement;
};

const forwardedAttributes = [
  { input: 'aria-labelledby', attribute: 'aria-labelledby', value: 'button-title' },
  { input: 'aria-describedby', attribute: 'aria-describedby', value: 'button-help' },
  { input: 'aria-expanded', attribute: 'aria-expanded', value: 'true' },
  { input: 'aria-controls', attribute: 'aria-controls', value: 'button-panel' },
  { input: 'aria-haspopup', attribute: 'aria-haspopup', value: 'dialog' },
  { input: 'aria-current', attribute: 'aria-current', value: 'page' },
] as const;

describe('DasarButton forwarded aria attributes', () => {
  beforeEach(async () => {
    await configure();
  });

  for (const { input, attribute, value } of forwardedAttributes) {
    it(`forwards the ${input} input to the native button as ${attribute}`, async () => {
      const fixture = await createButton({ [input]: value });
      const native = nativeButton(fixture);
      expect(
        native.getAttribute(attribute),
        `the ${input} input must reach the native button as the ${attribute} attribute, which A4 and DR-47 require`,
      ).toBe(value);
      expect(
        host(fixture).hasAttribute(attribute),
        `the ${attribute} attribute belongs on the native button, not on the dasar-button host`,
      ).toBe(false);
    });
  }

  it('forwards a boolean true as the string true for aria-expanded, aria-haspopup and aria-current', async () => {
    for (const input of ['aria-expanded', 'aria-haspopup', 'aria-current'] as const) {
      const fixture = await createButton({ [input]: true });
      const native = nativeButton(fixture);
      expect(
        native.getAttribute(input),
        `a boolean true for the ${input} input must render the attribute, as contracts section 2.1 requires`,
      ).toBe('true');
    }
  });

  it('renders aria-expanded false as the string false rather than an empty attribute', async () => {
    const fixture = await createButton({ 'aria-expanded': false });
    expect(
      nativeButton(fixture).getAttribute('aria-expanded'),
      'contracts section 2.1 binds ariaExpanded ?? null, so a boolean false renders the text false',
    ).toBe('false');
  });

  it('renders no attribute for any of the six inputs while they are unset', async () => {
    const fixture = await createButton();
    const native = nativeButton(fixture);
    for (const { attribute } of forwardedAttributes) {
      expect(
        native.hasAttribute(attribute),
        `an unset ${attribute} must render no attribute, as contracts section 2.1 states`,
      ).toBe(false);
    }
  });

  it('keeps the existing aria-label forwarding beside the six new attributes', async () => {
    const fixture = await createButton({ 'aria-label': 'Save draft' });
    const native = nativeButton(fixture);
    expect(native.getAttribute('aria-label')).toBe('Save draft');
    expect(native.getAttribute('aria-labelledby')).toBeNull();
  });

  it('takes the six attributes from content and never from the component config', async () => {
    await TestBed.resetTestingModule();
    await configure({
      button: {
        ariaLabelledBy: 'from-config',
        ariaDescribedBy: 'from-config',
        ariaExpanded: true,
        ariaControls: 'from-config',
        ariaHasPopup: true,
        ariaCurrent: 'page',
      },
    });
    const fixture = await createButton();
    const native = nativeButton(fixture);
    for (const { attribute } of forwardedAttributes) {
      expect(
        native.hasAttribute(attribute),
        `contracts section 2.1 gives ${attribute} no config key, so a provider value must not reach the button`,
      ).toBe(false);
    }
  });
});

describe('DasarButton theme keys', () => {
  let service: DasarThemeService;

  beforeEach(async () => {
    await configure();
    service = TestBed.inject(DasarThemeService);
  });

  afterEach(() => {
    const root = document.documentElement;
    root.style.removeProperty('--dasar-btn-focus-ring');
    root.style.removeProperty('--dasar-btn-target-min');
    root.removeAttribute('data-theme');
  });

  it('maps the new button focusRing key to --dasar-btn-focus-ring', () => {
    (service as any).setGlobalTheme({
      mode: 'light',
      tokens: { light: { button: { focusRing: 'rgb(1, 2, 3)' } } },
    });
    const value = document.documentElement.style.getPropertyValue('--dasar-btn-focus-ring');
    expect(
      value,
      'contracts section 3.1 adds the button theme key focusRing and the variable --dasar-btn-focus-ring, and the theme service must emit it',
    ).toBe('rgb(1, 2, 3)');
  });

  it('maps the new button targetMin key to --dasar-btn-target-min', () => {
    (service as any).setGlobalTheme({
      mode: 'light',
      tokens: { light: { button: { targetMin: '0px' } } },
    });
    const value = document.documentElement.style.getPropertyValue('--dasar-btn-target-min');
    expect(
      value,
      'contracts section 0a adds the button theme key targetMin and the variable --dasar-btn-target-min, and the theme service must emit it',
    ).toBe('0px');
  });
});

describe('DasarButton input priority over component config', () => {
  it('applies a variant and a size from the provider config when no input is set', async () => {
    await configure({ button: { variant: 'success', size: 'lg' } });
    const fixture = await createButton();
    const native = nativeButton(fixture);
    expect(native.classList.contains('success')).toBe(true);
    expect(native.classList.contains('size-lg')).toBe(true);
  });

  it('gives the explicit variant and size inputs priority over the provider config', async () => {
    await configure({ button: { variant: 'success', size: 'lg' } });
    const fixture = await createButton({ variant: 'danger', size: 'xs' });
    const native = nativeButton(fixture);
    expect(native.classList.contains('danger')).toBe(true);
    expect(native.classList.contains('size-xs')).toBe(true);
    expect(native.classList.contains('success')).toBe(false);
    expect(native.classList.contains('size-lg')).toBe(false);
  });
});
