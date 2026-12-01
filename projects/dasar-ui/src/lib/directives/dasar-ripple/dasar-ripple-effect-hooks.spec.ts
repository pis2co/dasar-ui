import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DasarRippleDirective } from './dasar-ripple';
import { DASAR_THEME_PROVIDER } from '../../components/dasar-theme-provider/dasar-theme-provider';
import { DasarThemeService } from '../../services/theme.service';

/**
 * The `effect-class` and `effect-style` hooks of the approved actions contracts, section 2.6, with
 * the `components.ripple` config keys `effectClass` and `effectStyle` from sections 0 item 5 and
 * 13.6. `resolveThemeDefault` gives the usual priority: an explicit input wins over the provider
 * component config, which wins over the theme service config, which wins over the `null` fallback.
 *
 * The directive declares no input today, so every behaviour test here fails on the missing input,
 * the missing config key or the missing class and style on the generated span. The guard test at
 * the end keeps the current span unchanged when no config and no input are set.
 */

interface DeclaredInput {
  propName: string;
  templateName: string;
}

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div id="effect-host" dasarRipple>Effect host</div>`,
})
class RippleEffectHost {}

const fixtures: ComponentFixture<any>[] = [];
let designMarkerBefore: string | null = null;
let themeAttributeBefore: string | null = null;
let styleBefore: { element: HTMLStyleElement; text: string } | null = null;

const rememberDocumentState = (): void => {
  designMarkerBefore = document.documentElement.getAttribute('data-dasar-design');
  themeAttributeBefore = document.documentElement.getAttribute('data-theme');
  const existing = document.getElementById('dasar-ripple-styles') as HTMLStyleElement | null;
  styleBefore = existing ? { element: existing, text: existing.textContent ?? '' } : null;
};

const restoreDocumentState = (): void => {
  if (designMarkerBefore === null) document.documentElement.removeAttribute('data-dasar-design');
  else document.documentElement.setAttribute('data-dasar-design', designMarkerBefore);
  if (themeAttributeBefore === null) document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', themeAttributeBefore);
  designMarkerBefore = null;
  themeAttributeBefore = null;
  if (styleBefore) {
    styleBefore.element.textContent = styleBefore.text;
  } else {
    document.getElementById('dasar-ripple-styles')?.remove();
  }
  styleBefore = null;
};

async function createHost<T>(
  hostType: Type<T>,
  componentConfig?: Record<string, unknown>,
): Promise<ComponentFixture<T>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [hostType as any],
    providers: componentConfig
      ? [{ provide: DASAR_THEME_PROVIDER, useValue: { componentConfig } }]
      : [],
  }).compileComponents();
  const fixture = TestBed.createComponent(hostType);
  fixtures.push(fixture);
  fixture.detectChanges();
  return fixture;
}

function hostElement(fixture: ComponentFixture<unknown>): HTMLElement {
  const element = fixture.nativeElement.querySelector('#effect-host') as HTMLElement | null;
  expect(element, 'the host must render a ripple host element').not.toBeNull();
  return element as HTMLElement;
}

function press(host: HTMLElement, clientX = 15, clientY = 10): void {
  host.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX, clientY }),
  );
}

function effects(host: HTMLElement): HTMLElement[] {
  return Array.from(host.querySelectorAll('.dasar-ripple-effect')) as HTMLElement[];
}

/** The directive metadata is the first thing that fails while an input is missing. */
function declaredInputs(): DeclaredInput[] {
  // declaredInputs maps each public template name to the class property it sets
  const definition = (DasarRippleDirective as any).ɵdir as
    { declaredInputs?: Record<string, string> } | undefined;
  const raw = definition?.declaredInputs ?? {};
  return Object.entries(raw).map(([templateName, propName]) => ({
    propName: String(propName),
    templateName,
  }));
}

function setInput(fixture: ComponentFixture<unknown>, templateName: string, value: unknown): void {
  const declared = declaredInputs();
  const input = declared.find((candidate) => candidate.templateName === templateName);
  expect(
    input,
    `DasarRippleDirective must declare the ${templateName} input with that template name, contracts section 2.6`,
  ).toBeTruthy();
  const debugElement = fixture.debugElement.query(By.directive(DasarRippleDirective));
  expect(debugElement, 'the host must carry the ripple directive').not.toBeNull();
  const directive = debugElement!.injector.get(DasarRippleDirective) as any;
  directive[input!.propName] = value;
  fixture.detectChanges();
}

describe('DasarRipple effect class and style hooks', () => {
  beforeEach(rememberDocumentState);

  afterEach(() => {
    for (const fixture of fixtures.splice(0)) {
      if (!fixture.componentRef.hostView.destroyed) fixture.destroy();
    }
    restoreDocumentState();
    TestBed.resetTestingModule();
  });

  it('declares effect-class and effect-style with their kebab case template names', () => {
    const templateNames = declaredInputs().map((input) => input.templateName);

    expect(
      templateNames,
      'effect-class must be declared as a kebab case input, contracts section 2.6',
    ).toContain('effect-class');
    expect(
      templateNames,
      'effect-style must be declared as a kebab case input, contracts section 2.6',
    ).toContain('effect-style');
  });

  it('adds the components.ripple effect class and style to every generated effect span', async () => {
    const fixture = await createHost(RippleEffectHost, {
      ripple: { effectClass: 'cfg-ripple', effectStyle: { 'z-index': '7', opacity: '0.42' } },
    });
    const host = hostElement(fixture);

    press(host, 10, 10);
    press(host, 20, 20);

    const spans = effects(host);
    expect(spans.length, 'each pointerdown must generate one effect span').toBe(2);
    spans.forEach((span, index) => {
      expect(
        span.classList.contains('cfg-ripple'),
        `span ${index} must carry the effectClass from components.ripple, contracts section 2.6`,
      ).toBe(true);
      expect(
        span.style.getPropertyValue('z-index'),
        `span ${index} must carry the effectStyle from components.ripple, contracts section 2.6`,
      ).toBe('7');
      expect(
        span.style.getPropertyValue('opacity'),
        `span ${index} must carry every effectStyle declaration, contracts section 2.6`,
      ).toBe('0.42');
    });
  });

  it('lets an explicit effect-class and effect-style input win over the ripple config', async () => {
    const fixture = await createHost(RippleEffectHost, {
      ripple: { effectClass: 'cfg-ripple', effectStyle: { 'z-index': '7' } },
    });
    setInput(fixture, 'effect-class', 'app-ripple');
    setInput(fixture, 'effect-style', { 'z-index': '9' });

    const host = hostElement(fixture);
    press(host);

    const span = effects(host)[0];
    expect(span, 'a pointerdown must generate one effect span').toBeTruthy();
    expect(
      span.classList.contains('app-ripple'),
      'an explicit effect-class must win over components.ripple effectClass',
    ).toBe(true);
    expect(
      span.classList.contains('cfg-ripple'),
      'the config effectClass must not be added when the input is set',
    ).toBe(false);
    expect(
      span.style.getPropertyValue('z-index'),
      'an explicit effect-style must win over components.ripple effectStyle',
    ).toBe('9');
  });

  it('reads the ripple config from the theme service component config', async () => {
    const fixture = await createHost(RippleEffectHost);

    TestBed.inject(DasarThemeService).setGlobalTheme({
      mode: 'light',
      components: { ripple: { effectClass: 'service-ripple', effectStyle: { 'z-index': '5' } } },
    } as any);

    const host = hostElement(fixture);
    press(host);

    const span = effects(host)[0];
    expect(span, 'a pointerdown must generate one effect span').toBeTruthy();
    expect(
      span.classList.contains('service-ripple'),
      'effectClass must resolve from the theme service components.ripple entry',
    ).toBe(true);
    expect(
      span.style.getPropertyValue('z-index'),
      'effectStyle must resolve from the theme service components.ripple entry',
    ).toBe('5');
  });

  it('lets the provider component config win over the theme service config', async () => {
    const fixture = await createHost(RippleEffectHost, {
      ripple: { effectClass: 'provider-ripple' },
    });

    TestBed.inject(DasarThemeService).setGlobalTheme({
      mode: 'light',
      components: { ripple: { effectClass: 'service-ripple' } },
    } as any);

    const host = hostElement(fixture);
    press(host);

    const span = effects(host)[0];
    expect(span, 'a pointerdown must generate one effect span').toBeTruthy();
    expect(
      span.classList.contains('provider-ripple'),
      'the provider component config must win over the theme service config',
    ).toBe(true);
    expect(
      span.classList.contains('service-ripple'),
      'the theme service config must not win over the provider component config',
    ).toBe(false);
  });

  it('keeps the effect span as it is today when no config and no input are set', async () => {
    const fixture = await createHost(RippleEffectHost);
    const host = hostElement(fixture);

    press(host);

    const span = effects(host)[0];
    expect(span, 'a pointerdown must generate one effect span').toBeTruthy();
    expect(
      Array.from(span.classList),
      'the generated span must carry the effect class and nothing else by default',
    ).toEqual(['dasar-ripple-effect']);
    expect(
      span.getAttribute('style') ?? '',
      'no effect style must be written when no config and no input are set',
    ).not.toContain('z-index');
    expect(
      span.getAttribute('aria-hidden'),
      'the span stays hidden from assistive technology',
    ).toBe('true');
  });
});
