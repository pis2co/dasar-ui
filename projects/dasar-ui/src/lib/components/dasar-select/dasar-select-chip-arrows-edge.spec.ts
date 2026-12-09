import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarSelect } from './dasar-select';

@Component({
  imports: [DasarSelect],
  template: `<dasar-select
    [multiple-type]="multipleType"
    [options]="options"
    [(value)]="value"
    [disabled]="disabled"
  />`,
})
class Host {
  multipleType: 'chip' | 'text' = 'chip';
  disabled = false;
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

class ResizeObserverStub {
  static instances: ResizeObserverStub[] = [];
  constructor(readonly callback: ResizeObserverCallback) {
    ResizeObserverStub.instances.push(this);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  resize() {
    this.callback([], this);
  }
}

const render = async () => {
  const f = TestBed.createComponent(Host);
  await settle(f);
  const container = f.nativeElement.querySelector('.dasar-select-container') as HTMLElement;
  const row = container.querySelector('.dasar-select-value-display.is-multiple') as HTMLElement;
  const scrollTo = vi.fn();
  Object.defineProperty(row, 'scrollTo', { configurable: true, value: scrollTo });
  const measure = async (scrollWidth = 600, clientWidth = 200, scrollLeft = 0) => {
    Object.defineProperty(row, 'scrollWidth', { configurable: true, value: scrollWidth });
    Object.defineProperty(row, 'clientWidth', { configurable: true, value: clientWidth });
    Object.defineProperty(row, 'scrollLeft', { configurable: true, writable: true, value: scrollLeft });
    for (const observer of ResizeObserverStub.instances) observer.resize();
    row.dispatchEvent(new Event('scroll'));
    await settle(f);
  };
  const arrow = (side: 'left' | 'right') => {
    const button = container.querySelector<HTMLButtonElement>(
      `button.dasar-select-chip-arrow.dasar-select-chip-arrow-${side}`,
    );
    expect(button, `${side} chip arrow exists`).not.toBeNull();
    return button!;
  };
  return { f, container, row, scrollTo, measure, arrow };
};

describe('dasar-select chip arrows edge cases', () => {
  beforeEach(() => {
    ResizeObserverStub.instances = [];
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    vi.stubGlobal('matchMedia', vi.fn((media: string): MediaQueryList => ({
      matches: false,
      media,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    })));
  });

  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  it('hides arrows when the row stops overflowing after ResizeObserver fires', async () => {
    const { container, measure } = await render();
    await measure(600, 200, 0);
    expect(container.querySelectorAll('.dasar-select-chip-arrow')).toHaveLength(2);
    await measure(200, 200, 0);
    expect(container.querySelector('.dasar-select-chip-arrow')).toBeNull();
  });

  it('shows arrows after options change makes the row overflow', async () => {
    const { f, container, row, measure } = await render();
    await measure(200, 200, 0);
    expect(container.querySelector('.dasar-select-chip-arrow')).toBeNull();

    f.componentInstance.options = [
      ...f.componentInstance.options,
      { label: 'Seven', value: 7 },
    ];
    f.componentInstance.value = [1, 2, 3, 4, 5, 6, 7];
    await settle(f);
    Object.defineProperty(row, 'scrollWidth', { configurable: true, value: 650 });
    Object.defineProperty(row, 'clientWidth', { configurable: true, value: 200 });
    for (const observer of ResizeObserverStub.instances) observer.resize();
    await settle(f);
    expect(container.querySelectorAll('.dasar-select-chip-arrow')).toHaveLength(2);
  });

  it('disables only the right arrow when scrollLeft is one pixel short of the end', async () => {
    const { measure, arrow } = await render();
    await measure(600, 200, 399);
    expect(arrow('left').disabled).toBe(false);
    expect(arrow('right').disabled).toBe(true);
  });

  it('does not call scrollTo when clicking a disabled arrow', async () => {
    const { measure, arrow, scrollTo } = await render();
    await measure(600, 200, 0);
    expect(arrow('left').disabled).toBe(true);
    arrow('left').click();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('sets type button and tabindex -1 on both arrows', async () => {
    const { measure, arrow } = await render();
    await measure(600, 200, 0);
    for (const side of ['left', 'right'] as const) {
      expect(arrow(side).getAttribute('type')).toBe('button');
      expect(arrow(side).getAttribute('tabindex')).toBe('-1');
    }
  });

  it('disconnects ResizeObserver when the fixture is destroyed', async () => {
    const disconnectSpy = vi.spyOn(ResizeObserverStub.prototype, 'disconnect');
    const { f } = await render();
    f.destroy();
    expect(disconnectSpy).toHaveBeenCalled();
  });

  it('renders arrows based on overflow even when disabled is true', async () => {
    const { f, container, measure } = await render();
    f.componentInstance.disabled = true;
    await settle(f);
    await measure(600, 200, 0);
    expect(container.querySelectorAll('.dasar-select-chip-arrow')).toHaveLength(2);
  });
});
