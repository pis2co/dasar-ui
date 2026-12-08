import { Component, signal, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarTextarea, DasarTextareaAppearanceType } from './dasar-textarea';

@Component({
  standalone: true,
  imports: [DasarTextarea],
  template: `
    <dasar-textarea #defaultControl data-case="default" />
    <dasar-textarea #bareControl data-case="bare" fluid />
    <dasar-textarea
      #control
      data-case="control"
      [fluid]="fluid()"
      [appearance]="appearance()"
      [full-width]="fullWidth()"
    />
  `,
})
class DasarTextareaFluidBorderlessHost {
  @ViewChild('defaultControl') defaultControl!: DasarTextarea;
  @ViewChild('bareControl') bareControl!: DasarTextarea;
  @ViewChild('control') control!: DasarTextarea;
  fluid = signal(false);
  appearance = signal<DasarTextareaAppearanceType>('outline');
  fullWidth = signal(false);
}

describe('DasarTextarea fluid and borderless', () => {
  let fixture: ComponentFixture<DasarTextareaFluidBorderlessHost>;
  let host: DasarTextareaFluidBorderlessHost;
  const element = (name: string): HTMLElement =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      `[data-case="${name}"]`,
    )!;
  const appearanceElement = (): HTMLElement =>
    element('control').querySelector<HTMLElement>('.dasar-textarea-container')!;
  const render = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarTextareaFluidBorderlessHost],
    }).compileComponents();
    fixture = TestBed.createComponent(DasarTextareaFluidBorderlessHost);
    host = fixture.componentInstance;
    await render();
  });

  it('1 unit defaults fluid to false', () => {
    expect(fixture.componentInstance.defaultControl.fluid).toBe(false);
  });

  it('2 unit transforms a bare fluid attribute to true', () => {
    expect(fixture.componentInstance.bareControl.fluid).toBe(true);
  });

  it('3 component applies fluid to the host only when enabled', async () => {
    expect(element('default').classList).not.toContain('fluid');
    expect(element('bare').classList).toContain('fluid');
    host.fluid.set(true);
    await render();
    expect(element('control').classList).toContain('fluid');
    host.fluid.set(false);
    await render();
    expect(element('control').classList).not.toContain('fluid');
  });

  it('4 unit accepts borderless appearance', async () => {
    host.appearance.set('borderless');
    await render();
    expect(host.control.appearance).toBe('borderless');
  });

  it('5 component renders borderless on the appearance element', async () => {
    host.appearance.set('borderless');
    await render();
    expect(appearanceElement().classList).toContain('appearance-borderless');
    expect(appearanceElement().classList).not.toContain('appearance-outline');
  });

  it('6 component combines fluid and borderless', async () => {
    host.fluid.set(true);
    host.appearance.set('borderless');
    await render();
    expect(element('control').classList).toContain('fluid');
    expect(appearanceElement().classList).toContain('appearance-borderless');
  });

  it('7 component replaces borderless when appearance returns to outline', async () => {
    host.appearance.set('borderless');
    await render();
    expect(appearanceElement().classList).toContain('appearance-borderless');
    host.appearance.set('outline');
    await render();
    expect(appearanceElement().classList).not.toContain('appearance-borderless');
    expect(appearanceElement().classList).toContain('appearance-outline');
  });

  it('10 unit keeps fluid and full-width independent', async () => {
    expect(host.control.fluid).toBe(false);
    expect(host.control.fullWidth).toBe(false);
    host.fluid.set(true);
    await render();
    expect(host.control.fluid).toBe(true);
    expect(host.control.fullWidth).toBe(false);
    host.fullWidth.set(true);
    await render();
    expect(host.control.fluid).toBe(true);
    expect(host.control.fullWidth).toBe(true);
    host.fluid.set(false);
    await render();
    expect(host.control.fluid).toBe(false);
    expect(host.control.fullWidth).toBe(true);
    host.fullWidth.set(false);
    await render();
    expect(host.control.fluid).toBe(false);
    expect(host.control.fullWidth).toBe(false);
  });
});

