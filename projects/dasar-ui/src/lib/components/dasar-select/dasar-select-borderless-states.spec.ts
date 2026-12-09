import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarSelect, DasarSelectAppearanceType } from './dasar-select';

@Component({
  imports: [DasarSelect],
  template: `<dasar-select
    [appearance]="appearance()"
    [error]="error()"
    [disabled]="disabled()"
    [fluid]="fluid()"
    [chip-wrap]="chipWrap()"
    [multiple-type]="multipleType()"
    [options]="options"
    [value]="value()"
  />`,
})
class Host {
  appearance = signal<DasarSelectAppearanceType>('borderless');
  error = signal(false);
  disabled = signal(false);
  fluid = signal(false);
  chipWrap = signal(false);
  multipleType = signal<'chip' | 'text' | null>(null);
  options = [
    { label: 'One', value: 1 },
    { label: 'Two', value: 2 },
  ];
  value = signal<number | number[]>(1);
}

const settle = async (f: ComponentFixture<unknown>) => {
  f.detectChanges();
  await f.whenStable();
  f.detectChanges();
};

const render = async () => {
  const f = TestBed.createComponent(Host);
  await settle(f);
  const container = f.nativeElement.querySelector('.dasar-select-container') as HTMLElement;
  return { f, container };
};

describe('dasar-select borderless states', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
  });

  it('keeps error and appearance-borderless classes together without conflict', async () => {
    const { f, container } = await render();
    f.componentInstance.error.set(true);
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('error')).toBe(true);
  });

  it('keeps disabled and appearance-borderless classes together', async () => {
    const { f, container } = await render();
    f.componentInstance.disabled.set(true);
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('disabled')).toBe(true);
  });

  it('applies fluid, chip-wrap and appearance-borderless classes together', async () => {
    const { f, container } = await render();
    f.componentInstance.fluid.set(true);
    f.componentInstance.chipWrap.set(true);
    f.componentInstance.multipleType.set('chip');
    f.componentInstance.value.set([1, 2]);
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('fluid')).toBe(true);
    expect(container.classList.contains('chip-wrap')).toBe(true);
  });

  it('swaps the appearance class when appearance changes at runtime', async () => {
    const { f, container } = await render();
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    f.componentInstance.appearance.set('outline');
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(false);
    expect(container.classList.contains('appearance-outline')).toBe(true);
  });
});
