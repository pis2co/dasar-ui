import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DasarButton } from '../dasar-button/dasar-button';
import { DasarPagination } from './dasar-pagination';

describe('DasarPagination borderless component', () => {
  let fixture: ComponentFixture<DasarPagination>;
  let component: DasarPagination;
  const buttons = (): HTMLButtonElement[] =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
      '.dasar-pagination-item .dasar-button-native',
    ));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarPagination],
    }).compileComponents();

    fixture = TestBed.createComponent(DasarPagination);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('display-order', ['pages']);
    fixture.componentRef.setInput('page-count', 3);
    fixture.componentRef.setInput('page', 2);
    await fixture.whenStable();
  });

  it('case 1 accepts borderless through the appearance input', () => {
    expect(() => fixture.componentRef.setInput('appearance', 'borderless')).not.toThrow();
    expect(component.appearance).toBe('borderless');
  });

  it('case 2 renders borderless without a default appearance class', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();

    expect(buttons().length).toBe(5);
    for (const button of buttons()) {
      expect(button.classList).toContain('borderless');
      expect(button.classList).not.toContain('subtle');
    }
  });

  it('case 3 keeps the default appearance without borderless', () => {
    expect(component.appearance).toBe('ghost');
    expect(buttons().length).toBe(5);
    for (const button of buttons()) {
      expect(button.classList).not.toContain('borderless');
    }
    expect(buttons()[2].classList).toContain('subtle');
  });

  it('case 4 renders fluid together with borderless', () => {
    fixture.componentRef.setInput('fluid', true);
    fixture.componentRef.setInput('appearance', 'borderless');
    expect(() => fixture.detectChanges()).not.toThrow();

    const container = (fixture.nativeElement as HTMLElement).querySelector(
      '.dasar-pagination-container',
    ) as HTMLElement;
    expect(container.classList).toContain('fluid');
    expect(buttons().length).toBe(5);
    for (const button of buttons()) {
      expect(button.classList).toContain('borderless');
    }
  });

  it('case 5 removes borderless when appearance returns to the default', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(buttons().length).toBe(5);
    for (const button of buttons()) {
      expect(button.classList).toContain('borderless');
    }

    fixture.componentRef.setInput('appearance', 'ghost');
    fixture.detectChanges();

    expect(component.appearance).toBe('ghost');
    for (const button of buttons()) {
      expect(button.classList).not.toContain('borderless');
    }
    expect(buttons()[2].classList).toContain('subtle');
  });

  it('case 6 forwards borderless to active inactive and navigation item buttons', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();

    const innerButtons = fixture.debugElement.queryAll(By.directive(DasarButton));
    expect(innerButtons.length).toBe(5);
    for (const innerButton of innerButtons) {
      expect(innerButton.injector.get(DasarButton).appearance).toBe('borderless');
      const native = (innerButton.nativeElement as HTMLElement).querySelector(
        '.dasar-button-native',
      ) as HTMLButtonElement;
      expect(native.classList).toContain('borderless');
    }
  });
});
