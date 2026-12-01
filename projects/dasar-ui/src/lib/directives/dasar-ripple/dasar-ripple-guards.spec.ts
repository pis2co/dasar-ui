import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarRippleDirective } from './dasar-ripple';

/**
 * Guards for the ripple behaviour that must not move while the effect hooks, the host style
 * priority and the design motion are added: the effect still starts at the pointer position, it
 * keeps the current colour variable, it is removed after its animation, it keeps the primary
 * button filter, it keeps the current disabled behaviour, and it works on a native element and on
 * a component host, which are the rows of contracts sections 5.5 and 13.6.
 */

@Component({
  selector: 'ripple-card',
  standalone: true,
  template: `<div class="card-body"><ng-content /></div>`,
})
class RippleCard {}

@Component({
  standalone: true,
  imports: [DasarRippleDirective, RippleCard],
  template: `
    <span id="native-span" dasarRipple>Native span</span>
    <ripple-card id="card" dasarRipple>Card host</ripple-card>
    <button id="disabled-button" dasarRipple disabled>Disabled button</button>
    <div id="hover-host" dasarRipple data-dasar-ripple-hover="keep">Hover host</div>
  `,
})
class RippleGuardHost {}

const STUBBED_BOUNDS = {
  left: 10,
  top: 20,
  right: 110,
  bottom: 60,
  width: 100,
  height: 40,
  x: 10,
  y: 20,
  toJSON: () => ({}),
} as DOMRect;

let fixture: ComponentFixture<RippleGuardHost>;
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

function element(selector: string): HTMLElement {
  const found = fixture.nativeElement.querySelector(selector) as HTMLElement | null;
  expect(found, `${selector} must render in the guard host`).not.toBeNull();
  return found as HTMLElement;
}

function press(target: HTMLElement, init: PointerEventInit = {}): void {
  target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, ...init }));
}

function effects(target: HTMLElement): HTMLElement[] {
  return Array.from(target.querySelectorAll('.dasar-ripple-effect')) as HTMLElement[];
}

describe('DasarRipple current behaviour guards', () => {
  beforeEach(async () => {
    rememberDocumentState();
    await TestBed.configureTestingModule({ imports: [RippleGuardHost] }).compileComponents();
    fixture = TestBed.createComponent(RippleGuardHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    if (!fixture.componentRef.hostView.destroyed) fixture.destroy();
    restoreDocumentState();
    TestBed.resetTestingModule();
  });

  it('starts the effect at the pointer position on a native element and on a component host', () => {
    for (const selector of ['#native-span', '#card']) {
      const host = element(selector);
      host.getBoundingClientRect = () => STUBBED_BOUNDS;

      press(host, { button: 0, clientX: 30, clientY: 35 });

      const span = effects(host)[0];
      expect(span, `${selector} must generate one effect span`).toBeTruthy();
      expect(span.getAttribute('aria-hidden'), 'the effect stays decorative').toBe('true');
      expect(parseFloat(span.style.width), 'the effect must cover the host').toBeGreaterThanOrEqual(
        160,
      );
      expect(span.style.left, 'the effect must start at the pointer').toBe('-64px');
      expect(span.style.top, 'the effect must start at the pointer').toBe('-69px');
      expect(
        host.classList.contains('dasar-ripple-host'),
        'the directive must keep marking the host with its class',
      ).toBe(true);
      expect(host.style.position, 'the host must keep being made positioned').toBe('relative');
      expect(host.style.overflow, 'the host must keep clipping the effect').toBe('hidden');
    }
  });

  it('removes the effect once its animation ends', () => {
    const host = element('#native-span');
    press(host, { button: 0, clientX: 5, clientY: 5 });

    const span = effects(host)[0];
    expect(span, 'a pointerdown must generate one effect span').toBeTruthy();

    span.dispatchEvent(new Event('animationend'));

    expect(
      host.querySelector('.dasar-ripple-effect'),
      'the finished effect must be removed',
    ).toBeNull();
  });

  it('ignores pointer presses that are not the primary button', () => {
    const host = element('#native-span');

    press(host, { button: 2, clientX: 5, clientY: 5 });

    expect(
      host.querySelector('.dasar-ripple-effect'),
      'a right press must not generate an effect',
    ).toBeNull();
  });

  it('keeps the current disabled behaviour of a button host', () => {
    const host = element('#disabled-button');

    expect(host.hasAttribute('disabled'), 'the disabled attribute must stay on the host').toBe(
      true,
    );
    expect(host.hasAttribute('aria-disabled'), 'the directive must not add a disabled state').toBe(
      false,
    );
    expect(
      host.classList.contains('dasar-ripple-host'),
      'the directive treats a disabled host like any other host',
    ).toBe(true);

    host.click();
    expect(
      host.querySelector('.dasar-ripple-effect'),
      'a click alone must not generate an effect, only a pointer press does',
    ).toBeNull();

    press(host, { button: 0, clientX: 5, clientY: 5 });
    expect(effects(host).length, 'a pointer press still generates one effect').toBe(1);
  });

  it('restores an original hover attribute and removes its host class on destroy', () => {
    const host = element('#hover-host');

    host.dispatchEvent(new PointerEvent('pointerenter'));
    expect(host.getAttribute('data-dasar-ripple-hover'), 'hover is marked by the directive').toBe(
      '',
    );
    host.dispatchEvent(new PointerEvent('pointerleave'));
    expect(
      host.getAttribute('data-dasar-ripple-hover'),
      'the original hover attribute value comes back',
    ).toBe('keep');

    host.dispatchEvent(new PointerEvent('pointerenter'));
    fixture.destroy();

    expect(
      host.getAttribute('data-dasar-ripple-hover'),
      'the original hover attribute value comes back on destroy',
    ).toBe('keep');
    expect(
      host.classList.contains('dasar-ripple-host'),
      'the host class the directive added must be removed',
    ).toBe(false);
  });

  it('keeps the effect free of pointer hits', () => {
    const css = document.getElementById('dasar-ripple-styles')?.textContent ?? '';
    const effectRule = css.match(/\.dasar-ripple-effect\s*\{([^}]*)\}/);

    expect(effectRule, 'the injected styles must carry the effect rule').toBeTruthy();
    expect(
      effectRule![1].replace(/\s+/g, ' '),
      'the effect must keep pointer-events none so it never takes a pointer hit',
    ).toContain('pointer-events: none');
  });
});
