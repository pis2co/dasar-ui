import { TestBed } from '@angular/core/testing';
import { DasarIcon } from './dasar-icon';
import { DasarThemeService } from '../../services/theme.service';

describe('DasarIcon fluid height parity', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarIcon] }).compileComponents();
  });

  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
  });

  it('preserves fluid SVG dimensions for named and numeric sizes', () => {
    const fixture = TestBed.createComponent(DasarIcon);
    fixture.componentRef.setInput('fluid', true);
    fixture.componentRef.setInput('name', 'a-b');
    for (const [size, width] of [
      ['none', 16],
      ['xs', 16],
      ['sm', 16],
      ['md', 24],
      ['lg', 32],
      ['xl', 40],
      ['full', 16],
      [24, 24],
      [37, 37],
    ] as const) {
      TestBed.inject(DasarThemeService).setNewDesign(true);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
      expect(svg.getAttribute('width')).toBe(String(width));
      expect(svg.getAttribute('height')).toBe(String(width - 4));
    }
  });

  it('preserves old fluid dimensions and new non-fluid dimensions', () => {
    const fixture = TestBed.createComponent(DasarIcon);
    fixture.componentRef.setInput('name', 'a-b');
    fixture.componentRef.setInput('size', 'md');
    fixture.componentRef.setInput('fluid', true);
    fixture.detectChanges();
    let svg = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('width')).toBe('24');
    expect(svg.getAttribute('height')).toBe('20');
    TestBed.inject(DasarThemeService).setNewDesign(true);
    fixture.componentRef.setInput('fluid', false);
    fixture.detectChanges();
    svg = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('20');
  });
});
