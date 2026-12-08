import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarToggle } from './dasar-toggle';

describe('toggle borderless appearance, component', () => {
  let fixture: ComponentFixture<DasarToggle>;

  const target = (): HTMLElement =>
    (fixture.nativeElement as HTMLElement).querySelector('.dasar-toggle-native') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarToggle] }).compileComponents();
    fixture = TestBed.createComponent(DasarToggle);
    fixture.detectChanges();
  });

  it('1 accepts appearance borderless without an error', () => {
    expect(() => {
      fixture.componentRef.setInput('appearance', 'borderless');
      fixture.detectChanges();
    }).not.toThrow();
    expect(fixture.componentInstance.appearance).toBe('borderless');
  });

  it('2 adds borderless to .dasar-toggle-native', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(target().classList.contains('borderless')).toBe(true);
  });

  it('3 has no borderless class with the default appearance', () => {
    expect(target().classList.contains('borderless')).toBe(false);
  });

  it('4 renders fluid and borderless together', () => {
    fixture.componentRef.setInput('toggle-fluid', true);
    fixture.componentRef.setInput('appearance', 'borderless');
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(target().classList.contains('fluid')).toBe(true);
    expect(target().classList.contains('borderless')).toBe(true);
  });

  it('5 removes the borderless class when the appearance goes back to the default', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(target().classList.contains('borderless')).toBe(true);
    fixture.componentRef.setInput('appearance', 'solid');
    fixture.detectChanges();
    expect(target().classList.contains('borderless')).toBe(false);
  });
});
