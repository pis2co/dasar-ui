import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarDatepicker } from './dasar-datepicker';

describe('datepicker borderless appearance, component', () => {
  let fixture: ComponentFixture<DasarDatepicker>;

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const trigger = (): HTMLElement => root().querySelector('.dasar-datepicker-trigger') as HTMLElement;
  const calendar = (): HTMLElement | null => root().querySelector('.dasar-calendar-container');

  const openDropdown = async (): Promise<void> => {
    trigger().click();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DasarDatepicker] }).compileComponents();
    fixture = TestBed.createComponent(DasarDatepicker);
    fixture.detectChanges();
  });

  it('1 accepts appearance borderless without an error', () => {
    expect(() => {
      fixture.componentRef.setInput('appearance', 'borderless');
      fixture.detectChanges();
    }).not.toThrow();
    expect(fixture.componentInstance.appearance).toBe('borderless');
  });

  it('2 adds appearance-borderless to .dasar-datepicker-trigger and drops appearance-outline', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(trigger().classList.contains('appearance-borderless')).toBe(true);
    expect(trigger().classList.contains('appearance-outline')).toBe(false);
  });

  it('3 has no borderless class with the default appearance', () => {
    expect(trigger().classList.contains('appearance-borderless')).toBe(false);
  });

  it('4 renders fluid and borderless together', () => {
    fixture.componentRef.setInput('fluid', true);
    fixture.componentRef.setInput('appearance', 'borderless');
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(root().querySelector('.dasar-datepicker-container')?.classList.contains('fluid')).toBe(true);
    expect(trigger().classList.contains('appearance-borderless')).toBe(true);
  });

  it('5 removes the borderless class when the appearance goes back to the default', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(trigger().classList.contains('appearance-borderless')).toBe(true);
    fixture.componentRef.setInput('appearance', 'outline');
    fixture.detectChanges();
    expect(trigger().classList.contains('appearance-borderless')).toBe(false);
  });

  it('6 keeps the calendar in the dropdown borderless, for the default and for borderless', async () => {
    await openDropdown();
    expect(calendar()?.classList.contains('appearance-borderless')).toBe(true);
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(calendar()?.classList.contains('appearance-borderless')).toBe(true);
  });
});
