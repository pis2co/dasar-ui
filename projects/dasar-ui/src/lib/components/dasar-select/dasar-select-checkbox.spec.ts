import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarSelect } from './dasar-select';

@Component({
  imports: [DasarSelect],
  template: `<dasar-select multiple-type="text" [options]="options" [value]="value" />`,
})
class Host {
  options = [
    { label: 'One', value: 1 },
    { label: 'Two', value: 2 },
    { label: 'Three', value: 3, disabled: true },
  ];
  value = [1];
}

const settle = async (f: ComponentFixture<unknown>) => {
  f.detectChanges();
  await f.whenStable();
  f.detectChanges();
};
const open = async (design: boolean) => {
  TestBed.inject(DasarThemeService).setNewDesign(design);
  const f = TestBed.createComponent(Host);
  await settle(f);
  (f.nativeElement.querySelector('.dasar-select-container') as HTMLElement).click();
  await settle(f);
  const options = () => Array.from(document.querySelectorAll<HTMLElement>('.dasar-select-option'));
  return { f, options };
};
const marked = (option: HTMLElement) =>
  !!option.querySelector(
    'dasar-checkbox .dasar-checkbox-box dasar-icon, dasar-checkbox dasar-icon',
  );

describe('dasar-select multiple option mark', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
  });

  it('keeps the native checkbox with the design off', async () => {
    const { options } = await open(false);
    expect(options()[0].querySelector('input[type="checkbox"]')).not.toBeNull();
    expect(options()[0].querySelector('dasar-checkbox')).toBeNull();
  });

  it('draws a presentational dasar-checkbox with the design on', async () => {
    const { options } = await open(true);
    for (const option of options()) {
      expect(option.querySelector('input')).toBeNull();
      expect(option.querySelector('dasar-checkbox')?.getAttribute('aria-hidden')).toBe('true');
      expect(option.querySelector('button, input, [tabindex]')).toBeNull();
    }
    expect(options().map(marked)).toEqual([true, false, false]);
    expect(options()[2].querySelector('.disabled')).not.toBeNull();
  });

  it('toggles once for a click on the mark', async () => {
    const { f, options } = await open(true);
    (options()[1].querySelector('dasar-checkbox label') as HTMLElement).click();
    await settle(f);
    expect(options().map(marked)).toEqual([true, true, false]);
  });
});
