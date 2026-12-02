import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DasarCardComponent } from './dasar-card/dasar-card';
import { DasarDrawerComponent } from './dasar-drawer/dasar-drawer';
import { DasarModalComponent } from './dasar-modal/dasar-modal';

/**
 * The footer of card, modal and drawer takes the same padding and gap as the header, in both
 * designs, and an app padding or gap variable still wins. Equal drawn spacing is measured in a
 * real browser
 */
@Component({ imports: [DasarCardComponent], template: `<dasar-card label="T">b</dasar-card>` })
class CardHost {}
@Component({
  imports: [DasarModalComponent],
  template: `<button class="launch" [dasarModalTrigger]="tpl">Open</button
    ><ng-template #tpl><dasar-modal label="T">b</dasar-modal></ng-template>`,
})
class ModalHost {}
@Component({
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" label="T">b</dasar-drawer>`,
})
class DrawerHost {}

const squash = (text: string): string => text.replace(/\s+/g, '').replace(/["']/g, '');

const render = async (host: new () => object): Promise<void> => {
  const fixture = TestBed.createComponent(host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.launch')?.click();
  await new Promise((resolve) => setTimeout(resolve, 60));
  fixture.detectChanges();
  await fixture.whenStable();
};

/** Rules whose selector ends with the given part, split by whether the design scopes them */
const rules = (design: boolean, ending: string, ...fragments: string[]): string[] => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join(String.fromCharCode(10));
  return Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selector]) => {
      const s = squash(selector);
      return (
        s.includes('data-dasar-design') === design &&
        s.split(',').some((part) => part.endsWith(squash(ending))) &&
        fragments.every((fragment) => s.includes(squash(fragment)))
      );
    })
    .map(([, , body]) => ';' + squash(body) + ';');
};

const expectDeclared = (bodies: string[], declaration: string, label: string): void => {
  expect(
    bodies.some((body) => body.includes(';' + squash(declaration) + ';')),
    `${label} must declare ${declaration}, found ${bodies.join(' | ') || 'no rule'}`,
  ).toBe(true);
};

const OFF = 'var(--dasar-space-base)var(--dasar-space-4)';

describe('footer spacing equals the header', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document
      .querySelectorAll('dasar-card,dasar-modal,dasar-drawer,.dasar-overlay-backdrop')
      .forEach((element) => element.remove());
  });

  for (const [name, host] of [
    ['card', CardHost],
    ['modal', ModalHost],
  ] as const) {
    const header = `.dasar-${name}-header`;
    const actions = `.dasar-${name}-actions`;
    const variable = (part: string) => `--dasar-${name}-${part}`;

    it(`${name} footer takes the header padding with the design off`, async () => {
      await render(host);
      expectDeclared(
        rules(false, actions, 'spacing-normal'),
        `padding: var(${variable('normal-actions-padding')}, var(--dasar-space-base) var(--dasar-space-4))`,
        `${name} normal footer`,
      );
      expectDeclared(
        rules(false, actions, 'spacing-compact'),
        `padding: var(${variable('compact-actions-padding')}, var(--dasar-space-base))`,
        `${name} compact footer`,
      );
    });

    it(`${name} header and footer take the design spacing with the design on`, async () => {
      await render(host);
      const y = `var(${variable('normal-header-padding-vertical')}, var(--dasar-ds-space-8))`;
      const x = `var(${variable('normal-header-padding-horizontal')}, var(--dasar-ds-space-8))`;
      const start = `var(${variable('normal-header-padding-horizontal')}, var(--dasar-ds-space-16))`;
      const normal = rules(true, header, 'spacing-normal');
      // 8px above, below and at the end, 16px at the start
      expectDeclared(normal, `padding: ${y} ${x} ${y} ${start}`, `${name} normal header`);
      // the close margins read these, so they must move with the padding
      expectDeclared(normal, `${variable('current-header-padding-y')}: ${y}`, `${name} close y`);
      expectDeclared(normal, `${variable('current-header-padding-x')}: ${x}`, `${name} close x`);
      expectDeclared(
        rules(true, actions, 'spacing-normal'),
        `padding: var(${variable('normal-actions-padding')}, var(--dasar-ds-space-16))`,
        `${name} normal footer`,
      );
      // 8px on every side, the same as the compact body and footer
      const compact = `var(${variable('compact-header-padding')}, var(--dasar-ds-space-8))`;
      expectDeclared(
        rules(true, header, 'spacing-compact'),
        `padding: ${compact}`,
        'compact header',
      );
      expectDeclared(
        rules(true, actions, 'spacing-compact'),
        `padding: var(${variable('compact-actions-padding')}, var(--dasar-ds-space-8))`,
        'compact footer',
      );
    });
  }

  it('drawer footer takes the header padding in both designs', async () => {
    await render(DrawerHost);
    expectDeclared(
      rules(false, '.dasar-drawer-header'),
      `padding: var(--dasar-drawer-header-padding, ${OFF})`,
      'drawer header off',
    );
    expectDeclared(
      rules(false, '.dasar-drawer-actions'),
      `padding: var(--dasar-drawer-actions-padding, ${OFF})`,
      'drawer footer off',
    );
    const on = 'var(--dasar-ds-space-16)';
    expectDeclared(
      rules(true, '.dasar-drawer-header'),
      'padding: var(--dasar-drawer-header-padding, var(--dasar-ds-space-8) var(--dasar-ds-space-8) var(--dasar-ds-space-8) var(--dasar-ds-space-16))',
      'drawer header on',
    );
    expectDeclared(
      rules(true, '.dasar-drawer-actions'),
      `padding: var(--dasar-drawer-actions-padding, ${on})`,
      'drawer footer on',
    );
  });

  for (const [name, host] of [
    ['modal', ModalHost],
    ['drawer', DrawerHost],
  ] as const) {
    it(`${name} footer buttons use the card gap with the design off`, async () => {
      await render(host);
      const gap = `gap: var(--dasar-${name}-actions-gap, var(--dasar-space-base))`;
      expectDeclared(rules(false, `.dasar-${name}-actions`), gap, `${name} row`);
      expectDeclared(
        rules(false, '>div[action-slot]', `dasar-${name}-actions`),
        gap,
        `${name} wrapper`,
      );
    });
  }
});
