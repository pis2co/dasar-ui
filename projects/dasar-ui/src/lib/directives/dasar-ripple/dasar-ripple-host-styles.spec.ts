import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarRippleDirective } from './dasar-ripple';

/**
 * The host `position` and `overflow` writes of the approved actions contracts, section 10.3 and
 * the DR-40 row of section 13.6: the two values are written without `important`, each one is still
 * written only when the computed value is not usable, an app rule or an inline style wins from the
 * start, and the values and priorities of the host are restored as today when the directive is
 * destroyed.
 *
 * The current spec asserts the opposite priority in its last test, which the write without
 * `important` cannot satisfy. That test is left exactly as it is.
 */

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div id="host" dasarRipple>Plain host</div>`,
})
class RipplePlainHost {}

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div id="host" dasarRipple style="position: static; overflow: visible">
    Inline host
  </div>`,
})
class RippleInlineStyleHost {}

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div
    id="host"
    dasarRipple
    style="position: static !important; overflow: visible !important"
  >
    Important inline host
  </div>`,
})
class RippleImportantInlineHost {}

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div id="host" dasarRipple style="position: absolute; overflow: auto">
    Usable host
  </div>`,
})
class RippleUsableInlineHost {}

@Component({
  standalone: true,
  imports: [DasarRippleDirective],
  template: `<div id="host" class="app-positioned" dasarRipple>App positioned host</div>`,
})
class RippleAppRuleHost {}

const fixtures: ComponentFixture<any>[] = [];
const appStyles: HTMLStyleElement[] = [];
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
  for (const element of appStyles.splice(0)) element.remove();
  if (styleBefore) {
    styleBefore.element.textContent = styleBefore.text;
  } else {
    document.getElementById('dasar-ripple-styles')?.remove();
  }
  styleBefore = null;
};

async function createHost<T>(hostType: Type<T>): Promise<ComponentFixture<T>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({ imports: [hostType as any] }).compileComponents();
  const fixture = TestBed.createComponent(hostType);
  fixtures.push(fixture);
  fixture.detectChanges();
  return fixture;
}

function hostElement(fixture: ComponentFixture<unknown>): HTMLElement {
  const element = fixture.nativeElement.querySelector('#host') as HTMLElement | null;
  expect(element, 'the host must render the ripple host element').not.toBeNull();
  return element as HTMLElement;
}

function press(host: HTMLElement): void {
  host.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 5, clientY: 5 }),
  );
}

/** An app stylesheet that already gives the host a usable position and overflow. */
function installAppRule(selector: string, css: string): void {
  const style = document.createElement('style');
  style.textContent = `${selector} { ${css} }`;
  document.head.appendChild(style);
  appStyles.push(style);
}

describe('DasarRipple host position and overflow writes', () => {
  beforeEach(rememberDocumentState);

  afterEach(() => {
    for (const fixture of fixtures.splice(0)) {
      if (!fixture.componentRef.hostView.destroyed) fixture.destroy();
    }
    restoreDocumentState();
    TestBed.resetTestingModule();
  });

  it('writes position and overflow on the host without the important priority', async () => {
    const fixture = await createHost(RipplePlainHost);
    const host = hostElement(fixture);

    press(host);

    expect(host.style.position, 'the host must still be made a positioned element').toBe(
      'relative',
    );
    expect(
      host.style.getPropertyPriority('position'),
      'position must be written without important so an app rule or inline style wins, contracts section 10.3',
    ).toBe('');
    expect(host.style.overflow, 'the host must still clip the effect').toBe('hidden');
    expect(
      host.style.getPropertyPriority('overflow'),
      'overflow must be written without important so an app rule or inline style wins, contracts section 10.3',
    ).toBe('');
  });

  it('drops the important priority of the values it writes over an important inline style', async () => {
    const fixture = await createHost(RippleImportantInlineHost);
    const host = hostElement(fixture);

    press(host);

    expect(host.style.position, 'the usable value is still replaced').toBe('relative');
    expect(
      host.style.getPropertyPriority('position'),
      'the directive must write position without important, contracts section 10.3',
    ).toBe('');
    expect(host.style.overflow, 'the usable value is still replaced').toBe('hidden');
    expect(
      host.style.getPropertyPriority('overflow'),
      'the directive must write overflow without important, contracts section 10.3',
    ).toBe('');
  });

  it('leaves an inline style alone when its position and overflow are already usable', async () => {
    const fixture = await createHost(RippleUsableInlineHost);
    const host = hostElement(fixture);

    press(host);

    expect(host.style.position, 'an inline style must win over the directive').toBe('absolute');
    expect(host.style.overflow, 'an inline style must win over the directive').toBe('auto');
    expect(host.style.getPropertyPriority('position')).toBe('');
    expect(host.style.getPropertyPriority('overflow')).toBe('');
  });

  it('leaves the host alone when an app rule already positions it', async () => {
    installAppRule('.app-positioned', 'position: absolute; overflow: auto');
    const fixture = await createHost(RippleAppRuleHost);
    const host = hostElement(fixture);

    press(host);

    expect(
      host.style.position,
      'the directive must not write position over an app rule, contracts section 10.3',
    ).toBe('');
    expect(
      host.style.overflow,
      'the directive must not write overflow over an app rule, contracts section 10.3',
    ).toBe('');
    const computed = document.defaultView!.getComputedStyle(host);
    expect(computed.position, 'the app rule keeps positioning the host').toBe('absolute');
    expect(computed.overflow, 'the app rule keeps the overflow of the host').toBe('auto');
  });

  it('restores the original inline values and priorities when the directive is destroyed', async () => {
    const fixture = await createHost(RippleInlineStyleHost);
    const host = hostElement(fixture);

    press(host);
    expect(host.style.position).toBe('relative');

    fixture.destroy();

    expect(host.style.position, 'the original inline position is restored').toBe('static');
    expect(host.style.overflow, 'the original inline overflow is restored').toBe('visible');
    expect(host.style.getPropertyPriority('position')).toBe('');
    expect(host.style.getPropertyPriority('overflow')).toBe('');
  });

  it('restores the important priorities of an inline style it replaced', async () => {
    const fixture = await createHost(RippleImportantInlineHost);
    const host = hostElement(fixture);

    press(host);
    fixture.destroy();

    expect(host.style.position, 'the original inline position is restored').toBe('static');
    expect(
      host.style.getPropertyPriority('position'),
      'the original priority of position is restored',
    ).toBe('important');
    expect(host.style.overflow, 'the original inline overflow is restored').toBe('visible');
    expect(
      host.style.getPropertyPriority('overflow'),
      'the original priority of overflow is restored',
    ).toBe('important');
  });
});
