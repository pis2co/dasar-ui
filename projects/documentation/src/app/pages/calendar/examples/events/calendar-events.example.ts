import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DasarCalendarComponent,
  DasarCalendarAgendaTemplate,
  DasarButtonComponent,
  DasarCalendarEvent,
  DasarCalendarEventsClick,
} from 'dasar-ui';

@Component({
  imports: [
    CommonModule,
    DasarCalendarComponent,
    DasarCalendarAgendaTemplate,
    DasarButtonComponent,
  ],
  templateUrl: './calendar-events.example.html',
  selector: 'app-calendar-events-example',
  standalone: true,
})
export class CalendarEventsExample {
  protected events: DasarCalendarEvent[] = (() => {
    const today = new Date();
    const y = today.getFullYear(),
      m = today.getMonth();
    return [
      { date: new Date(y, m, 3), label: 'Team planning', time: '09:00', room: 'Cedar' },
      { date: new Date(y, m, 12), label: 'Design review', time: '10:00', room: 'Maple' },
      { date: new Date(y, m, 12), label: 'Project check-in', time: '14:00' },
      { date: new Date(y, m, 18), label: 'Morning standup', time: '09:00' },
      { date: new Date(y, m, 18), label: 'Customer interview', time: '11:00' },
      { date: new Date(y, m, 18), label: 'Sprint review', time: '14:00' },
      { date: new Date(y, m, 18), label: 'Team retrospective', time: '16:00' },
    ];
  })();
  protected clicked = signal<DasarCalendarEventsClick | null>(null);
}
