import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DasarCardComponent } from './dasar-card/dasar-card';
import { DasarDrawerComponent } from './dasar-drawer/dasar-drawer';
import { DasarListComponent } from './dasar-list/dasar-list';
import { DasarMenuComponent } from './dasar-menu/dasar-menu';
import { DasarModalComponent } from './dasar-modal/dasar-modal';
import { DasarTabsComponent } from './dasar-tabs/dasar-tabs';

/**
 * The matching curve rule: a part tucked into a container corner draws the container radius minus
 * the gap minus the border width, never below zero. A container without a border subtracts none
 *
 * These checks read the emitted rules. The drawn curves are measured in a real browser
 */
const squash = (text: string): string => text.replace(/\s+/g, '').replace(/["']/g, '');

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const pattern = (radius: string, gap: string, border: string): RegExp =>
  new RegExp(
    escape(squash('max(0px,')) + '(calc\\()?' + escape(squash(`${radius}-${gap}-${border}`)),
  );

@Component({
  imports: [DasarCardComponent],
  template: `<dasar-card closable label="T">b</dasar-card>`,
})
class CardHost {}
@Component({
  imports: [DasarModalComponent],
  template: `<button class="launch" [dasarModalTrigger]="tpl">Open</button
    ><ng-template #tpl><dasar-modal label="T">b</dasar-modal></ng-template>`,
})
class ModalStyleHost {}
@Component({
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" label="T">b</dasar-drawer>`,
})
class DrawerHost {}
@Component({ imports: [DasarListComponent], template: `<dasar-list bordered>b</dasar-list>` })
class ListHost {}
@Component({
  imports: [DasarMenuComponent],
  template: `<button class="launch" [dasarMenuTrigger]="tpl">Open</button
    ><ng-template #tpl><dasar-menu [items]="[]" /></ng-template>`,
})
class MenuHost {}
@Component({
  imports: [DasarTabsComponent],
  template: `<dasar-tabs [items]="['a', 'b']"></dasar-tabs>`,
})
class TabsHost {}

/** Component styles exist once the component has rendered, so overlays are opened first */
const stylesOf = async (host: new () => object): Promise<string> => {
  const fixture = TestBed.createComponent(host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.launch')?.click();
  await new Promise((resolve) => setTimeout(resolve, 60));
  fixture.detectChanges();
  await fixture.whenStable();
  return Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join(String.fromCharCode(10));
};

/** Every declaration block whose selector holds all the given fragments */
const blocks = (css: string, ...fragments: string[]): string[] =>
  Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selector]) => fragments.every((f) => squash(selector).includes(squash(f))))
    .map(([, , body]) => squash(body));

const expectBlock = (css: string, fragments: string[], expected: RegExp | string): void => {
  const found = blocks(css, ...fragments);
  expect(found.length, `no rule for ${fragments.join(' ')}`).toBeGreaterThan(0);
  const ok = found.some((body) =>
    typeof expected === 'string' ? body.includes(squash(expected)) : expected.test(body),
  );
  expect(ok, `${fragments.join(' ')} must declare ${expected}, found ${found.join(' | ')}`).toBe(
    true,
  );
};

describe('matching curve corners', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('card close subtracts the gap and the card border, and no border when borderless', async () => {
    const css = await stylesOf(CardHost);
    expectBlock(
      css,
      ['.dasar-card-close .dasar-button-native.icon-only'],
      pattern(
        'var(--dasar-card-current-radius)',
        'var(--dasar-space-1)',
        'var(--dasar-card-current-border,0px)',
      ),
    );
    expectBlock(
      css,
      ['data-dasar-design', '.dasar-card-close .dasar-button-native.icon-only'],
      pattern(
        'var(--dasar-card-current-radius)',
        'var(--dasar-ds-space-4)',
        'var(--dasar-card-current-border,0px)',
      ),
    );
    for (const name of ['outline', 'elevated']) {
      expectBlock(
        css,
        [`.dasar-card-container.appearance-${name}`],
        '--dasar-card-current-border:1px',
      );
    }
    expectBlock(
      css,
      ['.dasar-card-container.appearance-borderless'],
      '--dasar-card-current-border:0px',
    );
    expect(
      blocks(css, 'data-dasar-design', '.radius-lg', '.dasar-card-close'),
      'the per radius half table no longer sets the close corner',
    ).toEqual([]);
  });

  it('modal close subtracts the inset and the modal border', async () => {
    const css = await stylesOf(ModalStyleHost);
    expectBlock(
      css,
      ['.dasar-modal-close.built-in .dasar-button-native.icon-only'],
      pattern(
        'var(--dasar-modal-current-radius)',
        'var(--dasar-modal-current-close-inset)',
        'var(--dasar-modal-current-border,0px)',
      ),
    );
    for (const name of ['outline', 'elevated']) {
      expectBlock(
        css,
        [`.dasar-modal-container.appearance-${name}`],
        '--dasar-modal-current-border:1px',
      );
    }
    expectBlock(
      css,
      ['.dasar-modal-container.appearance-borderless'],
      '--dasar-modal-current-border:0px',
    );
    expect(blocks(css, 'data-dasar-design', '.radius-lg', '.dasar-modal-close')).toEqual([]);
  });

  it('drawer close follows a rounded corner and moves 1px on the side without a border', async () => {
    const css = await stylesOf(DrawerHost);
    const radius = pattern(
      'var(--dasar-drawer-radius,var(--dasar-ds-radius-8))',
      'var(--dasar-drawer-current-close-inset)',
      '1px',
    );
    // the close sits at the header padding, 16px relaxed and 8px compact, and moves 1px on the side
    // without a border
    const plusOne = 'calc(var(--dasar-drawer-current-close-offset) + 1px)';
    for (const side of [
      '.placement-left:dir(ltr)',
      '.placement-right:dir(rtl)',
      '.placement-bottom',
    ]) {
      expectBlock(css, ['data-dasar-design', side, '.dasar-button-native.icon-only'], radius);
    }
    for (const side of ['.placement-left:dir(ltr)', '.placement-right:dir(rtl)']) {
      expectBlock(
        css,
        ['data-dasar-design', side, '.dasar-drawer-close.built-in'],
        `inset-block-start:${plusOne}`,
      );
    }
    expectBlock(
      css,
      ['data-dasar-design', '.placement-bottom', '.dasar-drawer-close.built-in'],
      `inset-inline-end:${plusOne}`,
    );
  });

  it('menu first and last items follow the panel curve and keep the app item radius first', async () => {
    const css = await stylesOf(MenuHost);
    const value = pattern(
      'var(--dasar-menu-current-radius)',
      'var(--dasar-menu-current-padding)',
      'var(--dasar-menu-current-border,0px)',
    );
    for (const [child, corner] of [
      ['first-child', 'border-top-left-radius'],
      ['first-child', 'border-top-right-radius'],
      ['last-child', 'border-bottom-left-radius'],
      ['last-child', 'border-bottom-right-radius'],
    ]) {
      expectBlock(css, [`.dasar-menu-panel>.dasar-menu-item:${child}`], value);
      expectBlock(
        css,
        [`.dasar-menu-panel>.dasar-menu-item:${child}`],
        `${corner}:var(--dasar-menu-item-radius,`,
      );
    }
    expectBlock(css, ['.dasar-menu-panel.appearance-none'], '--dasar-menu-current-border:0px');
    expectBlock(css, ['.dasar-menu-panel.fluid'], '--dasar-menu-current-padding:0px');
  });

  it('tabs triggers and scroll buttons sit inside the list curve', async () => {
    const css = await stylesOf(TabsHost);
    expectBlock(
      css,
      ['.dasar-tab-trigger-btn .dasar-button-native', ':not(.appearance-outline)'],
      pattern(
        'var(--dasar-tabs-current-radius)',
        'var(--dasar-tabs-current-list-padding,0px)',
        'var(--dasar-tabs-current-border,0px)',
      ),
    );
    expectBlock(
      css,
      ['.dasar-tabs-scroll-btn .dasar-button-native', ':not(.appearance-outline)'],
      /max\(0px,(calc\()?var\(--dasar-tabs-current-radius\)-var\(--dasar-tabs-current-border,0px\)/,
    );
    for (const name of ['solid', 'elevated']) {
      expectBlock(
        css,
        [`.dasar-tabs-container.appearance-${name} .dasar-tabs-list-wrapper`],
        '--dasar-tabs-current-border:1px',
      );
    }
  });

  it('bordered list header and footer sit inside the border curve', async () => {
    const css = await stylesOf(ListHost);
    const value = /max\(0px,(calc\()?var\(--dasar-list-current-radius\)-1px/;
    expectBlock(css, ['.dasar-list-container.bordered>.dasar-list-header'], value);
    expectBlock(css, ['.dasar-list-container.bordered>.dasar-list-footer'], value);
    expectBlock(css, ['.dasar-list-container.radius-lg'], '--dasar-list-current-radius:');
  });
});
