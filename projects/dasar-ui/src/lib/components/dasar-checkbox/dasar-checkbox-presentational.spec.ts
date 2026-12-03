import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarCheckbox } from './dasar-checkbox';

@Component({ imports: [DasarCheckbox], template: `<dasar-checkbox label="One"></dasar-checkbox>` })
class Plain {}

@Component({
  imports: [DasarCheckbox],
  template: `<dasar-checkbox presentational label="One" [value]="on()"></dasar-checkbox>`,
})
class Presentational {
  on = signal(false);
}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};
const host = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('dasar-checkbox') as HTMLElement;
const mark = (f: ComponentFixture<unknown>) =>
  host(f).querySelector('.dasar-checkbox-box dasar-icon');

describe('dasar-checkbox presentational', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('has its own button and is not hidden by default', async () => {
    const f = await render(Plain);
    expect(host(f).querySelector('button')).not.toBeNull();
    expect(host(f).hasAttribute('aria-hidden')).toBe(false);
  });

  it('draws the box and label with nothing that can take focus, hidden from readers', async () => {
    const f = await render(Presentational);
    expect(host(f).querySelector('button, input, [tabindex]')).toBeNull();
    expect(host(f).querySelector('.dasar-checkbox-box')).not.toBeNull();
    expect(host(f).textContent?.trim()).toBe('One');
    expect(host(f).getAttribute('aria-hidden')).toBe('true');
  });

  it('sets the mark from value, also while shown', async () => {
    const f = await render(Presentational);
    expect(mark(f)).toBeNull();
    f.componentInstance.on.set(true);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(mark(f)).not.toBeNull();
  });
});
