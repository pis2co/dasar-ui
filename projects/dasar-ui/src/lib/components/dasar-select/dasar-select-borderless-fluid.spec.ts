import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarThemeProviderComponent } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarSelect } from './dasar-select';

@Component({
  imports: [DasarSelect, DasarThemeProviderComponent],
  template: `<dasar-select [options]="options" [value]="value" />`,
})
class Host {
  // Projected selects read provider defaults during construction
  ready = signal(false);
  options = [{ label: 'One', value: 1 }];
  value = 1;
}

const settle = async (f: ComponentFixture<unknown>) => {
  f.detectChanges();
  await f.whenStable();
  f.detectChanges();
};
const render = async (template?: string) => {
  if (template) TestBed.overrideComponent(Host, { set: { template } });
  const f = TestBed.createComponent(Host);
  await settle(f);
  f.componentInstance.ready.set(true);
  await settle(f);
  return f.nativeElement.querySelector('.dasar-select-container') as HTMLElement;
};

describe('dasar-select borderless and fluid', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
  });

  it('has neither borderless nor fluid by default', async () => {
    const container = await render();
    expect(container.classList.contains('appearance-borderless')).toBe(false);
    expect(container.classList.contains('fluid')).toBe(false);
  });

  it('adds appearance-borderless for the borderless attribute', async () => {
    const container = await render('<dasar-select appearance="borderless" />');
    expect(container.classList.contains('appearance-borderless')).toBe(true);
  });

  it('adds fluid for the fluid attribute', async () => {
    const container = await render('<dasar-select fluid />');
    expect(container.classList.contains('fluid')).toBe(true);
  });

  it('resolves borderless and fluid from the theme provider', async () => {
    const container = await render(`
      <dasar-theme-provider [componentConfig]="{ select: { fluid: true, appearance: 'borderless' } }">
        @if (ready()) {
          <dasar-select />
        }
      </dasar-theme-provider>
    `);
    expect(container.classList.contains('appearance-borderless')).toBe(true);
    expect(container.classList.contains('fluid')).toBe(true);
  });
});
