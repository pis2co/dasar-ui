import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarNumberInput, DasarNumberInputAppearanceType } from './dasar-number-input';

@Component({
  standalone: true,
  imports: [DasarNumberInput],
  template: `<dasar-number-input
    [appearance]="appearance"
    [error]="error"
    [disabled]="disabled"
    [fluid]="fluid"
  />`,
})
class Host {
  appearance: DasarNumberInputAppearanceType = 'borderless';
  error = false;
  disabled = false;
  fluid = false;
}

const settle = async (f: ComponentFixture<unknown>) => {
  f.detectChanges();
  await f.whenStable();
  f.detectChanges();
};

const render = async () => {
  await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
  const f = TestBed.createComponent(Host);
  await settle(f);
  const container = f.nativeElement.querySelector('.dasar-number-input-container') as HTMLElement;
  return { f, container };
};

describe('dasar-number-input borderless states', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('applies error and appearance-borderless classes together', async () => {
    const { f, container } = await render();
    f.componentInstance.error = true;
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('error')).toBe(true);
  });

  it('applies disabled and appearance-borderless classes together', async () => {
    const { f, container } = await render();
    f.componentInstance.disabled = true;
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('disabled')).toBe(true);
  });

  it('applies fluid and appearance-borderless classes together', async () => {
    const { f, container } = await render();
    f.componentInstance.fluid = true;
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('fluid')).toBe(true);
  });

  it('swaps the appearance class when appearance changes at runtime', async () => {
    const { f, container } = await render();
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    f.componentInstance.appearance = 'outline';
    await settle(f);
    expect(container.classList.contains('appearance-borderless')).toBe(false);
    expect(container.classList.contains('appearance-outline')).toBe(true);
  });
});
