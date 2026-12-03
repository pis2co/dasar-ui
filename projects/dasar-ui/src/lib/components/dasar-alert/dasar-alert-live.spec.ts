import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarAlert } from './dasar-alert';

@Component({
  imports: [DasarAlert],
  template: `<dasar-alert variant="warning" title="Note">Text</dasar-alert>`,
})
class Plain {}

@Component({
  imports: [DasarAlert],
  template: `<dasar-alert [variant]="variant()" [live]="live()" title="Note">Text</dasar-alert>`,
})
class Live {
  variant = signal<'warning' | 'success'>('warning');
  live = signal(false);
}

const render = async <T>(type: new () => T): Promise<ComponentFixture<T>> => {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};
const role = (f: ComponentFixture<unknown>) =>
  f.nativeElement.querySelector('dasar-alert').getAttribute('role');

describe('dasar-alert live', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('keeps its role by default', async () => {
    expect(role(await render(Plain))).toBe('alert');
  });

  it('has no role when live is false, for each variant', async () => {
    const f = await render(Live);
    expect(role(f)).toBeNull();
    f.componentInstance.variant.set('success');
    f.detectChanges();
    expect(role(f)).toBeNull();
  });

  it('follows a change while shown', async () => {
    const f = await render(Live);
    f.componentInstance.live.set(true);
    f.detectChanges();
    expect(role(f)).toBe('alert');
  });
});
