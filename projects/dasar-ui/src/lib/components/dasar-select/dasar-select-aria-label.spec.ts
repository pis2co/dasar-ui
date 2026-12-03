import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarSelect } from './dasar-select';

@Component({ imports: [DasarSelect], template: `<dasar-select></dasar-select>` })
class Unset {}

@Component({
  imports: [DasarSelect],
  template: `<dasar-select [aria-label]="name()"></dasar-select>`,
})
class Named {
  name = signal<string | undefined>('Role');
}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};
// The arrow button is the part of the select that takes keyboard focus
const control = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('.dasar-select-arrow-btn button') as HTMLElement;

describe('dasar-select aria-label', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('adds no name when unset', async () => {
    expect(control(await render(Unset)).hasAttribute('aria-label')).toBe(false);
  });

  it('names the focusable control and follows a change', async () => {
    const f = await render(Named);
    expect(control(f).getAttribute('aria-label')).toBe('Role');
    f.componentInstance.name.set('Team role');
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(control(f).getAttribute('aria-label')).toBe('Team role');
  });
});
