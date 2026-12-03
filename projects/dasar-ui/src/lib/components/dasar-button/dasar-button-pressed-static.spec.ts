import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarButton } from './dasar-button';

@Component({
  imports: [DasarButton],
  template: `<dasar-button variant="success" appearance="subtle" size="sm" radius="lg"
    >Label</dasar-button
  >`,
})
class Plain {}

@Component({
  imports: [DasarButton],
  template: `<dasar-button [aria-pressed]="pressed()">Filter</dasar-button>`,
})
class Pressed {
  pressed = signal<boolean | undefined>(true);
}

@Component({
  imports: [DasarButton],
  template: `<dasar-button static variant="success" appearance="subtle" size="sm" radius="lg"
    >Label</dasar-button
  >`,
})
class Static {}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};
const native = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('.dasar-button-native') as HTMLElement;
const classes = (el: HTMLElement) =>
  Array.from(el.classList)
    .filter((name) => !name.startsWith('ng-') && name !== 'static')
    .sort();

describe('dasar-button aria-pressed and static', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
  });

  it('adds no aria-pressed when unset', async () => {
    expect(native(await render(Plain)).hasAttribute('aria-pressed')).toBe(false);
  });

  it('sets aria-pressed and follows a change', async () => {
    const f = await render(Pressed);
    expect(native(f).getAttribute('aria-pressed')).toBe('true');
    f.componentInstance.pressed.set(false);
    f.detectChanges();
    expect(native(f).getAttribute('aria-pressed')).toBe('false');
    f.componentInstance.pressed.set(undefined);
    f.detectChanges();
    expect(native(f).hasAttribute('aria-pressed')).toBe(false);
  });

  it('draws a native button by default', async () => {
    expect(native(await render(Plain)).tagName).toBe('BUTTON');
  });

  it('static draws a span with the content and nothing that can take focus', async () => {
    const f = await render(Static);
    expect(native(f).tagName).toBe('SPAN');
    expect(native(f).textContent?.trim()).toBe('Label');
    expect(f.nativeElement.querySelector('button, [tabindex], a')).toBeNull();
    expect(native(f).classList.contains('static')).toBe(true);
  });

  for (const design of [false, true]) {
    it(`static keeps the same classes with the design ${design ? 'on' : 'off'}`, async () => {
      TestBed.inject(DasarThemeService).setNewDesign(design);
      const expected = classes(native(await render(Plain)));
      const actual = classes(native(await render(Static)));
      expect(actual).toEqual(expected);
    });
  }
});
