import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarCardComponent } from './dasar-card';

/**
 * A slot that an app adds or removes while the card is already shown, as it does when content
 * arrives with loaded data. Every case starts without the slot and checks the whole section, because
 * a section that never redraws still passes a check of the projected text alone
 */
@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `<dasar-card [closable]="false">
    @if (on()) {
      <span header-slot class="probe">Probe</span>
    }
  </dasar-card>`,
})
class HeaderHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `<dasar-card [closable]="false">
    @if (on()) {
      <span caption-slot class="probe">Probe</span>
    }
  </dasar-card>`,
})
class CaptionHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `<dasar-card [closable]="false">
    @if (on()) {
      <span extra-header-slot class="probe">Probe</span>
    }
  </dasar-card>`,
})
class ExtraHeaderHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarCardComponent],
  template: `<dasar-card [closable]="false">
    @if (on()) {
      <span action-slot class="probe">Probe</span>
    }
  </dasar-card>`,
})
class ActionHost {
  on = signal(false);
}

const settle = async (fixture: ComponentFixture<unknown>): Promise<void> => {
  for (let cycle = 0; cycle < 3; cycle += 1) {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await fixture.whenStable();
  }
};

const find = (selector: string): Element | null => document.querySelector(selector);

type Host = new () => { on: ReturnType<typeof signal<boolean>> };

const show = async (host: Host) => {
  const fixture = TestBed.createComponent(host);
  document.body.appendChild(fixture.nativeElement);
  await settle(fixture);
  return fixture;
};

const CASES: { kind: string; section: string; host: Host }[] = [
  { kind: 'header', section: '.dasar-card-header', host: HeaderHost },
  { kind: 'caption', section: '.dasar-card-caption', host: CaptionHost },
  { kind: 'extra-header', section: '.dasar-card-extra-header', host: ExtraHeaderHost },
  { kind: 'action', section: '.dasar-card-actions', host: ActionHost },
];

describe('Card slots that change while shown', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document
      .querySelectorAll('dasar-card,dasar-modal,dasar-drawer,.dasar-overlay-backdrop')
      .forEach((element) => element.remove());
    document.body.style.overflow = '';
  });

  for (const { kind, section, host } of CASES) {
    it(`draws and removes the ${kind} slot section while shown`, async () => {
      const fixture = await show(host);
      expect(find(section), 'no section before the slot exists').toBeNull();

      fixture.componentInstance.on.set(true);
      await settle(fixture);
      expect(find(`${section} .probe`), 'a late slot must open its section').not.toBeNull();

      fixture.componentInstance.on.set(false);
      await settle(fixture);
      expect(find(section), 'removing the slot must remove its section').toBeNull();

      fixture.componentInstance.on.set(true);
      await settle(fixture);
      expect(find(`${section} .probe`), 'adding it again must work').not.toBeNull();
    });
  }
});
