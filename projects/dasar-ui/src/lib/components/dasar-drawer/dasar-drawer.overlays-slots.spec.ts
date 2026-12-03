import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DasarCardComponent } from '../dasar-card/dasar-card';
import { DasarDrawerComponent } from './dasar-drawer';

/**
 * Case D12 of the Drawer test list in CONTRACTS.md, and the Slot ownership section
 *
 * Every drawer slot query uses `descendants: false`, so a nested card that carries the same slot
 * attributes cannot open an empty outer header or footer. The three supported forms of a direct
 * slot are an element, a root inside `@if` and a marked `ng-container`. A real wrapper element
 * around a marked child is not a direct slot and must not open a section
 *
 * The close is disabled in the hosts that count header sections, so a section that appears can only
 * come from a slot query and never from the default close
 */

@Component({
  standalone: true,
  imports: [DasarDrawerComponent, DasarCardComponent],
  template: `
    <dasar-drawer [show]="true" [closable]="false">
      <div class="body-text">
        <dasar-card label="Cards do not open the drawer sections">
          <span header-slot class="inner-header">Inner header</span>
          <div action-slot><button class="inner-action">Inner</button></div>
        </dasar-card>
      </div>
    </dasar-drawer>
  `,
})
class DrawerNestedCardHost {}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true">
      <span class="body-text">Body</span>
      <div header-slot class="slot-header">Header content</div>
      <div extra-header-slot class="slot-extra">Extra content</div>
      <button closeable-slot class="slot-close">x</button>
      <button action-slot class="slot-action">OK</button>
    </dasar-drawer>
  `,
})
class DrawerDirectSlotHost {}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true">
      <span class="body-text">Body</span>
      <ng-container header-slot><div class="slot-header">Header content</div></ng-container>
      <ng-container extra-header-slot><div class="slot-extra">Extra content</div></ng-container>
      <ng-container closeable-slot><button class="slot-close">x</button></ng-container>
      <ng-container action-slot><button class="slot-action">OK</button></ng-container>
    </dasar-drawer>
  `,
})
class DrawerContainerSlotHost {}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true" [closable]="false">
      <span class="body-text">Body</span>
      <div class="real-wrapper">
        <div header-slot class="slot-header">Header content</div>
        <div extra-header-slot class="slot-extra">Extra content</div>
        <button closeable-slot class="slot-close">x</button>
        <button action-slot class="slot-action">OK</button>
      </div>
    </dasar-drawer>
  `,
})
class DrawerWrapperSlotHost {}

@Component({
  standalone: true,
  imports: [DasarDrawerComponent],
  template: `
    <dasar-drawer [show]="true" [closable]="false">
      <span class="body-text">Body</span>
      @if (headerVisible()) {
        <div header-slot class="slot-header">Header content</div>
      }
      @if (extraVisible()) {
        <div extra-header-slot class="slot-extra">Extra content</div>
      }
      @if (closeVisible()) {
        <button closeable-slot class="slot-close">x</button>
      }
      @if (actionVisible()) {
        <button action-slot class="slot-action">OK</button>
      }
    </dasar-drawer>
  `,
})
class DrawerConditionalSlotHost {
  headerVisible = signal(true);
  extraVisible = signal(true);
  closeVisible = signal(true);
  actionVisible = signal(true);
}

const settle = async (fixture: ComponentFixture<unknown>): Promise<void> => {
  for (let cycle = 0; cycle < 3; cycle += 1) {
    fixture.detectChanges();
    await fixture.whenStable();
  }
};

async function render<T>(component: new () => T): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(component);
  await settle(fixture);
  return fixture;
}

const query = <T extends Element = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
): T | null => (fixture.nativeElement.querySelector(selector) as T | null) ?? null;

const expectIn = (
  fixture: ComponentFixture<unknown>,
  container: string,
  content: string,
  message: string,
): void => {
  const holder = query(fixture, container);
  expect(holder, `${message}: the ${container} section must render`).not.toBeNull();
  expect(
    holder?.querySelector(content),
    `${message}: the supplied content must be projected into ${container}`,
  ).not.toBeNull();
};

describe('Drawer slot ownership', () => {
  it('D12 keeps the drawer sections closed for slots on a nested card', async () => {
    await TestBed.configureTestingModule({ imports: [DrawerNestedCardHost] }).compileComponents();
    const fixture = await render(DrawerNestedCardHost);

    expect(
      query(fixture, '.inner-action'),
      'the nested card must render its own action slot',
    ).not.toBeNull();
    expect(
      query(fixture, '.dasar-drawer-actions'),
      'a nested card action slot must not open an empty drawer footer, from the Slot ownership section',
    ).toBeNull();
    expect(
      query(fixture, '.dasar-drawer-header'),
      'a nested card header slot must not open a slot only drawer header, from the Slot ownership section',
    ).toBeNull();
  });
});

describe('Drawer direct slot forms', () => {
  it('D12 projects a direct element for every drawer slot kind', async () => {
    await TestBed.configureTestingModule({ imports: [DrawerDirectSlotHost] }).compileComponents();
    const fixture = await render(DrawerDirectSlotHost);

    expectIn(fixture, '.dasar-drawer-header-content', '.slot-header', 'header-slot');
    expectIn(fixture, '.dasar-drawer-extra-header', '.slot-extra', 'extra-header-slot');
    expectIn(fixture, '.dasar-drawer-close', '.slot-close', 'closeable-slot');
    expectIn(fixture, '.dasar-drawer-actions', '.slot-action', 'action-slot');
  });

  it('D12 projects a marked ng-container root for every drawer slot kind', async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerContainerSlotHost],
    }).compileComponents();
    const fixture = await render(DrawerContainerSlotHost);

    expectIn(
      fixture,
      '.dasar-drawer-header-content',
      '.slot-header',
      'a marked ng-container header-slot',
    );
    expectIn(
      fixture,
      '.dasar-drawer-extra-header',
      '.slot-extra',
      'a marked ng-container extra-header-slot',
    );
    expectIn(fixture, '.dasar-drawer-close', '.slot-close', 'a marked ng-container closeable-slot');
    expectIn(fixture, '.dasar-drawer-actions', '.slot-action', 'a marked ng-container action-slot');
  });

  it('D12 leaves every drawer section closed for a marked child inside a real wrapper', async () => {
    await TestBed.configureTestingModule({ imports: [DrawerWrapperSlotHost] }).compileComponents();
    const fixture = await render(DrawerWrapperSlotHost);

    expect(
      query(fixture, '.dasar-drawer-body .real-wrapper .slot-header'),
      'a wrapper keeps its children in the default projection',
    ).not.toBeNull();
    expect(
      query(fixture, '.dasar-drawer-header'),
      'a real wrapper around a marked child does not qualify as a direct slot, so no header opens',
    ).toBeNull();
    expect(
      query(fixture, '.dasar-drawer-actions'),
      'a real wrapper around a marked child does not open the footer',
    ).toBeNull();
  });
});

describe('Drawer conditional slot roots', () => {
  it('D12 projects an @if root for every drawer slot kind', async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerConditionalSlotHost],
    }).compileComponents();
    const fixture = await render(DrawerConditionalSlotHost);

    expectIn(fixture, '.dasar-drawer-header-content', '.slot-header', 'a conditional header-slot');
    expectIn(
      fixture,
      '.dasar-drawer-extra-header',
      '.slot-extra',
      'a conditional extra-header-slot',
    );
    expectIn(fixture, '.dasar-drawer-close', '.slot-close', 'a conditional closeable-slot');
    expectIn(fixture, '.dasar-drawer-actions', '.slot-action', 'a conditional action-slot');
  });

  it('D12 removes and restores every conditional slot kind', async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerConditionalSlotHost],
    }).compileComponents();
    const fixture = await render(DrawerConditionalSlotHost);

    fixture.componentInstance.headerVisible.set(false);
    fixture.componentInstance.extraVisible.set(false);
    fixture.componentInstance.closeVisible.set(false);
    fixture.componentInstance.actionVisible.set(false);
    await settle(fixture);

    expect(
      query(fixture, '.slot-header'),
      'a false conditional header slot must be removed from the header',
    ).toBeNull();
    expect(
      query(fixture, '.slot-extra'),
      'a false conditional extra header slot must be removed from the extra row',
    ).toBeNull();
    expect(
      query(fixture, '.slot-close'),
      'a false conditional closeable slot must be removed from the close wrapper',
    ).toBeNull();
    expect(
      query(fixture, '.dasar-drawer-header'),
      'with the close disabled and every slot removed the header has no content, so it must be removed too',
    ).toBeNull();
    expect(
      query(fixture, '.dasar-drawer-actions'),
      'a false conditional action slot must close the footer',
    ).toBeNull();

    fixture.componentInstance.headerVisible.set(true);
    fixture.componentInstance.extraVisible.set(true);
    fixture.componentInstance.closeVisible.set(true);
    fixture.componentInstance.actionVisible.set(true);
    await settle(fixture);

    expectIn(fixture, '.dasar-drawer-header-content', '.slot-header', 'a restored header-slot');
    expectIn(fixture, '.dasar-drawer-extra-header', '.slot-extra', 'a restored extra-header-slot');
    expectIn(fixture, '.dasar-drawer-close', '.slot-close', 'a restored closeable-slot');
    expectIn(fixture, '.dasar-drawer-actions', '.slot-action', 'a restored action-slot');
  });
});
