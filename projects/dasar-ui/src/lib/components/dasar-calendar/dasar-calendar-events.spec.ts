import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideDateAdapter, NgpNativeDateAdapter } from 'ng-primitives/date-time';
import { DasarCalendar, DasarCalendarEvent, DasarCalendarEventsClick } from './dasar-calendar';
import { DASAR_THEME_PROVIDER } from '../dasar-theme-provider/dasar-theme-provider';
import { calendarMap } from '../../services/theme.service';
import type {
  DasarCalendarEvent as PublicCalendarEvent,
  DasarCalendarEventsClick as PublicCalendarEventsClick,
} from '../../../public-api';

@Component({
  standalone: true,
  imports: [DasarCalendar],
  template: `<dasar-calendar [events]="events" [more-label]="'others'"></dasar-calendar>`,
})
class CalendarHost {
  events: DasarCalendarEvent[] = [];
}

const ev = (day: number, label: string, time?: string): DasarCalendarEvent => ({
  date: new Date(2026, 9, day, 10, 30),
  label,
  time,
});

describe('DasarCalendar events', () => {
  let fixture: ComponentFixture<DasarCalendar>;
  let component: DasarCalendar;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const day = (number: number, other = false): HTMLButtonElement =>
    Array.from(
      fixture.nativeElement.querySelectorAll(
        '.calendar-cell-host button',
      ) as NodeListOf<HTMLButtonElement>,
    ).find(
      (button) =>
        button.classList.contains('other-month') === other &&
        button.querySelector('.day-number')?.textContent?.trim() === String(number),
    )!;
  const setEvents = async (events: DasarCalendarEvent[]) => {
    fixture.componentRef.setInput('events', events);
    await render();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DasarCalendar],
      providers: [provideDateAdapter(NgpNativeDateAdapter)],
    }).compileComponents();
    fixture = TestBed.createComponent(DasarCalendar);
    component = fixture.componentInstance;
    component.currentViewDate = new Date(2026, 9, 1);
    component.generateCalendar();
    await render();
  });

  it('exports the event types', () => {
    const e: DasarCalendarEvent = { date: new Date(2026, 9, 5), label: 'A', extra: 1 };
    const c: DasarCalendarEventsClick = { date: new Date(2026, 9, 5), events: [e] };
    expect(c.events[0].label).toBe('A');
  });
  it('treats undefined as empty', async () => {
    fixture.componentRef.setInput('events', undefined);
    await render();
    expect(component.eventsFor(new Date(2026, 9, 5))).toEqual([]);
    expect(fixture.nativeElement.querySelector('.calendar-event-dots')).toBeNull();
  });
  it('reads a string with a time zone suffix as the local day of that moment', async () => {
    const d = new Date('2026-10-05T12:00:00Z');
    await setEvents([{ date: '2026-10-05T12:00:00Z', label: 'A' }]);
    expect(component.eventsFor(new Date(d.getFullYear(), d.getMonth(), d.getDate()))).toHaveLength(
      1,
    );
  });
  it('ignores an invalid Date object', async () => {
    await expect(setEvents([{ date: new Date('nope'), label: 'A' }])).resolves.not.toThrow();
    for (const cell of component.calendarDays) expect(component.eventsFor(cell.date)).toEqual([]);
  });
  it('updates the dots when the events array is replaced', async () => {
    await setEvents([ev(5, 'A')]);
    expect(day(5).querySelectorAll('.calendar-event-dot')).toHaveLength(1);
    await setEvents([]);
    expect(day(5).querySelector('.calendar-event-dots')).toBeNull();
    await setEvents([ev(5, 'A'), ev(5, 'B'), ev(5, 'C')]);
    expect(day(5).querySelectorAll('.calendar-event-dot')).toHaveLength(2);
    expect(day(5).querySelector('.calendar-event-more')?.textContent?.trim()).toBe('more');
  });
  it('exports the event types from the library entry', () => {
    const event: PublicCalendarEvent = { date: new Date(2026, 9, 5), label: 'A' };
    const payload: PublicCalendarEventsClick = { date: new Date(2026, 9, 5), events: [event] };
    expect(payload.events[0].label).toBe('A');
  });
  it('has no events by default', async () => {
    expect(component.events).toEqual([]);
    for (const selector of ['.calendar-event-dots', '.has-events', '.calendar-event-ripple']) {
      expect(fixture.nativeElement.querySelectorAll(selector).length).toBe(0);
    }
    expect(day(5).getAttribute('aria-label')).toBe(component.formatFullDate(new Date(2026, 9, 5)));
    fixture.componentRef.setInput('variant', 'dropdown');
    await render();
    expect(day(5).getAttribute('aria-label')).toBeNull();
  });
  it('treats null as empty', async () => {
    fixture.componentRef.setInput('events', null as any);
    await render();
    expect(component.eventsFor(new Date(2026, 9, 5))).toEqual([]);
  });
  it('matches a Date by local day and ignores the time', async () => {
    fixture.componentRef.setInput('events', [ev(5, 'A')]);
    await render();
    expect(component.eventsFor(new Date(2026, 9, 5, 0, 0)).length).toBe(1);
    expect(component.eventsFor(new Date(2026, 9, 5, 23, 59)).length).toBe(1);
    expect(component.eventsFor(new Date(2026, 9, 6)).length).toBe(0);
  });
  it('reads YYYY-MM-DD as a local day', async () => {
    fixture.componentRef.setInput('events', [{ date: '2026-10-05', label: 'A' }]);
    await render();
    expect(component.eventsFor(new Date(2026, 9, 5)).length).toBe(1);
    expect(component.eventsFor(new Date(2026, 9, 4)).length).toBe(0);
  });
  it('reads other date strings', async () => {
    fixture.componentRef.setInput('events', [{ date: '2026-10-05T10:00:00', label: 'A' }]);
    await render();
    expect(component.eventsFor(new Date(2026, 9, 5)).length).toBe(1);
  });
  it('ignores invalid and missing dates', async () => {
    fixture.componentRef.setInput('events', [{ date: 'nope', label: 'A' }, { label: 'B' } as any]);
    await render();
    for (const cell of component.calendarDays) expect(component.eventsFor(cell.date)).toEqual([]);
  });
  it('keeps the input order for a day', async () => {
    fixture.componentRef.setInput('events', [ev(5, 'first'), ev(6, 'x'), ev(5, 'second')]);
    await render();
    expect(
      component.eventsFor(new Date(2026, 9, 5)).map((e: DasarCalendarEvent) => e.label),
    ).toEqual(['first', 'second']);
  });
  it('draws one dot for one event', async () => {
    await setEvents([ev(5, 'A')]);
    expect(day(5).classList.contains('has-events')).toBe(true);
    expect(day(5).querySelectorAll('.calendar-event-dot').length).toBe(1);
    expect(day(5).querySelectorAll('.calendar-event-more').length).toBe(0);
    for (const button of fixture.nativeElement.querySelectorAll(
      '.calendar-cell-host button',
    ) as NodeListOf<HTMLButtonElement>) {
      if (button !== day(5)) {
        expect(button.classList.contains('has-events')).toBe(false);
        expect(button.querySelectorAll('.calendar-event-dot, .calendar-event-more').length).toBe(0);
      }
    }
  });
  it('draws two dots for two events', async () => {
    await setEvents([ev(5, 'A'), ev(5, 'B')]);
    expect(day(5).querySelectorAll('.calendar-event-dot').length).toBe(2);
    expect(day(5).querySelectorAll('.calendar-event-more').length).toBe(0);
  });
  it('draws two dots and the text for three or more events', async () => {
    for (const count of [3, 5]) {
      await setEvents(Array.from({ length: count }, (_, i) => ev(5, String(i))));
      expect(day(5).querySelectorAll('.calendar-event-dot').length).toBe(2);
      expect(day(5).querySelectorAll('.calendar-event-more').length).toBe(1);
      expect(day(5).querySelector('.calendar-event-more')?.textContent?.trim()).toBe('more');
    }
  });
  it('uses the more-label input', async () => {
    const hostFixture = TestBed.createComponent(CalendarHost);
    hostFixture.componentInstance.events = [ev(5, 'A'), ev(5, 'B'), ev(5, 'C')];
    hostFixture.detectChanges();
    const calendar = hostFixture.debugElement.query(By.directive(DasarCalendar))
      .componentInstance as DasarCalendar;
    calendar.currentViewDate = new Date(2026, 9, 1);
    calendar.generateCalendar();
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    expect(
      hostFixture.nativeElement.querySelector('.calendar-event-more')?.textContent?.trim(),
    ).toBe('others');
  });
  it('uses the theme config for the more label', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DasarCalendar],
      providers: [
        provideDateAdapter(NgpNativeDateAdapter),
        {
          provide: DASAR_THEME_PROVIDER,
          useValue: { componentConfig: { calendar: { moreLabel: 'weitere' } } },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DasarCalendar);
    component = fixture.componentInstance;
    component.currentViewDate = new Date(2026, 9, 1);
    component.generateCalendar();
    await setEvents([ev(5, 'A'), ev(5, 'B'), ev(5, 'C')]);
    expect(day(5).querySelector('.calendar-event-more')?.textContent?.trim()).toBe('weitere');
    expect(component.moreLabel).toBe('weitere');
  });
  it('describes the day for screen readers', async () => {
    await setEvents([ev(5, 'A')]);
    expect(day(5).getAttribute('aria-label')).toBe(
      component.formatFullDate(new Date(2026, 9, 5)) + ', 1 event',
    );
    await setEvents([ev(5, 'A'), ev(5, 'B'), ev(5, 'C')]);
    expect(day(5).getAttribute('aria-label')?.endsWith(', 3 events')).toBe(true);
  });
  it('hides the dots from screen readers', async () => {
    await setEvents([ev(5, 'A')]);
    expect(day(5).querySelector('.calendar-event-dots')?.getAttribute('aria-hidden')).toBe('true');
  });
  it('adds the ripple overlay only on days with events', async () => {
    await setEvents([ev(5, 'A')]);
    expect(day(5).firstElementChild?.classList.contains('calendar-event-ripple')).toBe(true);
    expect(day(5).firstElementChild?.classList.contains('dasar-ripple-host')).toBe(true);
    expect(day(6).querySelector('.calendar-event-ripple')).toBeNull();
  });
  it('marks days of other months too', async () => {
    await setEvents([{ date: new Date(2026, 8, 29), label: 'A' }]);
    expect(day(29, true).classList.contains('has-events')).toBe(true);
    expect(day(29, true).querySelectorAll('.calendar-event-dot').length).toBe(1);
  });
  it('leaves the markup of a day without events unchanged', async () => {
    const before = day(6).innerHTML.trim();
    await setEvents([ev(5, 'A')]);
    expect(day(6).innerHTML.trim()).toBe(before);
  });
  it('keeps agendaItems working', async () => {
    fixture.componentRef.setInput('variant', 'dashboard');
    await render();
    fixture.componentRef.setInput('agendaItems', [{ title: 'A', time: '10:30' }]);
    await render();
    expect(fixture.nativeElement.querySelectorAll('.calendar-agenda-item').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.calendar-event-dots').length).toBe(0);
  });
  it('maps the event theme variables', () => {
    expect(calendarMap).toMatchObject({
      eventDotColor: '--dasar-calendar-event-dot-color',
      eventDotSize: '--dasar-calendar-event-dot-size',
      eventDotGap: '--dasar-calendar-event-dot-gap',
      eventMoreColor: '--dasar-calendar-event-more-color',
      eventMoreFontSize: '--dasar-calendar-event-more-font-size',
    });
  });
});
