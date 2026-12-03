import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DasarAlertComponent } from './dasar-alert/dasar-alert';
import { DasarCardComponent } from './dasar-card/dasar-card';
import { DasarDrawerComponent } from './dasar-drawer/dasar-drawer';
import { DasarModalComponent } from './dasar-modal/dasar-modal';
import { DASAR_THEME_PROVIDER } from './dasar-theme-provider/dasar-theme-provider';

/**
 * One corner size for containers and controls: card and modal default to md, and with the new design
 * on each size name means the same pixels as it does on a button
 */
const SCALE = { none: '0', xs: '4', sm: '4', md: '8', lg: '12', xl: '16', full: 'full' };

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

@Component({ imports: [DasarAlertComponent], template: `<dasar-alert title="T">b</dasar-alert>` })
class AlertHost {}

const render = async (host: new () => object): Promise<void> => {
  const fixture = TestBed.createComponent(host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.launch')?.click();
  await new Promise((resolve) => setTimeout(resolve, 60));
  fixture.detectChanges();
  await fixture.whenStable();
};

const squash = (text: string): string => text.replace(/\s+/g, '').replace(/["']/g, '');

const designBlocks = (...fragments: string[]): string[] => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join(String.fromCharCode(10));
  return Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selector]) =>
      ['data-dasar-design', ...fragments].every((f) => squash(selector).includes(squash(f))),
    )
    .map(([, , body]) => squash(body));
};

describe('one container corner size', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document
      .querySelectorAll('dasar-alert,dasar-card,dasar-modal,dasar-drawer,.dasar-overlay-backdrop')
      .forEach((element) => element.remove());
  });

  for (const [name, host] of [
    ['card', CardHost],
    ['modal', ModalHost],
  ] as const) {
    it(`${name} uses md when no radius is given`, async () => {
      await render(host);
      const container = document.querySelector(`.dasar-${name}-container`);
      expect(container?.classList.contains('radius-md'), container?.className).toBe(true);
    });

    it(`${name} keeps an app config radius over the default`, async () => {
      TestBed.configureTestingModule({
        providers: [
          {
            provide: DASAR_THEME_PROVIDER,
            useValue: { componentConfig: { [name]: { radius: 'lg' } } },
          },
        ],
      });
      await render(host);
      const container = document.querySelector(`.dasar-${name}-container`);
      expect(container?.classList.contains('radius-lg'), container?.className).toBe(true);
    });

    it(`${name} uses the button scale with the design on`, async () => {
      await render(host);
      for (const [size, token] of Object.entries(SCALE)) {
        const bodies = designBlocks(`.dasar-${name}-container.radius-${size}`);
        expect(
          bodies.some((body) =>
            body.includes(`var(--dasar-${name}-radius-${size},var(--dasar-ds-radius-${token}))`),
          ),
          `${size} must be ${token}, found ${bodies.join(' | ')}`,
        ).toBe(true);
      }
    });
  }

  it('alert uses the same scale with the design on and keeps app variables first', async () => {
    await render(AlertHost);
    for (const [size, token] of Object.entries(SCALE)) {
      const token_ = `var(--dasar-ds-radius-${token})`;
      const chain =
        size === 'md'
          ? `var(--dasar-alert-radius-md,var(--dasar-alert-radius,${token_}))`
          : `var(--dasar-alert-radius-${size},${token_})`;
      const bodies = designBlocks(`.dasar-alert-container.radius-${size}`);
      expect(
        bodies.some((body) => body.includes(chain)),
        `${size} must declare ${chain}, found ${bodies.join(' | ')}`,
      ).toBe(true);
    }
  });

  it('drawer page facing corners and their close curve start from 8px', async () => {
    await render(DrawerHost);
    const bodies = designBlocks('.dasar-drawer-container.placement-');
    const radii = bodies.filter((body) => body.includes('--dasar-drawer-radius'));
    expect(radii.length).toBeGreaterThanOrEqual(5);
    for (const body of radii) {
      expect(body).toContain('var(--dasar-drawer-radius,var(--dasar-ds-radius-8))');
      expect(body).not.toContain('--dasar-ds-radius-16');
    }
  });
});
