import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarButton } from './dasar-button';

describe('DasarButton borderless component', () => {
  let fixture: ComponentFixture<DasarButton>;
  let component: DasarButton;
  const buttons = (): HTMLButtonElement[] =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
      '.dasar-button-native',
    ));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarButton],
    }).compileComponents();

    fixture = TestBed.createComponent(DasarButton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('case 1 accepts borderless through the appearance input', () => {
    expect(() => fixture.componentRef.setInput('appearance', 'borderless')).not.toThrow();
    expect(component.appearance).toBe('borderless');
  });

  it('case 2 renders borderless without a default appearance class', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();

    expect(buttons().length).toBe(1);
    for (const button of buttons()) {
      expect(button.classList).toContain('borderless');
      expect(button.classList).not.toContain('solid');
    }
  });

  it('case 3 keeps the default appearance without borderless', () => {
    expect(component.appearance).toBe('solid');
    expect(buttons().length).toBe(1);
    for (const button of buttons()) {
      expect(button.classList).not.toContain('borderless');
    }
    expect(buttons()[0].classList).not.toContain('solid');
  });

  it('case 4 renders fluid together with borderless', () => {
    fixture.componentRef.setInput('fluid', true);
    fixture.componentRef.setInput('appearance', 'borderless');
    expect(() => fixture.detectChanges()).not.toThrow();

    expect(buttons().length).toBe(1);
    for (const button of buttons()) {
      expect(button.classList).toContain('fluid');
      expect(button.classList).toContain('borderless');
    }
  });

  it('case 5 removes borderless when appearance returns to the default', () => {
    fixture.componentRef.setInput('appearance', 'borderless');
    fixture.detectChanges();
    expect(buttons().length).toBe(1);
    for (const button of buttons()) {
      expect(button.classList).toContain('borderless');
    }

    fixture.componentRef.setInput('appearance', 'solid');
    fixture.detectChanges();

    expect(component.appearance).toBe('solid');
    for (const button of buttons()) {
      expect(button.classList).not.toContain('borderless');
    }
  });

  // Case 6 does not apply because this component owns the native button rather than forwarding appearance
});
