import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarThemeProviderComponent } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarSelect } from './dasar-select';

@Component({
  imports: [DasarSelect, DasarThemeProviderComponent],
  template: `<dasar-select multiple-type="chip" [options]="options" [value]="value" />`,
})
class Host {
  // Projected selects read provider defaults during construction
  ready = signal(false);
  options = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((label, index) => ({
    label,
    value: index + 1,
  }));
  value = [1, 2, 3, 4, 5, 6];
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
  const container = f.nativeElement.querySelector('.dasar-select-container') as HTMLElement;
  const row = container.querySelector('.dasar-select-value-display.is-multiple') as HTMLElement;
  return { f, container, row };
};

describe('dasar-select chip wrap', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
  });

  it('does not wrap chips by default', async () => {
    const { container, row } = await render();
    expect(row.querySelectorAll('dasar-chip')).toHaveLength(6);
    expect(container.classList.contains('chip-wrap')).toBe(false);
    expect(row.classList.contains('chip-wrap')).toBe(false);
  });

  it('adds chip-wrap to the container and row for the attribute', async () => {
    const { container, row } = await render(`
      <dasar-select multiple-type="chip" chip-wrap [options]="options" [value]="value" />
    `);
    expect(container.classList.contains('chip-wrap')).toBe(true);
    expect(row.classList.contains('chip-wrap')).toBe(true);
  });

  it('resolves chip wrap from the theme provider', async () => {
    const { container, row } = await render(`
      <dasar-theme-provider [componentConfig]="{ select: { chipWrap: true } }">
        @if (ready()) {
          <dasar-select multiple-type="chip" [options]="options" [value]="value" />
        }
      </dasar-theme-provider>
    `);
    expect(container.classList.contains('chip-wrap')).toBe(true);
    expect(row.classList.contains('chip-wrap')).toBe(true);
  });

  it('does not wrap text display when chip-wrap is on', async () => {
    const { container, row } = await render(`
      <dasar-select multiple-type="text" chip-wrap [options]="options" [value]="value" />
    `);
    expect(container.classList.contains('chip-wrap')).toBe(false);
    expect(row.classList.contains('chip-wrap')).toBe(false);
  });

  it('does not render arrows for an overflowing wrapped chip row', async () => {
    const { f, container, row } = await render(`
      <dasar-select multiple-type="chip" chip-wrap [options]="options" [value]="value" />
    `);
    Object.defineProperty(row, 'scrollWidth', { configurable: true, value: 600 });
    Object.defineProperty(row, 'clientWidth', { configurable: true, value: 200 });
    Object.defineProperty(row, 'scrollLeft', { configurable: true, value: 0 });
    row.dispatchEvent(new Event('scroll'));
    await settle(f);
    expect(container.querySelector('.dasar-select-chip-arrow')).toBeNull();
  });
});
