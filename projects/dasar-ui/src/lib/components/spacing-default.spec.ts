import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DasarThemeService } from '../services/theme.service';
import { DasarCard } from './dasar-card/dasar-card';
import { DasarDrawerComponent } from './dasar-drawer/dasar-drawer';
import { DasarTabs } from './dasar-tabs/dasar-tabs';
import { DasarTree } from './dasar-tree/dasar-tree';

/**
 * With the new design on, the default spacing is relaxed. With it off the default stays normal.
 * `relaxed` is the new name of `normal`, and `normal` keeps working
 */
@Component({ imports: [DasarCard], template: `<dasar-card></dasar-card>` })
class CardDefault {}
@Component({ imports: [DasarCard], template: `<dasar-card spacing="relaxed"></dasar-card>` })
class CardRelaxed {}
@Component({ imports: [DasarCard], template: `<dasar-card spacing="normal"></dasar-card>` })
class CardNormal {}
@Component({ imports: [DasarCard], template: `<dasar-card spacing="compact"></dasar-card>` })
class CardCompact {}
@Component({
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" label="Title"><p>Body</p></dasar-drawer>`,
})
class DrawerDefault {}
@Component({
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" spacing="relaxed" label="Title"
    ><p>Body</p></dasar-drawer
  >`,
})
class DrawerRelaxed {}
@Component({ imports: [DasarTabs], template: `<dasar-tabs></dasar-tabs>` })
class TabsDefault {}
@Component({ imports: [DasarTabs], template: `<dasar-tabs spacing="relaxed"></dasar-tabs>` })
class TabsRelaxed {}
@Component({ imports: [DasarTree], template: `<dasar-tree></dasar-tree>` })
class TreeDefault {}
@Component({ imports: [DasarTree], template: `<dasar-tree spacing="relaxed"></dasar-tree>` })
class TreeRelaxed {}

const render = async <T>(host: Type<T>, design: boolean): Promise<ComponentFixture<T>> => {
  TestBed.inject(DasarThemeService).setNewDesign(design);
  const fixture = TestBed.createComponent(host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const classes = (fixture: ComponentFixture<unknown>, selector: string): string[] =>
  Array.from(
    (
      (fixture.debugElement.query(By.css(selector))?.nativeElement ??
        document.querySelector(selector)) as HTMLElement
    ).classList,
  ).filter((name) => name.startsWith('spacing-'));

const CASES: [string, Type<unknown>, Type<unknown>, string, string][] = [
  ['card', CardDefault, CardRelaxed, '.dasar-card-container', 'card'],
  ['tabs', TabsDefault, TabsRelaxed, '.dasar-tabs-container', 'tabs'],
  ['tree', TreeDefault, TreeRelaxed, '.dasar-tree-container', 'tree'],
  ['drawer', DrawerDefault, DrawerRelaxed, '.dasar-drawer-container', 'drawer'],
];

describe('default spacing', () => {
  afterEach(() => {
    TestBed.inject(DasarThemeService).setNewDesign(false);
    TestBed.resetTestingModule();
    document.body.innerHTML = '';
  });

  for (const [name, Default, Relaxed, selector] of CASES) {
    it(`${name} defaults to normal with the design off`, async () => {
      const fixture = await render(Default, false);
      expect(classes(fixture, selector)).toEqual(['spacing-normal']);
    });

    it(`${name} defaults to relaxed with the design on`, async () => {
      const fixture = await render(Default, true);
      expect(classes(fixture, selector).sort()).toEqual(['spacing-normal', 'spacing-relaxed']);
    });

    it(`${name} relaxed keeps the normal class and adds its own, in both designs`, async () => {
      for (const design of [false, true]) {
        const fixture = await render(Relaxed, design);
        expect(classes(fixture, selector).sort(), `design ${design}`).toEqual([
          'spacing-normal',
          'spacing-relaxed',
        ]);
        fixture.destroy();
      }
    });
  }

  it('card keeps an explicit normal and compact with the design on', async () => {
    expect(classes(await render(CardNormal, true), '.dasar-card-container')).toEqual([
      'spacing-normal',
    ]);
    expect(classes(await render(CardCompact, true), '.dasar-card-container')).toEqual([
      'spacing-compact',
    ]);
  });

  it('the design switched while shown moves the default', async () => {
    const fixture = await render(CardDefault, false);
    expect(classes(fixture, '.dasar-card-container')).toEqual(['spacing-normal']);
    TestBed.inject(DasarThemeService).setNewDesign(true);
    fixture.detectChanges();
    expect(classes(fixture, '.dasar-card-container').sort()).toEqual([
      'spacing-normal',
      'spacing-relaxed',
    ]);
  });
});
