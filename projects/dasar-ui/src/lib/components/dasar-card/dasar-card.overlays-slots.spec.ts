import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarCardComponent } from './dasar-card';
import { provideExitAnimationManager } from 'ng-primitives/internal';
import { NgpDialogRef } from 'ng-primitives/dialog';
import {
  DasarModal,
  DasarModalActionSlot,
  DasarModalCloseSlot,
  DasarModalHeaderSlot,
  DasarModalTrigger,
} from '../dasar-modal/dasar-modal';
import {
  DasarDrawer,
  DasarDrawerActionSlot,
  DasarDrawerCloseableSlot,
  DasarDrawerHeaderSlot,
} from '../dasar-drawer/dasar-drawer';

/**
 * Cards 6 and 7 of the card test list in CONTRACTS.md
 *
 * The modal and drawer directives are imported next to the card ones on purpose:
 * an attribute such as `action-slot` then carries every matching directive, which
 * is how a nested component used to make the outer card draw an empty section
 */

@Component({
  standalone: true,
  imports: [
    DasarCardComponent,
    DasarModal,
    DasarModalHeaderSlot,
    DasarModalCloseSlot,
    DasarModalActionSlot,
    DasarModalTrigger,
    DasarDrawer,
    DasarDrawerHeaderSlot,
    DasarDrawerCloseableSlot,
    DasarDrawerActionSlot,
  ],
  // a modal placed without its trigger also needs the dialog reference the trigger provides
  providers: [
    provideExitAnimationManager(),
    {
      provide: NgpDialogRef,
      useValue: { id: signal('dialog'), config: {}, close: () => undefined },
    },
  ],
  template: '',
})
class CardSlotHost {
  visible = signal(true);
}

const hostOf = (fixture: ComponentFixture<CardSlotHost>): HTMLElement =>
  fixture.nativeElement as HTMLElement;

const cardOf = (fixture: ComponentFixture<CardSlotHost>): HTMLElement => {
  const card = hostOf(fixture).querySelector('dasar-card') as HTMLElement;
  expect(card, 'the test template must render a card').not.toBeNull();
  return card;
};

const render = async (template: string): Promise<ComponentFixture<CardSlotHost>> => {
  await TestBed.configureTestingModule({ imports: [CardSlotHost] }).compileComponents();
  TestBed.overrideComponent(CardSlotHost, { set: { template } });
  await TestBed.compileComponents();
  const fixture = TestBed.createComponent(CardSlotHost);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
};

const renderThroughTrigger = async (body: string): Promise<ComponentFixture<CardSlotHost>> => {
  const fixture = await render(
    `<dasar-card><button class="launch" [dasarModalTrigger]="tpl">Open</button><ng-template #tpl>${body}</ng-template></dasar-card>`,
  );
  const launch = hostOf(fixture).querySelector('.launch') as HTMLElement;
  expect(launch, 'the modal needs its trigger to open').not.toBeNull();
  launch.click();
  await fixture.whenStable();
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 50));
  fixture.detectChanges();
  return fixture;
};

const settle = async (fixture: ComponentFixture<CardSlotHost>): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const SLOT_KINDS: { kind: string; section: string }[] = [
  { kind: 'header', section: 'dasar-card-header' },
  { kind: 'caption', section: 'dasar-card-caption' },
  { kind: 'extra-header', section: 'dasar-card-extra-header' },
  { kind: 'action', section: 'dasar-card-actions' },
];

describe('DasarCard overlays slots', () => {
  afterEach(() => {
    document
      .querySelectorAll('dasar-card,dasar-modal,dasar-drawer,.dasar-overlay-backdrop')
      .forEach((element) => element.remove());
    document.body.style.overflow = '';
    TestBed.resetTestingModule();
  });

  for (const { kind, section } of SLOT_KINDS) {
    for (const form of ['direct element', 'conditional root', 'marked container'] as const) {
      it(`K7 projects a ${kind} slot supplied as a ${form} into its own section`, async () => {
        const slot = `<span ${kind}-slot class="probe">Probe</span>`;
        const content =
          form === 'direct element'
            ? slot
            : form === 'conditional root'
              ? `@if (visible()) { ${slot} }`
              : `<ng-container ${kind}-slot><span class="probe">Probe</span></ng-container>`;
        const fixture = await render(`<dasar-card [closable]="false">${content}</dasar-card>`);
        const card = cardOf(fixture);
        expect(
          card.querySelector(`.${section} .probe`)?.textContent,
          `a ${kind} slot supplied as a ${form} must project its text into its own section, the slot kind decides the section`,
        ).toBe('Probe');
      });
    }
  }

  for (const { kind, section } of SLOT_KINDS) {
    it(`K7 removes and restores a conditional ${kind} slot`, async () => {
      const fixture = await render(
        `<dasar-card [closable]="false">@if (visible()) { <span ${kind}-slot class="probe">Probe</span> }</dasar-card>`,
      );
      const card = cardOf(fixture);
      expect(
        card.querySelector(`.${section} .probe`)?.textContent,
        `the ${kind} slot must project while its condition holds`,
      ).toBe('Probe');

      fixture.componentInstance.visible.set(false);
      await settle(fixture);
      expect(
        card.querySelector(`.${section} .probe`),
        `removing the ${kind} slot must take its text out of the section`,
      ).toBeNull();

      fixture.componentInstance.visible.set(true);
      await settle(fixture);
      expect(
        card.querySelector(`.${section} .probe`)?.textContent,
        `restoring the ${kind} slot must project it again`,
      ).toBe('Probe');
    });
  }

  for (const { kind, section } of SLOT_KINDS) {
    it(`K7 does not activate the ${kind} section for a marked child inside a real wrapper`, async () => {
      const fixture = await render(
        `<dasar-card [closable]="false"><div class="wrapper"><span ${kind}-slot class="probe">Wrapped</span></div></dasar-card>`,
      );
      const card = cardOf(fixture);
      expect(
        card.querySelector('.wrapper .probe')?.textContent,
        'the wrapper content must still render through the default projection',
      ).toBe('Wrapped');
      expect(
        card.querySelector(`.${section}`),
        `a real wrapper around a marked child does not qualify as a direct slot, so the ${kind} section must not be drawn, per the wrapper limit in the contracts`,
      ).toBeNull();
    });
  }

  it('K6 draws no outer actions or header for a modal nested in a card', async () => {
    // The modal is nested directly rather than through its trigger, because a
    // trigger template moves the slot nodes into an embedded view that the outer
    // query never sees, which would hide the risk this test covers
    const fixture = await render(
      `<dasar-card [closable]="false"><dasar-modal [closable]="false">
        <span header-slot class="inner-header">Modal header</span>
        <span extra-header-slot class="inner-extra">Modal extra</span>
        <span action-slot class="inner-action">Modal action</span>
      </dasar-modal></dasar-card>`,
    );
    const card = cardOf(fixture);
    expect(card.querySelector('dasar-modal'), 'the card must contain the modal').not.toBeNull();
    expect(
      card.querySelector('.dasar-card-actions'),
      'a slot query must not descend into a nested component, so the card draws no empty footer for the modal action slot',
    ).toBeNull();
    expect(
      card.querySelector('.dasar-card-header'),
      'the card draws no slot only header for the modal header or extra header slot',
    ).toBeNull();
  });

  it('K6 draws no outer actions or header for a drawer nested in a card', async () => {
    const fixture = await render(
      `<dasar-card [closable]="false"><dasar-drawer [show]="true" [closable]="false">
        <span header-slot class="inner-header">Drawer header</span>
        <span extra-header-slot class="inner-extra">Drawer extra</span>
        <span action-slot class="inner-action">Drawer action</span>
      </dasar-drawer></dasar-card>`,
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    await settle(fixture);
    expect(
      document.querySelector('.inner-action'),
      'the nested drawer must keep its own action content, otherwise this proves nothing',
    ).not.toBeNull();
    const card = cardOf(fixture);
    expect(
      card.querySelector('.dasar-card-actions'),
      'a slot query must not descend into a nested component, so the card draws no empty footer for the drawer action slot',
    ).toBeNull();
    expect(
      card.querySelector('.dasar-card-header'),
      'the card draws no slot only header for the drawer header or extra header slot',
    ).toBeNull();
  });
});
