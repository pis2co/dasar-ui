import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { CalendarBasicExample } from './examples/basic/calendar-basic.example';
import { CalendarDropdownExample } from './examples/dropdown/calendar-dropdown.example';
import { CalendarLocaleExample } from './examples/locale/calendar-locale.example';
import { CalendarFormatExample } from './examples/format/calendar-format.example';
import { CalendarCustomHeaderExample } from './examples/custom-header/calendar-custom-header.example';
import { CalendarActionsExample } from './examples/actions/calendar-actions.example';
import { CalendarEventsExample } from './examples/events/calendar-events.example';
import { CalendarStylesExample } from './examples/styles/calendar-styles.example';
import { CalendarRangeExample } from './examples/range/calendar-range.example';
import { CalendarDisabledDatesExample } from './examples/disabled-dates/calendar-disabled-dates.example';
import { CalendarComparisonExample } from './examples/comparison/calendar-comparison.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/basic/calendar-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/basic/calendar-basic.example.ts');

const dropdownHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/dropdown/calendar-dropdown.example.html');
const dropdownTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/dropdown/calendar-dropdown.example.ts');

const rangeHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/range/calendar-range.example.html');
const rangeTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/range/calendar-range.example.ts');

const disabledDatesHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/disabled-dates/calendar-disabled-dates.example.html');
const disabledDatesTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/disabled-dates/calendar-disabled-dates.example.ts');

const comparisonHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/comparison/calendar-comparison.example.html');
const comparisonTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/comparison/calendar-comparison.example.ts');

const localeHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/locale/calendar-locale.example.html');
const localeTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/locale/calendar-locale.example.ts');

const formatHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/format/calendar-format.example.html');
const formatTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/format/calendar-format.example.ts');

const headerHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/custom-header/calendar-custom-header.example.html');
const headerTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/custom-header/calendar-custom-header.example.ts');

const actionsHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/actions/calendar-actions.example.html');
const actionsTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/actions/calendar-actions.example.ts');

const eventsHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/events/calendar-events.example.html');
const eventsTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/events/calendar-events.example.ts');

const stylesHtml = getDocsContent('projects/documentation/src/app/pages/calendar/examples/styles/calendar-styles.example.html');
const stylesTs = getDocsContent('projects/documentation/src/app/pages/calendar/examples/styles/calendar-styles.example.ts');

@Component({
  imports: [
    DocNoteComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    CalendarBasicExample,
    CalendarComparisonExample,
    CalendarRangeExample,
    CalendarDisabledDatesExample,
    CalendarDropdownExample,
    CalendarLocaleExample,
    CalendarFormatExample,
    CalendarCustomHeaderExample,
    CalendarActionsExample,
    CalendarEventsExample,
    CalendarStylesExample,
  ],
  templateUrl: './calendar.page.html',
  selector: 'app-calendar-page',
  standalone: true,
})
export class CalendarDocPage {
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;
  protected comparisonHtml = comparisonHtml;
  protected comparisonTs = comparisonTs;
  protected rangeHtml = rangeHtml;
  protected rangeTs = rangeTs;
  protected disabledDatesHtml = disabledDatesHtml;
  protected disabledDatesTs = disabledDatesTs;
  protected dropdownHtml = dropdownHtml;
  protected dropdownTs = dropdownTs;
  protected localeHtml = localeHtml;
  protected localeTs = localeTs;
  protected formatHtml = formatHtml;
  protected formatTs = formatTs;
  protected headerHtml = headerHtml;
  protected headerTs = headerTs;
  protected actionsHtml = actionsHtml;
  protected actionsTs = actionsTs;
  protected eventsHtml = eventsHtml;
  protected eventsTs = eventsTs;
  protected stylesHtml = stylesHtml;
  protected stylesTs = stylesTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'value',
      type: 'Date | string | number | null',
      defaultValue: 'null',
      description:
        'The currently selected date. Supports Angular binding via [value] and (valueChange).',
    },
    {
      name: 'variant',
      type: "'dashboard' | 'dropdown'",
      defaultValue: "'dashboard'",
      description: 'Adjusts layout. Dashboard is spacious, dropdown is compact for pickers.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'borderless' | 'elevated'",
      defaultValue: "'outline'",
      description: 'Defines the outer border visual style of the container.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description: 'Sets the border radius curve.',
    },
    {
      name: 'locale',
      type: 'string',
      defaultValue: "'en-US'",
      description:
        'Code used for localizing month names, weekdays, and formats (e.g., id-ID, en-US).',
    },
    {
      name: 'header-format / value-format / weekday-format',
      type: 'string',
      defaultValue: 'varies',
      description: 'Date format strings for navigation, full dates, and weekdays.',
    },
    {
      name: 'hide-header / hide-full-date',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Hides top navigation or full date display.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables all user interaction.',
    },
    {
      name: 'full-width',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Maximizes the width size of calendar.',
    },
    {
      name: '(valueChange) / (onMonthChange) / (onYearChange)',
      type: 'EventEmitter<Date>',
      defaultValue: '-',
      description: 'Emitted during date selection and view navigation.',
    },
    {
      name: '[calendar-...-template]',
      type: 'TemplateRef<any>',
      defaultValue: '-',
      description:
        'Slot directives to override UI: header, today, prev/next buttons. Yields component context.',
    },
    {
      name: 'events',
      type: 'DasarCalendarEvent[]',
      defaultValue: '[]',
      description:
        'Events shown as up to two dots on their day, with a more label from the third event. Each event has a date, a label, an optional time and any fields of your own. Replace the array to update the calendar, changing it in place is not detected',
    },
    {
      name: 'more-label',
      type: 'string',
      defaultValue: "'more'",
      description:
        'Text beside the two dots when a day has more than two events, shown in the dashboard variant only. Theme key: calendar.moreLabel',
    },
    {
      name: 'agenda-modal',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Opens the agenda modal when a day with events is clicked. Set false to use your own page. Theme key: calendar.agendaModal',
    },
    {
      name: '(onEventsClick)',
      type: 'EventEmitter<DasarCalendarEventsClick>',
      defaultValue: '-',
      description:
        'Emitted when a day with events is clicked, with the date and its events, also when the modal is turned off',
    },
    {
      name: '[calendar-agenda-template]',
      type: 'TemplateRef<any>',
      defaultValue: '-',
      description:
        'Replaces the whole body of the agenda modal. Context: $implicit is the events array, date, and a close function',
    },
    {
      name: 'Event variables',
      type: 'CSS variables',
      defaultValue: '-',
      description:
        '--dasar-calendar-event-dot-color, --dasar-calendar-event-dot-size, --dasar-calendar-event-dot-gap, --dasar-calendar-event-more-color, --dasar-calendar-event-more-font-size',
    },
    {
      name: '[calendar-footer-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Inject custom content (like action buttons) at the bottom.',
    },
  ];
}
