import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarChip } from './dasar-chip';

@Component({ imports: [DasarChip], template: `<dasar-chip label="Plain"></dasar-chip>` })
class Plain {}

@Component({
  imports: [DasarChip],
  template: `<dasar-chip label="Clickable" (onClick)="n = n + 1"></dasar-chip>`,
})
class Clickable {
  n = 0;
}

@Component({
  imports: [DasarChip],
  template: `<dasar-chip label="Removable" [removable]="true"></dasar-chip>`,
})
class Removable {}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};
const container = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('.dasar-chip-container') as HTMLElement;

describe('dasar-chip passive (no hover unless it can act)', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('is passive with no click handler and no remove control', async () => {
    expect(container(await render(Plain)).classList).toContain('passive');
  });

  it('is interactive when something listens to onClick', async () => {
    expect(container(await render(Clickable)).classList).not.toContain('passive');
  });

  it('is interactive when it is removable', async () => {
    expect(container(await render(Removable)).classList).not.toContain('passive');
  });
});
