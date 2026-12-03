import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarInput } from './dasar-input';

const NAMES = [
  'aria-label',
  'aria-controls',
  'aria-expanded',
  'aria-activedescendant',
  'role',
  'autocomplete',
];

@Component({ imports: [DasarInput], template: `<dasar-input></dasar-input>` })
class Unset {}

@Component({
  imports: [DasarInput],
  template: `<dasar-input
    role="combobox"
    aria-label="Search docs"
    aria-controls="results"
    autocomplete="off"
    [aria-expanded]="open()"
    [aria-activedescendant]="active()"
  ></dasar-input>`,
})
class Set {
  open = signal(true);
  active = signal<string | undefined>('option-0');
}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};
const host = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('dasar-input') as HTMLElement;
const field = (f: ComponentFixture<unknown>) => host(f).querySelector('input') as HTMLInputElement;

describe('dasar-input accessibility inputs', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('adds no attribute when unset', async () => {
    const f = await render(Unset);
    for (const name of NAMES) expect(field(f).hasAttribute(name), name).toBe(false);
  });

  it('passes each one to the native field', async () => {
    const f = await render(Set);
    const input = field(f);
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-label')).toBe('Search docs');
    expect(input.getAttribute('aria-controls')).toBe('results');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe('option-0');
  });

  it('leaves no role on the host element', async () => {
    const f = await render(Set);
    expect(host(f).hasAttribute('role')).toBe(false);
  });

  it('follows a change while shown', async () => {
    const f = await render(Set);
    f.componentInstance.open.set(false);
    f.componentInstance.active.set(undefined);
    f.detectChanges();
    await f.whenStable();
    expect(field(f).getAttribute('aria-expanded')).toBe('false');
    expect(field(f).hasAttribute('aria-activedescendant')).toBe(false);
  });
});
