import { TestBed } from '@angular/core/testing';
import { DasarChip } from './dasar-chip';

describe('default chip height with the design on', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('keeps the old xs drawn height independently of the button ladder', async () => {
    await TestBed.configureTestingModule({ imports: [DasarChip] }).compileComponents();
    const fixture = TestBed.createComponent(DasarChip);
    fixture.componentRef.setInput('label', 'Latest');
    fixture.detectChanges();
    const css = [...document.querySelectorAll('style')]
      .map((style) => style.textContent ?? '')
      .join('\n');
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const rule = rules.find(
      (match) =>
        match[1].includes('data-dasar-design') &&
        match[1].includes('.dasar-chip .dasar-button-native.size-xs'),
    );
    expect(
      rule,
      'the default chip needs its own height instead of the button ladder',
    ).toBeDefined();
    const body = rule?.[2].replace(/\s+/g, ' ');
    expect(body).toContain('height: var(--dasar-btn-height-xs, calc(var(--dasar-space-6) + 4px))');
    expect(body).toContain('min-height: 0');
    expect(body).toContain('font-size: var(--dasar-font-size-xs)');
    expect(body).toContain('line-height: normal');
  });
});
