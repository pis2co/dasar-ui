import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DasarDrawerComponent } from './dasar-drawer';

/**
 * A slot that an app adds or removes while the drawer is already shown, as it does when content
 * arrives with loaded data. Every case starts without the slot and checks the whole section, because
 * a section that never redraws still passes a check of the projected text alone
 */
@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" [closable]="false">
    @if (on()) {
      <span header-slot class="probe">Probe</span>
    }
  </dasar-drawer>`,
})
class HeaderHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" [closable]="false">
    @if (on()) {
      <span extra-header-slot class="probe">Probe</span>
    }
  </dasar-drawer>`,
})
class ExtraHeaderHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" [closable]="false">
    @if (on()) {
      <span closeable-slot class="probe">Probe</span>
    }
  </dasar-drawer>`,
})
class CloseableHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" [closable]="false">
    @if (on()) {
      <span action-slot class="probe">Probe</span>
    }
  </dasar-drawer>`,
})
class ActionHost {
  on = signal(false);
}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `<dasar-drawer [show]="true" [closable]="true">
    @if (on()) {
      <span closeable-slot class="probe">Probe</span>
    }
  </dasar-drawer>`,
})
class CustomOverBuiltInHost {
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
  { kind: 'header', section: '.dasar-drawer-header', host: HeaderHost },
  { kind: 'extra-header', section: '.dasar-drawer-extra-header', host: ExtraHeaderHost },
  { kind: 'closeable', section: '.dasar-drawer-close', host: CloseableHost },
  { kind: 'action', section: '.dasar-drawer-actions', host: ActionHost },
];

describe('Drawer slots that change while shown', () => {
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

  it('swaps the built in close for a late custom close and back', async () => {
    const fixture = await show(CustomOverBuiltInHost);
    const builtIn = '.dasar-drawer-close.built-in';
    expect(find(builtIn), 'the built in close shows first').not.toBeNull();

    fixture.componentInstance.on.set(true);
    await settle(fixture);
    expect(find(builtIn), 'a late custom close replaces the built in one').toBeNull();
    expect(find('.dasar-drawer-close .probe'), 'the custom close renders').not.toBeNull();

    fixture.componentInstance.on.set(false);
    await settle(fixture);
    expect(find(builtIn), 'the built in close comes back').not.toBeNull();
  });
});
