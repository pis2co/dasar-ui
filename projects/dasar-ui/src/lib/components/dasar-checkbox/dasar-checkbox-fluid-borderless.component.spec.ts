import { Component, signal, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarCheckbox, DasarCheckboxAppearanceType } from './dasar-checkbox';

@Component({
  standalone: true,
  imports: [DasarCheckbox],
  template: `
    <dasar-checkbox #defaultControl data-case="default" />
    <dasar-checkbox #bareControl data-case="bare" fluid />
    <dasar-checkbox
      #control
      data-case="control"
      [fluid]="fluid()"
      [appearance]="appearance()"
      [value]="checked()"
    />
  `,
})
class DasarCheckboxFluidBorderlessHost {
  @ViewChild('defaultControl') defaultControl!: DasarCheckbox;
  @ViewChild('bareControl') bareControl!: DasarCheckbox;
  @ViewChild('control') control!: DasarCheckbox;
  fluid = signal(false);
  appearance = signal<DasarCheckboxAppearanceType>('outline');
  checked = signal(false);
}

describe('DasarCheckbox fluid and borderless', () => {
  let fixture: ComponentFixture<DasarCheckboxFluidBorderlessHost>;
  let host: DasarCheckboxFluidBorderlessHost;
  const element = (name: string): HTMLElement =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      `[data-case="${name}"]`,
    )!;
  const appearanceElement = (): HTMLElement =>
    element('control').querySelector<HTMLElement>('.dasar-checkbox-box')!;
  const render = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarCheckboxFluidBorderlessHost],
    }).compileComponents();
    fixture = TestBed.createComponent(DasarCheckboxFluidBorderlessHost);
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

  it('8 component reflects checked state on a borderless control', async () => {
    host.appearance.set('borderless');
    await render();
    expect(appearanceElement().classList).toContain('appearance-borderless');
    expect(appearanceElement().classList).not.toContain('checked');
    host.checked.set(true);
    await render();
    expect(appearanceElement().classList).toContain('appearance-borderless');
    expect(appearanceElement().classList).toContain('checked');
    host.checked.set(false);
    await render();
    expect(appearanceElement().classList).not.toContain('checked');
  });
});

