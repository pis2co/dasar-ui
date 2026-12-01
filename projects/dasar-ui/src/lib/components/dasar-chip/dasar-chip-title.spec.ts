import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChipComponent } from './dasar-chip';
import { DasarThemeService } from '../../services/theme.service';

/**
 * Chip label title under A7, contracts sections 0a and 9.2.
 *
 * The title carries the full label while the label is cut off with an ellipsis. It is part of A7,
 * so it exists only while the new design is on, it follows a change at run time, and a projected
 * label is app content that gets no generated title.
 *
 * What only a browser check can prove: the label really is cut off at each size, the title shows on
 * hover and on long press, and the ellipsis renders where the label overflows.
 */
@Component({
  selector: 'test-chip-title-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `<dasar-chip [label]="label()" [removable]="removable()"></dasar-chip>`,
})
class ChipTitleHostComponent {
  label = signal<string | undefined>('A label long enough to be cut off by the ellipsis');
  removable = signal(false);
}

/** The two projected label shapes are static: a content query does not refresh on a later change */
@Component({
  selector: 'test-chip-title-slot-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `
    <dasar-chip [label]="undefined">
      <span chip-label-slot class="app-label-slot">Slot label</span>
    </dasar-chip>
  `,
})
class ChipTitleSlotHostComponent {}

@Component({
  selector: 'test-chip-title-projection-host',
  standalone: true,
  imports: [DasarChipComponent],
  template: `
    <dasar-chip>
      <span class="app-projected-label">Projected label</span>
    </dasar-chip>
  `,
})
class ChipTitleProjectionHostComponent {}

type Fixture = ComponentFixture<ChipTitleHostComponent>;

const createChip = async (): Promise<Fixture> => {
  await TestBed.configureTestingModule({
    imports: [ChipTitleHostComponent, ChipTitleSlotHostComponent, ChipTitleProjectionHostComponent],
  }).compileComponents();
  const fixture = TestBed.createComponent(ChipTitleHostComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

const labelWrapperOf = (fixture: Fixture): HTMLElement => {
  const element = (fixture.nativeElement as HTMLElement).querySelector(
    '.chip-label-wrapper',
  ) as HTMLElement;
  expect(element, 'the chip must keep its .chip-label-wrapper element').not.toBeNull();
  return element;
};

const service = (): any => TestBed.inject(DasarThemeService) as any;

const designOn = (): void => {
  expect(
    typeof service().setNewDesign,
    'DasarThemeService.setNewDesign is missing, so the design marker cannot be turned on',
  ).toBe('function');
  service().setNewDesign(true);
};

const designOff = (): void => {
  if (typeof service().setNewDesign === 'function') {
    service().setNewDesign(false);
  }
  document.documentElement.removeAttribute('data-dasar-design');
};

describe('DasarChip label title under A7', () => {
  let fixture: Fixture;

  afterEach(() => {
    designOff();
    TestBed.resetTestingModule();
  });

  it('gives the label the full text as its title with the design on', async () => {
    // the module is configured inside createChip, so the setting is turned on after it
    fixture = await createChip();
    designOn();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      labelWrapperOf(fixture).getAttribute('title'),
      'contracts section 9.2 puts the full label in a title on .chip-label-wrapper so a cut off label is reachable by hover and by long press with the design on',
    ).toBe(fixture.componentInstance.label());
  });

  it('adds no title with the design off', async () => {
    fixture = await createChip();
    expect(
      labelWrapperOf(fixture).getAttribute('title'),
      'the generated title is part of A7, so it must not appear with the design off',
    ).toBeNull();
  });

  it('follows a change of the design setting at run time', async () => {
    fixture = await createChip();
    expect(labelWrapperOf(fixture).getAttribute('title')).toBeNull();

    designOn();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      labelWrapperOf(fixture).getAttribute('title'),
      'the title must follow a change of the design setting at run time, so it is read from the newDesign signal',
    ).toBe(fixture.componentInstance.label());

    designOff();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      labelWrapperOf(fixture).getAttribute('title'),
      'the title must disappear when the design setting goes back off at run time',
    ).toBeNull();
  });

  it('adds no title for a projected chip-label-slot label', async () => {
    designOn();
    const slotFixture = TestBed.createComponent(ChipTitleSlotHostComponent);
    slotFixture.detectChanges();
    await slotFixture.whenStable();
    const wrapper = (slotFixture.nativeElement as HTMLElement).querySelector(
      '.chip-label-wrapper',
    ) as HTMLElement;
    expect(
      wrapper.querySelector('.app-label-slot'),
      'the slot content must keep projecting into .chip-label-wrapper',
    ).not.toBeNull();
    expect(
      wrapper.getAttribute('title'),
      'a projected label is app content and gets no generated title',
    ).toBeNull();
  });

  it('adds no title for a default projection label', async () => {
    designOn();
    const projectionFixture = TestBed.createComponent(ChipTitleProjectionHostComponent);
    projectionFixture.detectChanges();
    await projectionFixture.whenStable();
    const wrapper = (projectionFixture.nativeElement as HTMLElement).querySelector(
      '.chip-label-wrapper',
    ) as HTMLElement;
    expect(
      wrapper.querySelector('.app-projected-label'),
      'the default projection must keep projecting into .chip-label-wrapper',
    ).not.toBeNull();
    expect(
      wrapper.getAttribute('title'),
      'a default projection is app content and gets no generated title',
    ).toBeNull();
  });

  it('keeps the label text rendered with the design on', async () => {
    fixture = await createChip();
    designOn();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(labelWrapperOf(fixture).textContent?.trim()).toBe(fixture.componentInstance.label());
    fixture.componentInstance.label.set('Short');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(labelWrapperOf(fixture).textContent?.trim()).toBe('Short');
    expect(
      labelWrapperOf(fixture).getAttribute('title'),
      'the title must follow the label at run time',
    ).toBe('Short');
  });
});
