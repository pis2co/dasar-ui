import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarThemeService } from '../../services/theme.service';
import { DasarSelect } from './dasar-select';

@Component({
  imports: [DasarSelect],
  template: `<dasar-select [multiple-type]="multipleType" [options]="options" [(value)]="value" />`,
})
class Host {
  multipleType: 'chip' | 'text' = 'chip';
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

const render = async (multipleType: 'chip' | 'text' = 'chip') => {
  const f = TestBed.createComponent(Host);
  f.componentInstance.multipleType = multipleType;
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

describe('dasar-select chip arrows', () => {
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

  it('has no arrows without horizontal overflow', async () => {
    const { container, measure } = await render();
    await measure(200, 200);
    expect(container.querySelector('.dasar-select-chip-arrow')).toBeNull();
  });

  it('renders two labeled buttons when chips overflow', async () => {
    const { container, measure, arrow } = await render();
    await measure();
    expect(container.querySelectorAll('.dasar-select-chip-arrow')).toHaveLength(2);
    for (const side of ['left', 'right'] as const) {
      expect(arrow(side).getAttribute('aria-label')).toBe(`Scroll chips ${side}`);
      expect(arrow(side).getAttribute('type')).toBe('button');
      expect(arrow(side).getAttribute('tabindex')).toBe('-1');
    }
  });

  it('disables only the arrow at the current scroll boundary', async () => {
    const { measure, arrow } = await render();
    await measure();
    expect(arrow('left').disabled).toBe(true);
    expect(arrow('right').disabled).toBe(false);
    await measure(600, 200, 400);
    expect(arrow('left').disabled).toBe(false);
    expect(arrow('right').disabled).toBe(true);
  });

  it('scrolls each direction by 75 percent of the visible width', async () => {
    const { measure, arrow, scrollTo } = await render();
    await measure();
    arrow('right').click();
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: 150, behavior: 'smooth' });
    scrollTo.mockClear();
    await measure(600, 200, 400);
    arrow('left').click();
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: 250, behavior: 'smooth' });
  });

  it('uses auto scrolling when reduced motion is preferred', async () => {
    vi.mocked(window.matchMedia).mockImplementation((media: string): MediaQueryList => ({
      matches: media === '(prefers-reduced-motion: reduce)',
      media,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    }));
    const { measure, arrow, scrollTo } = await render();
    await measure();
    arrow('right').click();
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: 150, behavior: 'auto' });
  });

  it('keeps the dropdown closed and the value unchanged on arrow clicks', async () => {
    const { f, measure, arrow } = await render();
    const value = [...f.componentInstance.value];
    await measure();
    arrow('right').click();
    await settle(f);
    expect(document.querySelector('.dasar-select-option')).toBeNull();
    expect(f.componentInstance.value).toEqual(value);
    await measure(600, 200, 400);
    arrow('left').click();
    await settle(f);
    expect(document.querySelector('.dasar-select-option')).toBeNull();
    expect(f.componentInstance.value).toEqual(value);
  });

  it('has no arrows for text display even when the row overflows', async () => {
    const { container, measure } = await render('text');
    await measure();
    expect(container.querySelector('.dasar-select-chip-arrow')).toBeNull();
  });
});
