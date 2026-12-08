import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarTabs } from './dasar-tabs';

describe('tabs borderless appearance, component', () => {
  let fixture: ComponentFixture<DasarTabs>;

  const target = (): HTMLElement =>
    (fixture.nativeElement as HTMLElement).querySelector('.dasar-tabs-container') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarTabs] }).compileComponents();
    fixture = TestBed.createComponent(DasarTabs);
    fixture.detectChanges();
  });

  it('1 accepts appearance borderless without an error', () => {
    expect(() => {
      fixture.componentRef.setInput('appearance', 'borderless');
      fixture.detectChanges();
    }).not.toThrow();
    expect(fixture.componentInstance.appearance).toBe('borderless');
  });

  it('2 adds appearance-borderless to .dasar-tabs-container and drops appearance-subtle', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(target().classList.contains('appearance-borderless')).toBe(true);
    expect(target().classList.contains('appearance-subtle')).toBe(false);
  });

  it('3 has no borderless class with the default appearance', () => {
    expect(target().classList.contains('appearance-borderless')).toBe(false);
  });

  it('4 renders fluid and borderless together', () => {
    fixture.componentRef.setInput('fluid', true);
    fixture.componentRef.setInput('appearance', 'borderless');
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(target().classList.contains('fluid')).toBe(true);
    expect(target().classList.contains('appearance-borderless')).toBe(true);
  });

  it('5 removes the borderless class when the appearance goes back to the default', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(target().classList.contains('appearance-borderless')).toBe(true);
    fixture.componentRef.setInput('appearance', 'subtle');
    fixture.detectChanges();
    expect(target().classList.contains('appearance-borderless')).toBe(false);
  });
});
