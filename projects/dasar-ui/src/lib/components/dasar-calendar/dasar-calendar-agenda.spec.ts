import { Component, signal, ViewChild } from '@angular/core';
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgpNativeDateAdapter, provideDateAdapter } from 'ng-primitives/date-time';
import {
  DasarCalendar,
  DasarCalendarAgendaTemplate,
  DasarCalendarEvent,
  DasarCalendarEventsClick,
} from './dasar-calendar';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';

const A: DasarCalendarEvent = {
  date: new Date(2026, 9, 5, 9, 0),
  label: 'Standup',
  time: '09:00',
  room: 'R1',
};
const B: DasarCalendarEvent = { date: new Date(2026, 9, 5, 14, 0), label: 'Review' };

@Component({
  standalone: true,
  imports: [DasarCalendar],
  template: `<dasar-calendar
    [events]="events()"
    [disabled]="disabled()"
    [agenda-modal]="agendaModal()"
    (onEventsClick)="payloads.push($event)"
    (valueChange)="values.push($event)"
  ></dasar-calendar>`,
})
class CalendarHost {
  @ViewChild(DasarCalendar) calendar!: DasarCalendar;
  events = signal([A, B]);
  disabled = signal(false);
  agendaModal = signal(true);
  payloads: DasarCalendarEventsClick[] = [];
  values: (Date | null)[] = [];
}

@Component({
  standalone: true,
  imports: [DasarCalendar, DasarCalendarAgendaTemplate],
  template: `<dasar-calendar [events]="events" (onEventsClick)="payloads.push($event)">
    <ng-template calendar-agenda-template let-events let-date="date" let-close="close">
      <p class="custom-agenda">{{ events.length }} on {{ date.getDate() }}</p>
      <button class="custom-close" (click)="close()">x</button>
      {{ record(events, date, close) }}
    </ng-template>
  </dasar-calendar>`,
})
class TemplateHost {
  @ViewChild(DasarCalendar) calendar!: DasarCalendar;
  events = [A, B];
  payloads: DasarCalendarEventsClick[] = [];
  context?: { events: DasarCalendarEvent[]; date: Date; close: () => void };
  record(events: DasarCalendarEvent[], date: Date, close: () => void): string {
    this.context = { events, date, close };
    return '';
  }
}

describe('DasarCalendar agenda', () => {
  let fixture: ComponentFixture<CalendarHost> | ComponentFixture<TemplateHost>;

  async function configure(theme = false, withTemplate = false) {
    await TestBed.configureTestingModule({
      imports: [CalendarHost, TemplateHost],
      providers: [
        provideDateAdapter(NgpNativeDateAdapter),
        ...(theme
          ? [
              {
                provide: DASAR_THEME_PROVIDER,
                useValue: { componentConfig: { calendar: { agendaModal: false } } },
              },
            ]
          : []),
      ],
    }).compileComponents();
    if (withTemplate) {
      fixture = TestBed.createComponent(TemplateHost);
    } else {
      fixture = TestBed.createComponent(CalendarHost);
    }
    fixture.detectChanges();
    fixture.componentInstance.calendar.currentViewDate = new Date(2026, 9, 1);
    fixture.componentInstance.calendar.generateCalendar();
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.componentInstance;
  }

  async function clickDay() {
    const button = Array.from(
      fixture.nativeElement.querySelectorAll(
        '.day-cell.has-events',
      ) as NodeListOf<HTMLButtonElement>,
    ).find(
      (cell) => cell.querySelector('.day-number, .day-badge-number')?.textContent?.trim() === '5',
    );
    expect(button).toBeTruthy();
    button!.click();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const modals = () => document.querySelectorAll('dasar-modal');
  const eventDay = () =>
    fixture.nativeElement.querySelector('.day-cell.has-events') as HTMLButtonElement;
  const closeButton = () =>
    modals()[0].querySelector('.dasar-modal-close button[aria-label="Close"]') as HTMLButtonElement;

  it('opens the agenda with the Enter key', async () => {
    const host = await configure();
    eventDay().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(1);
    expect(modals()).toHaveLength(1);
  });

  it('opens the agenda with the Space key', async () => {
    const host = await configure();
    eventDay().dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(1);
    expect(modals()).toHaveLength(1);
  });

  it('ignores a held key', async () => {
    const host = await configure();
    eventDay().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(0);
    expect(modals()).toHaveLength(0);
  });

  it('closes with the built-in close button', async () => {
    await configure();
    await clickDay();
    closeButton().click();
    fixture.detectChanges();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
  });

  it('closes with a click outside', async () => {
    await configure();
    eventDay().focus();
    await clickDay();
    modals()[0].dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    modals()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
  });

  it('opens from a day of another month', async () => {
    const host = (await configure()) as CalendarHost;
    host.events.set([{ date: new Date(2026, 8, 30), label: 'September' }]);
    fixture.detectChanges();
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector(
      '.day-cell.other-month.has-events',
    ) as HTMLButtonElement;
    expect(button).toBeTruthy();
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(1);
    expect(modals()).toHaveLength(1);
  });

  it('restores focus to the day button', async () => {
    await configure();
    const button = eventDay();
    button.focus();
    await clickDay();
    closeButton().click();
    fixture.detectChanges();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
    expect(document.activeElement).toBe(button);
  });

  it('does not open a second agenda during the exit', async () => {
    const host = await configure();
    await clickDay();
    closeButton().click();
    host.calendar.onDayEventsClick(new Date(2026, 9, 5), false);
    fixture.detectChanges();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
    expect(host.payloads).toHaveLength(2);
    expect(modals()).toHaveLength(0);
  });

  it('closes when the calendar is destroyed during the exit', async () => {
    await configure();
    await clickDay();
    closeButton().click();
    fixture.destroy();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
  });

  it('follows the events input while open', async () => {
    const host = (await configure()) as CalendarHost;
    await clickDay();
    host.events.set([A]);
    fixture.detectChanges();
    await vi.waitFor(
      () => expect(modals()[0].querySelectorAll('.calendar-agenda-modal-item')).toHaveLength(1),
      { timeout: 3000 },
    );
    host.events.set([]);
    fixture.detectChanges();
    await vi.waitFor(
      () => {
        expect(modals()).toHaveLength(1);
        expect(modals()[0].querySelectorAll('.calendar-agenda-modal-item')).toHaveLength(0);
      },
      { timeout: 3000 },
    );
  });

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  it('emits once with the day and its events in order', async () => {
    const host = await configure();
    const date = new Date(2026, 9, 5);
    host.calendar.onDayEventsClick(date, false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(1);
    expect(host.payloads[0].date).toBe(date);
    expect(host.payloads[0].events).toEqual([A, B]);
    expect(host.payloads[0].events[0]).toBe(A);
    expect(host.payloads[0].events[1]).toBe(B);
    expect(host.payloads[0].events[0]['room']).toBe('R1');
  });

  it('does nothing for a day without events', async () => {
    const host = await configure();
    host.calendar.onDayEventsClick(new Date(2026, 9, 6), false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(0);
    expect(modals()).toHaveLength(0);
  });

  it('does nothing for a disabled day or a disabled calendar', async () => {
    const host = (await configure()) as CalendarHost;
    host.calendar.onDayEventsClick(new Date(2026, 9, 5), true);
    fixture.detectChanges();
    await fixture.whenStable();
    host.disabled.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    host.calendar.onDayEventsClick(new Date(2026, 9, 5), false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.payloads).toHaveLength(0);
  });

  it('opens the agenda from a real click on the day button', async () => {
    const host = await configure();
    await clickDay();
    expect(host.payloads).toHaveLength(1);
    expect(modals()).toHaveLength(1);
  });

  it('shows the date as the modal label', async () => {
    const host = await configure();
    await clickDay();
    expect(modals()[0].textContent).toContain(host.calendar.formatFullDate(new Date(2026, 9, 5)));
  });

  it('lists label and time of each event', async () => {
    await configure();
    await clickDay();
    const list = modals()[0].querySelector('.calendar-agenda-modal-list')!;
    expect(list.getAttribute('role')).toBe('list');
    const items = list.querySelectorAll('.calendar-agenda-modal-item');
    expect(items).toHaveLength(2);
    expect(items[0].querySelector('.calendar-agenda-modal-item-label')?.textContent?.trim()).toBe(
      'Standup',
    );
    expect(items[0].querySelector('.calendar-agenda-modal-item-time')?.textContent?.trim()).toBe(
      '09:00',
    );
    expect(items[1].querySelector('.calendar-agenda-modal-item-label')?.textContent?.trim()).toBe(
      'Review',
    );
    expect(items[1].querySelector('.calendar-agenda-modal-item-time')).toBeNull();
  });

  it('keeps selecting the day', async () => {
    const host = (await configure()) as CalendarHost;
    await clickDay();
    expect(host.values.some((value) => value?.getDate() === 5)).toBe(true);
  });

  it('does not open a dialog when agenda-modal is false', async () => {
    const host = (await configure()) as CalendarHost;
    host.agendaModal.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    await clickDay();
    expect(host.payloads).toHaveLength(1);
    expect(modals()).toHaveLength(0);
  });

  it('uses the theme config to turn the modal off', async () => {
    const host = await configure(true, true);
    await clickDay();
    expect(host.calendar.agendaModal).toBe(false);
    expect(host.payloads).toHaveLength(1);
    expect(modals()).toHaveLength(0);
  });

  it('replaces the whole body with the template', async () => {
    await configure(false, true);
    await clickDay();
    expect(modals()[0].querySelector('.custom-agenda')?.textContent?.trim()).toBe('2 on 5');
    expect(modals()[0].querySelector('.calendar-agenda-modal-list')).toBeNull();
  });

  it('keeps the modal frame with a template', async () => {
    const host = await configure(false, true);
    await clickDay();
    expect(modals()[0].querySelector('.dasar-modal-close button[aria-label="Close"]')).toBeTruthy();
    expect(modals()[0].textContent).toContain(host.calendar.formatFullDate(new Date(2026, 9, 5)));
  });

  it('closes from the close function of the template', async () => {
    await configure(false, true);
    await clickDay();
    (modals()[0].querySelector('.custom-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
  });

  it('closes with the Escape key', async () => {
    await configure();
    await clickDay();
    (document.activeElement ?? modals()[0]).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
  });

  it('opens one agenda at a time', async () => {
    await configure();
    await clickDay();
    await clickDay();
    expect(modals()).toHaveLength(1);
  });

  it('closes the agenda when the calendar is destroyed', async () => {
    await configure();
    await clickDay();
    fixture.destroy();
    await vi.waitFor(() => expect(modals()).toHaveLength(0), { timeout: 3000 });
  });

  it('passes the template context', async () => {
    const host = (await configure(false, true)) as TemplateHost;
    await clickDay();
    expect(host.context?.events).toHaveLength(2);
    expect(host.context?.date).toBeInstanceOf(Date);
    expect(host.context?.date.getDate()).toBe(5);
    expect(typeof host.context?.close).toBe('function');
  });
});
