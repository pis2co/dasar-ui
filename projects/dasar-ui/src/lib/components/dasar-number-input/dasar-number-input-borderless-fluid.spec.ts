import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarThemeProviderComponent } from '../dasar-theme-provider/dasar-theme-provider';
import { DasarNumberInput } from './dasar-number-input';

@Component({
  selector: 'test-number-input-borderless-fluid-host',
  standalone: true,
  imports: [DasarNumberInput, DasarThemeProviderComponent],
  template: `<dasar-number-input />`,
})
class Host {
  ready = signal(false);
}

const settle = async (f: ComponentFixture<unknown>) => {
  f.detectChanges();
  await f.whenStable();
  f.detectChanges();
};

const render = async (template: string) => {
  TestBed.overrideComponent(Host, { set: { template } });
  await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
  const f = TestBed.createComponent(Host);
  await settle(f);
  f.componentInstance.ready.set(true);
  await settle(f);
  return f.nativeElement.querySelector('.dasar-number-input-container') as HTMLElement;
};

describe('dasar-number-input borderless and fluid', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('has neither borderless nor fluid by default', async () => {
    const container = await render(`<dasar-number-input />`);
    expect(container.classList).not.toContain('appearance-borderless');
    expect(container.classList).not.toContain('fluid');
  });

  it('adds appearance-borderless for the borderless appearance', async () => {
    const container = await render(`<dasar-number-input appearance="borderless" />`);
    expect(container.classList).toContain('appearance-borderless');
  });

  it('adds fluid for the fluid attribute', async () => {
    const container = await render(`<dasar-number-input fluid />`);
    expect(container.classList).toContain('fluid');
  });

  it('takes borderless and fluid from the theme config', async () => {
    const container = await render(`
      <dasar-theme-provider
        [componentConfig]="{ numberInput: { fluid: true, appearance: 'borderless' } }"
      >
        @if (ready()) {
          <dasar-number-input />
        }
      </dasar-theme-provider>
    `);
    expect(container.classList).toContain('appearance-borderless');
    expect(container.classList).toContain('fluid');
  });
});
