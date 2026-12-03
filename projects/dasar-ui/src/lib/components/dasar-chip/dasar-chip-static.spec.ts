import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChip } from './dasar-chip';

@Component({
  imports: [DasarChip],
  template: `<div (click)="outer = outer + 1">
    <dasar-chip static label="Latest" icon-name="check" (onClick)="own = own + 1"></dasar-chip>
  </div>`,
})
class Static {
  outer = 0;
  own = 0;
}

@Component({ imports: [DasarChip], template: `<dasar-chip label="Latest"></dasar-chip>` })
class Plain {}

@Component({
  imports: [DasarChip],
  template: `<dasar-chip static removable label="Tag"></dasar-chip>`,
})
class StaticRemovable {}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};
const main = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('.dasar-button-native') as HTMLElement;

describe('dasar-chip static', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('is a button by default', async () => {
    expect(main(await render(Plain)).tagName).toBe('BUTTON');
  });

  it('holds no control and still draws the icon and the label', async () => {
    const f = await render(Static);
    expect(main(f).tagName).toBe('SPAN');
    expect(main(f).textContent?.trim()).toBe('Latest');
    expect(f.nativeElement.querySelector('.chip-icon')).not.toBeNull();
    expect(f.nativeElement.querySelector('button, [tabindex], a')).toBeNull();
  });

  it('does not emit onClick and lets the click reach the parent', async () => {
    const f = await render(Static);
    main(f).click();
    expect(f.componentInstance.own).toBe(0);
    expect(f.componentInstance.outer).toBe(1);
  });

  it('keeps the remove button when removable', async () => {
    const f = await render(StaticRemovable);
    expect(f.nativeElement.querySelectorAll('button').length).toBe(1);
    expect(f.nativeElement.querySelector('button.chip-close-wrapper')).not.toBeNull();
  });
});
