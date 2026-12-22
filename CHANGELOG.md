# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [3.62.2](https://github.com/pis2co/dasar-ui/compare/v3.62.1...v3.62.2) (2026-12-22)

#### Added

* none

#### Changed

* **docs:** update `doc.layout.ts`

#### Fixed

* **table:** update `dasar-table.scss`
* **tabs:** update `dasar-tabs.ts`

#### Removed

* none

### [3.62.1](https://github.com/pis2co/dasar-ui/compare/v3.62.0...v3.62.1) (2026-12-21)

#### Added

* none

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.62.0](https://github.com/pis2co/dasar-ui/compare/v3.61.0...v3.62.0) (2026-12-21)

#### Added

* **ellipsis:** add `dasar-ellipsis` component with modes, expand, copy, underline, and tooltip options, plus documentation page and examples
* **placeholder:** add `dasar-placeholder` component, documentation page, and examples
* **summary-card:** add `dasar-summary-group`, spacing modes, custom slots, and documentation examples
* **tooltip:** add elevated and borderless appearances, arrow switch, auto-placement, and aligned placements
* **table:** add `container-class` and `container-style` aliases
* **button:** add tooltip input

#### Changed

* none

#### Fixed

* **table:** pin header cell, center chevron, keep pinned column opaque and expanded row transparent
* **summary-card:** apply provider appearance and radius defaults
* **chip:** restore `sm` radius fallback
* **button:** keep supplied `aria-describedby` next to tooltip
* **overlay:** make `close-on-click` control backdrop clicks
* **theme-provider:** use transparent wrapper background

#### Removed

* none

### [3.61.0](https://github.com/pis2co/dasar-ui/compare/v3.60.0...v3.61.0) (2026-12-15)

#### Added

* **table:** update `dasar-table` component, documentation page, and examples

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.60.0](https://github.com/pis2co/dasar-ui/compare/v3.59.0...v3.60.0) (2026-12-15)

#### Added

* **summary-card:** update `dasar-summary-card` component and documentation page

#### Changed

* none

#### Fixed

* **toggle:** update `dasar-toggle.scss`

#### Removed

* none

### [3.59.0](https://github.com/pis2co/dasar-ui/compare/v3.58.3...v3.59.0) (2026-12-15)

#### Added

* **theme:** update `theme.model.ts`, `theme.service.ts`, and `api-surface.fixture.ts`

#### Changed

* **config:** update `.gitignore`

#### Fixed

* none

#### Removed

* none

### [3.58.3](https://github.com/pis2co/dasar-ui/compare/v3.58.2...v3.58.3) (2026-12-11)

#### Added

* none

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.58.2](https://github.com/pis2co/dasar-ui/compare/v3.58.1...v3.58.2) (2026-12-11)

#### Added

* none

#### Changed

* none

#### Fixed

* **divider:** update divider component and documentation example

#### Removed

* none

### [3.58.1](https://github.com/pis2co/dasar-ui/compare/v3.58.0...v3.58.1) (2026-12-10)

#### Added

* none

#### Changed

* none

#### Fixed

* **docs:** restore the docs revamp dropped by the 3.57.0 squash ([#76](https://github.com/pis2co/dasar-ui/pull/76))

#### Removed

* none

### [3.58.0](https://github.com/pis2co/dasar-ui/compare/v3.57.2...v3.58.0) (2026-12-10)

#### Added

* **alert:** make the alert title optional ([#74](https://github.com/pis2co/dasar-ui/issues/74))
* **docs:** add title-less alert examples for closeable and icon alerts

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.57.2](https://github.com/pis2co/dasar-ui/compare/v3.57.1...v3.57.2) (2026-12-09)

#### Added

* none

#### Changed

* none

#### Fixed

* **checkbox, radio:** update borderless/style rules in `dasar-checkbox.scss` and `dasar-radio.scss`

#### Removed

* none

### [3.57.1](https://github.com/pis2co/dasar-ui/compare/v3.57.0...v3.57.1) (2026-12-09)

#### Added

* none

#### Changed

* **docs:** update `README.md`

#### Fixed

* **select:** keep the trigger width stable with a default width variable, truncate long labels with an ellipsis and title tooltip, and allow the panel to grow for long options
* **chip:** update chip layout and height styles and specs

#### Removed

* none

### [3.57.0](https://github.com/pis2co/dasar-ui/compare/v3.56.1...v3.57.0) (2026-12-09)

#### Added

* **select:** a `borderless` appearance, a `fluid` option, a `chip-wrap` option that lets the chips wrap onto new lines and grow the field height, and left and right arrow buttons that scroll an overflowing chip row
* **docs:** Select examples for the chip scroll arrows and the chip wrap

#### Changed

* **docs:** refresh the Introduction hero, constrain its title and description to 80% width, use buttons for component links, and add a scoped theme demo

#### Fixed

* **chip:** the remove control has a square box, so its hover circle is even on every side
* **datepicker:** the calendar fills the whole panel width at the larger sizes
* **select:** the chip row scrolls horizontally only and shows no scrollbar, and a full-width select no longer widens its parent as chips are added
* **pagination:** the panel behind the ellipsis has a solid surface, border and shadow

#### Removed

* **docs:** the "New design, opt in" card and the "Quick start" section on the Introduction page

### [3.56.1](https://github.com/pis2co/dasar-ui/compare/v3.56.0...v3.56.1) (2026-12-08)

#### Added

* **docs:** a shared code block component with syntax highlighting and a copy button, used by the examples, guides, markdown and notes
* **docs:** four Toast examples: provider setup, provider settings, service notification and several providers
* **select:** a `borderless` appearance, a `fluid` option, a `chip-wrap` option that lets the chips wrap onto new lines and grow the field height, and left and right arrow buttons that scroll an overflowing chip row
* **number-input:** a `borderless` appearance and a `fluid` option
* **docs:** Select examples for the chip scroll arrows and the chip wrap, and Borderless and Fluid variants on the Select and Number Input appearance examples

#### Changed

* **docs:** the Toast page and its Appearance, Placement and Scrollable examples are updated to describe the provider setup
* **docs:** each block title on the Changelog page is one chip that shows the kind icon, the kind name and the count, in the colour of the kind
* **docs:** refresh the Introduction hero, constrain its title and description to 80% width, use buttons for component links, and add a scoped theme demo
* **docs:** example text spacing uses `--dasar-space-base` in place of fixed pixel margins across the example pages

#### Fixed

* **chip:** the remove control has a square box, so its hover circle is even on every side
* **datepicker:** the calendar fills the whole panel width at the larger sizes
* **select:** the chip row scrolls horizontally only and shows no scrollbar, and a full-width select no longer widens its parent as chips are added
* **pagination:** the panel behind the ellipsis has a solid surface, border and shadow
* **drawer:** the resizing state no longer sets `animation: none`, so the drawer keeps its animation while it is dragged to a new size

#### Removed

* **docs:** the "New design, opt in" card and the "Quick start" section on the Introduction page

### [3.56.0](https://github.com/pis2co/dasar-ui/compare/v3.55.0...v3.56.0) (2026-12-08)

#### Added

* none

#### Changed

* **docs:** the icon sizes table on the Theming page shows one column of sizes for the new design

#### Fixed

* none

#### Removed

* **docs:** the "Turn the design on" example and note, and the "Design off" row, on the Theming page

### [3.55.0](https://github.com/pis2co/dasar-ui/compare/v3.54.0...v3.55.0) (2026-12-07)

#### Added

* none

#### Changed

* none

#### Fixed

* none

#### Removed

* **docs:** the header button that turned the new design on and off. The docs always show the new design
* **docs:** the "Design on" and "Both designs" scope chips on the reference notes, and the unused "Design off" chip. The note text stays

### [3.54.0](https://github.com/pis2co/dasar-ui/compare/v3.53.0...v3.54.0) (2026-12-07)

#### Added

* none

#### Changed

* **chip:** the default radius and the default size are both `sm` instead of `md` and `xs`, so chips are less round and a little larger; set `radius="full"` for a pill or `size="xs"` for the old size

#### Fixed

* **docs:** the chip radius input no longer says it defaults to a pill

#### Removed

* none

### [3.53.0](https://github.com/pis2co/dasar-ui/compare/v3.52.0...v3.53.0) (2026-12-07)

#### Added

* none

#### Changed

* **radio:** the circle's border is 2px thick instead of 1px, drawn in the strong theme border color, in the outline, filled and elevated appearances; `--dasar-radio-border-width` still overrides it. The drawn size is unchanged, so the border grows inward

#### Fixed

* none

#### Removed

* none

### [3.52.0](https://github.com/pis2co/dasar-ui/compare/v3.51.0...v3.52.0) (2026-12-07)

#### Added

* none

#### Changed

* **checkbox:** the box's border is 2px thick instead of 1px, drawn in the strong theme border color, in the outline, filled and elevated appearances; `--dasar-checkbox-border-width` still overrides it. The drawn size is unchanged, so the border grows inward

#### Fixed

* none

#### Removed

* none

### [3.51.0](https://github.com/pis2co/dasar-ui/compare/v3.50.0...v3.51.0) (2026-12-07)

#### Added

* **docs:** Fluid and Fluid borderless examples on the Textarea, Checkbox, Radio, Switch and Slider pages

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.50.0](https://github.com/pis2co/dasar-ui/compare/v3.49.0...v3.50.0) (2026-12-07)

#### Added

* **slider:** the thumb has an invisible hit area of at least `--dasar-ds-target-min` (35px) with the new design on, and keeps its drawn size
* **slider:** a `fluid` input that strips the control's own padding, margin, background and border so it sits flush inside another component
* **slider:** `borderless` appearance: no border, shadow or outline, the fill is kept and the focus ring stays

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.49.0](https://github.com/pis2co/dasar-ui/compare/v3.48.0...v3.49.0) (2026-12-07)

#### Added

* **switch:** with the new design on, the control has an invisible hit area of at least `--dasar-ds-target-min` (35px) and keeps its drawn size
* **switch:** a `fluid` input that strips the control's own padding, margin, background and border so it sits flush inside another component
* **switch:** `borderless` appearance: no border, shadow or outline, the fill is kept and the focus ring stays

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.48.0](https://github.com/pis2co/dasar-ui/compare/v3.47.0...v3.48.0) (2026-12-07)

#### Added

* **radio:** with the new design on, the control has an invisible hit area of at least `--dasar-ds-target-min` (35px) and keeps its drawn size
* **radio:** a `fluid` input that strips the control's own padding, margin, background and border so it sits flush inside another component
* **radio:** `borderless` appearance: no border, shadow or outline, the fill is kept and the focus ring stays, and an unchecked borderless circle gets a subtle fill so it stays visible

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.47.0](https://github.com/pis2co/dasar-ui/compare/v3.46.0...v3.47.0) (2026-12-07)

#### Added

* **checkbox:** with the new design on, the control has an invisible hit area of at least `--dasar-ds-target-min` (35px) and keeps its drawn size
* **checkbox:** a `fluid` input that strips the control's own padding, margin, background and border so it sits flush inside another component
* **checkbox:** `borderless` appearance: no border, shadow or outline, the fill is kept and the focus ring stays, and an unchecked borderless box gets a subtle fill so it stays visible

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.46.0](https://github.com/pis2co/dasar-ui/compare/v3.45.3...v3.46.0) (2026-12-07)

#### Added

* **textarea:** a `fluid` input that strips the control's own padding, margin, background and border so it sits flush inside another component
* **textarea:** `borderless` appearance: no border, shadow or outline, the fill is kept and the focus ring stays

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.45.3](https://github.com/pis2co/dasar-ui/compare/v3.45.2...v3.45.3) (2026-12-07)

#### Added

* none

#### Changed

* none

#### Fixed

* **docs:** ten examples imported no component and used a custom elements schema, so their tags drew nothing: checkbox and radio Appearance and Group appearance, drawer Appearance and the toggle Appearance, Basic, Disabled, Sizes and Variants. They now import the real component. The radio group examples also use `checked-value` on their options

#### Removed

* none

### [3.45.2](https://github.com/pis2co/dasar-ui/compare/v3.45.1...v3.45.2) (2026-12-07)

#### Added

* none

#### Changed

* none

#### Fixed

* **radio:** a radio inside a radio group drew no circle, because the circle sat inside the visually hidden button. The hiding rule now applies to the standalone input only and the grouped button stays visible, with its own focus ring

#### Removed

* none

### [3.45.1](https://github.com/pis2co/dasar-ui/compare/v3.45.0...v3.45.1) (2026-12-07)

#### Added

* none

#### Changed

* none

#### Fixed

* **datepicker, pin, slider, toast, tooltip:** the padding and gap rules used `--dasar-space-2`, which is not defined, so the whole declaration was dropped and the space rendered as 0. They now use `--dasar-space-base`
* **docs:** the Calendar events example uses `--dasar-space-base` for its gaps

#### Removed

* none

### [3.45.0](https://github.com/pis2co/dasar-ui/compare/v3.44.1...v3.45.0) (2026-12-05)

#### Added

* none

#### Changed

* **chip:** a chip with no click handler and no remove control shows no hover, no pressed look and no pointer. It turns interactive when it is removable or when something listens to `onClick`
* **docs:** the Tabs Fluid and Fluid borderless examples change their content when a tab is clicked, and the Modal Fluid borderless example also sets `body-fluid` so the body padding is removed too

#### Fixed

* none

#### Removed

* none

### [3.44.1](https://github.com/pis2co/dasar-ui/compare/v3.44.0...v3.44.1) (2026-12-05)

#### Added

* none

#### Changed

* none

#### Fixed

* **chip:** with the new design on, a removable chip reserves room at the end of the label, so the close control no longer covers the last letters

#### Removed

* none

### [3.44.0](https://github.com/pis2co/dasar-ui/compare/v3.43.2...v3.44.0) (2026-12-05)

#### Added

* **docs:** a Fluid borderless example on the Card, Modal and Table pages, and the Drawer Fluid borderless example uses a defined spacing variable for its caption gap

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.43.2](https://github.com/pis2co/dasar-ui/compare/v3.43.1...v3.43.2) (2026-12-05)

#### Added

* none

#### Changed

* none

#### Fixed

* **tabs:** the tab slot and scroll buttons no longer log the hydration error `NG0501` on the Tabs page, because they skip hydration

#### Removed

* none

### [3.43.1](https://github.com/pis2co/dasar-ui/compare/v3.43.0...v3.43.1) (2026-12-05)

#### Added

* none

#### Changed

* none

#### Fixed

* **calendar:** the grid wrapper and the compact row padding used a spacing variable that does not exist, so they rendered with no side padding; they now use `--dasar-space-base`

#### Removed

* none

### [3.43.0](https://github.com/pis2co/dasar-ui/compare/v3.42.0...v3.43.0) (2026-12-05)

#### Added

* **menu:** `appearance="borderless"` draws no border, shadow or divider line and keeps the item focus ring; a Fluid borderless example on the Menu page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.42.0](https://github.com/pis2co/dasar-ui/compare/v3.41.0...v3.42.0) (2026-12-05)

#### Added

* **drawer:** `appearance="borderless"` draws no border, shadow or divider line; a Fluid borderless example on the Drawer page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.41.0](https://github.com/pis2co/dasar-ui/compare/v3.40.0...v3.41.0) (2026-12-05)

#### Added

* **datepicker:** `appearance="borderless"` draws no border or shadow on the field and no line in the dropdown (header, divider, navigation buttons and today ring), keeping the panel shadow and the focus ring; a Fluid borderless example on the Datepicker page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.40.0](https://github.com/pis2co/dasar-ui/compare/v3.39.0...v3.40.0) (2026-12-05)

#### Added

* **input:** `appearance="borderless"` draws no border or shadow and keeps the focus ring; a Fluid borderless example on the Input page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.39.0](https://github.com/pis2co/dasar-ui/compare/v3.38.0...v3.39.0) (2026-12-05)

#### Added

* **tabs:** `appearance="borderless"` draws no border or line around or between tabs; a Fluid borderless example on the Tabs page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.38.0](https://github.com/pis2co/dasar-ui/compare/v3.37.0...v3.38.0) (2026-12-05)

#### Added

* **toggle:** `appearance="borderless"` keeps the fill and draws no border or shadow, including the selected and pressed states; a Fluid borderless example on the Toggle page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.37.0](https://github.com/pis2co/dasar-ui/compare/v3.36.0...v3.37.0) (2026-12-05)

#### Added

* **pagination:** `appearance="borderless"` forwards `borderless` to the page buttons; a Fluid borderless example on the Pagination page

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.36.0](https://github.com/pis2co/dasar-ui/compare/v3.35.1...v3.36.0) (2026-12-05)

#### Added

* **button:** `appearance="borderless"` keeps the fill and draws no border, shadow or outline, and chip gets it through its button; a Fluid borderless example on the Button and Chip pages

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.35.1](https://github.com/pis2co/dasar-ui/compare/v3.35.0...v3.35.1) (2026-12-05)

#### Added

* none

#### Changed

* none

#### Fixed

* **modal:** a borderless modal no longer draws the line above its action area, so it shows no border and no divider lines; the Appearance example now says so

#### Removed

* none

### [3.35.0](https://github.com/pis2co/dasar-ui/compare/v3.34.1...v3.35.0) (2026-12-04)

#### Added

* **docs:** a Fluid example on the card, chip, datepicker, drawer, icon, menu, modal and table pages, each showing the fluid component beside a normal one

#### Changed

* **design:** the new design control heights are a fixed ladder of 24, 28, 35, 42 and 49px for xs to xl, shared by the button, input, select, number input, datepicker, pin and pagination. The minimum hit area is 35px, and default chips, toggles and menus keep their old drawn heights. The old design is unchanged
* **button:** in the new design a label button reaches its height with a minimum height and 4px vertical padding, so a label that wraps still grows the button
* **design:** fluid menu, tabs, icon, modal and drawer sections measure the same as the old design again; fluid buttons, chips and the card sections that hold ladder controls keep the ladder heights, and card and modal padding still differs from the old design

#### Fixed

* none

#### Removed

* none

### [3.34.1](https://github.com/pis2co/dasar-ui/compare/v3.34.0...v3.34.1) (2026-12-03)

#### Added

* none

#### Changed

* **calendar:** in the dashboard variant a day with events reserves its own row for the dots, with more space between the date and the dots
* **calendar:** the dropdown variant never shows the more text, only up to two dots
* **docs:** the Theming page has a Surface and color tokens example with scoped providers that change background, text, border and primary colors
* **docs:** the Drawer page has a Filter panel example and the Menu page has a Filter menu example, both with basic and advanced filters

#### Fixed

* **calendar:** the default agenda list had no gap and padding between its items because of an undefined spacing variable

#### Removed

* none

### [3.34.0](https://github.com/pis2co/dasar-ui/compare/v3.33.0...v3.34.0) (2026-12-03)

#### Added

* **calendar:** `events` input, an array of `{ date, label, time?, ...your own fields }`. A day with events shows up to two dots, and a small text after them from the third event. The date is a `Date` or a string, and matches by local day
* **calendar:** `more-label` input and `calendar.moreLabel` config key for the text beside the dots, default `more`
* **calendar:** a day with events is a clickable cell with a ripple. A click emits the new `onEventsClick` output with `{ date, events }` and opens an agenda modal listing the events
* **calendar:** `agenda-modal` input and `calendar.agendaModal` config key, default `true`. Set `false` to skip the modal and use your own page with `onEventsClick`
* **calendar:** `calendar-agenda-template` slot that replaces the whole agenda modal body, with the events, the date and a `close` function as context
* **calendar:** theme keys and variables `--dasar-calendar-event-dot-color`, `--dasar-calendar-event-dot-size`, `--dasar-calendar-event-dot-gap`, `--dasar-calendar-event-more-color` and `--dasar-calendar-event-more-font-size`

#### Changed

* **docs:** the Calendar page has an Events and Agenda example with the default modal, a custom modal body and an own page, and the API rows for the new inputs, output, slot and variables

#### Fixed

* none

#### Removed

* none

### [3.33.0](https://github.com/pis2co/dasar-ui/compare/v3.32.0...v3.33.0) (2026-12-02)

#### Added

* none

#### Changed

* **select:** with the new design on, the multi select draws each option mark with a presentational `dasar-checkbox` in the size of the select. The option row stays the only control. With the design off the native checkbox stays

#### Fixed

* **select:** with the new design on, an option no longer holds a second focusable control
* **select:** the empty option mark keeps a visible border on a highlighted row, also in dark mode. `--dasar-checkbox-border-color` still overrides it

#### Removed

* none

### [3.32.0](https://github.com/pis2co/dasar-ui/compare/v3.31.0...v3.32.0) (2026-12-02)

#### Added

* **select:** `aria-label` input, set on the arrow button, which takes keyboard focus, and on the search field, with the design on or off. Unset adds no attribute

#### Changed

* **docs:** the code copy button, changelog filters, search box, icon tiles and the table, PIN and breakpoint examples are drawn with dasar-ui components
* **docs:** reference notes, callouts, changelog releases, guide steps, link cards and badges are drawn with dasar-ui cards, alerts and chips

#### Fixed

* **docs:** guides written with Windows line endings lost their step numbers

#### Removed

* none

### [3.31.0](https://github.com/pis2co/dasar-ui/compare/v3.30.0...v3.31.0) (2026-12-02)

#### Added

* **checkbox:** `presentational` input, default false. Only the box and the label are drawn, with no button, hidden from screen readers. `value` still sets the mark

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.30.0](https://github.com/pis2co/dasar-ui/compare/v3.29.0...v3.30.0) (2026-12-02)

#### Added

* **alert:** `live` input, default true. `false` removes the `status` or `alert` role

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.29.0](https://github.com/pis2co/dasar-ui/compare/v3.28.0...v3.29.0) (2026-12-02)

#### Added

* **chip:** `static` input, default false. The chip holds no button, takes no focus, does not emit `onClick` and lets a click reach the element around it. A removable chip keeps its remove button

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.28.0](https://github.com/pis2co/dasar-ui/compare/v3.27.0...v3.28.0) (2026-12-02)

#### Added

* **button:** `aria-pressed` input, set on the native button. Unset adds no attribute
* **button:** `static` input, default false. It draws a `span` with the same classes and content, with nothing to focus or press and no enlarged hit area

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.27.0](https://github.com/pis2co/dasar-ui/compare/v3.26.2...v3.27.0) (2026-12-02)

#### Added

* **input:** `aria-label`, `aria-controls`, `aria-expanded`, `aria-activedescendant`, `role` and `autocomplete` inputs are set on the native field, with the design on or off. Unset adds no attribute. The host element keeps no `role`
* **docs:** search over pages, examples, API names, config keys, CSS variables and icons, from a top bar button, Ctrl+K or `/`
* **docs:** resizable sidebar that remembers its width, a page list drawer on narrow screens, and sticky section tabs
* **docs:** Component Reference notes, icon search, CSS variable values with color swatches and links, searchable theme tokens and component config, and Plus Jakarta Sans in the Customize dialog

#### Changed

* **docs:** the introduction, installation, getting started, changelog and theming overview pages have a new layout
* **docs:** the docs app opens with the new design on

#### Fixed

* **docs:** server rendering threw `cancelAnimationFrame is not defined` when the docs layout was destroyed

#### Removed

* none

### [3.26.2](https://github.com/pis2co/dasar-ui/compare/v3.26.1...v3.26.2) (2026-12-02)

#### Added

* none

#### Changed

* none

#### Fixed

* **slider:** the thumb was measured across the padded box while the track is narrower, so at 0 it sat about 10px left of the track start and at 100 about 10px right of the track end, outside the box. It is now measured along the track and stays inside the box at both ends. The thumb moved inside the track element, and the class names are unchanged

#### Removed

* none

### [3.26.1](https://github.com/pis2co/dasar-ui/compare/v3.26.0...v3.26.1) (2026-12-02)

#### Added

* none

#### Changed

* none

#### Fixed

* **calendar:** in the dropdown, a day inside a date range lost the range background while the pointer was over it. It now keeps the range color, and only the number gets the hover circle

#### Removed

* none

### [3.26.0](https://github.com/pis2co/dasar-ui/compare/v3.25.0...v3.26.0) (2026-12-02)

#### Added

* none

#### Changed

* **datepicker:** with the design on, the trigger height matches the button sizes: sm 30px, md 38px, lg 42px and xl 54px
* **datepicker:** with the design on, the date and the date and time dropdowns open straight on the calendar, with no title row. The time dropdown keeps its title row, at the height and padding of the time row under it

#### Fixed

* none

#### Removed

* none

### [3.25.0](https://github.com/pis2co/dasar-ui/compare/v3.24.1...v3.25.0) (2026-12-02)

#### Added

* none

#### Changed

* **input, select, number-input, pin:** with the design on, the height at each size is the label button height: sm 30px, md 38px, lg 42px and xl 54px, so a field and a button sit level in a row. The pin is square at the same size. The height variables, such as `--dasar-input-height-md`, still override it

#### Fixed

* none

#### Removed

* none

### [3.24.1](https://github.com/pis2co/dasar-ui/compare/v3.24.0...v3.24.1) (2026-12-02)

#### Added

* none

#### Changed

* none

#### Fixed

* **pagination:** with the design on, the previous and next buttons, the page numbers and the ellipsis were different sizes. Each item is now at least as wide as an icon only button is tall, so one digit is a square and a longer number grows wider

#### Removed

* none

### [3.24.0](https://github.com/pis2co/dasar-ui/compare/v3.23.1...v3.24.0) (2026-12-02)

#### Added

* **theme:** `--dasar-ds-control-height-xs` to `-xl`, defined only with the design on: 24, 30, 38, 42 and 54px

#### Changed

* **button:** with the design on, the vertical padding of a label button is half of the horizontal padding, so a medium button is 8px above and below and 16px at the sides, about 38px tall. `--dasar-btn-height-*` now sets a minimum that an app can raise
* **button:** with the design on, an icon only button is a square at the shared control height: 24, 30, 38, 42 and 54px from xs to xl. It was 24, 32, 40, 48 and 56px

#### Fixed

* none

#### Removed

* none

### [3.23.1](https://github.com/pis2co/dasar-ui/compare/v3.23.0...v3.23.1) (2026-12-02)

#### Added

* none

#### Changed

* **card, modal, drawer, tabs, tree:** with the design on, the default `spacing` is `relaxed`. With it off the default stays `normal`, so 3.x apps look the same. `normal` still works and means the same as `relaxed`
* **card, modal, drawer:** with the design on, a relaxed header takes 8px above, below and at the end and 16px at the start, and a relaxed footer and body take 16px on every side. This replaces the 16px on every side described for the header in 3.19.0 to 3.21.0
* **card, modal, drawer:** with the design on, a compact header, body and footer take 8px on every side, so the title lines up with the body and the footer
* **card, modal, drawer:** the close button sits inside the header padding, with its corner curve unchanged. In the drawer it is 8px from the top and end edges. A header with no padding keeps a 4px corner inset

#### Fixed

* **card, modal, drawer:** with the design on, the body padding fell back to a smaller value and did not match the header and footer

#### Removed

* none

### [3.23.0](https://github.com/pis2co/dasar-ui/compare/v3.22.0...v3.23.0) (2026-12-02)

#### Added

* **tabs:** `spacing="relaxed"`, the new name of `normal`. With the design on the default is compact. With it off the default stays normal. `normal` keeps working and means the same as `relaxed`
* **menu, list, tabs:** with the design on, `radius` and `size` follow the nearest card, modal, drawer or alert, unless set on the component
* **specs:** container radius, matching curve corners and footer spacing are covered for card, modal, drawer, alert, menu, list and tabs

#### Changed

* **menu, list, tabs:** with the design on, the first and last items and the active parts follow the container curve

#### Fixed

* none

#### Removed

* none

### [3.22.0](https://github.com/pis2co/dasar-ui/compare/v3.21.0...v3.22.0) (2026-12-02)

#### Added

* **alert:** with the design on, components inside follow the alert `radius` unless they set their own

#### Changed

* **alert:** with the design on, the default corner radius is md, 8px, as on button, card and modal

#### Fixed

* none

#### Removed

* none

### [3.21.0](https://github.com/pis2co/dasar-ui/compare/v3.20.0...v3.21.0) (2026-12-02)

#### Added

* **drawer:** `spacing` input (`relaxed`, `normal` or `compact`), as on card and modal. With the design on the default is compact. With it off the default stays normal. `normal` keeps working and means the same as `relaxed`
* **drawer:** `radius` input (a corner size name for the page facing corners) and `size` input (`sm`, `md` or `lg`, for the close button). Both are unset by default. `components.drawer.radius` is a theme key mapped to `--dasar-drawer-radius`
* **drawer:** with the design on, components inside follow the drawer `radius` and `size` unless they set their own
* **drawer:** new overlay specs and a footer actions docs example

#### Changed

* **drawer:** with the design on, the header, body and footer take 16px on every side with `spacing="relaxed"`, and 8px with `spacing="compact"`. The close sits inside the header padding, and its corner curve still uses the 4px inset

#### Fixed

* none

#### Removed

* none

### [3.20.0](https://github.com/pis2co/dasar-ui/compare/v3.19.0...v3.20.0) (2026-12-02)

#### Added

* **modal:** with the design on, components inside follow the modal `radius` and `size` unless they set their own
* **modal:** new overlay specs for the API, close, layout, projection and action slots

#### Changed

* **modal:** `spacing` accepts `relaxed`, the new name of `normal`. With the design on the default is compact. With it off the default stays normal. `normal` keeps working and means the same as `relaxed`
* **modal:** with the design on, the header and footer take 16px on every side with `spacing="relaxed"`, and 8px with `spacing="compact"`. The close sits inside the header padding, with its corner curve unchanged. A fluid header keeps the 4px corner inset
* **modal:** with the design on, `radius` names map to none 0, xs 4, sm 4, md 8 (default), lg 12, xl 16 and full. Footer buttons follow the radius name
* **docs:** the modal examples no longer set `size` and `radius` on their footer buttons, so they follow the modal

#### Fixed

* none

#### Removed

* none

### [3.19.0](https://github.com/pis2co/dasar-ui/compare/v3.18.0...v3.19.0) (2026-12-02)

#### Added

* **card:** with the design on, components inside follow the card `radius` and `size` unless they set their own
* **card:** new overlay specs for the action slots, close, caption and fluid states

#### Changed

* **card:** `spacing` accepts `relaxed`, the new name of `normal`. With the design on the default is compact. With it off the default stays normal. `normal` keeps working and means the same as `relaxed`
* **card:** with the design on, the header and footer take 16px on every side with `spacing="relaxed"`, and 8px with `spacing="compact"`. The close sits inside the header padding, with its corner curve unchanged. A fluid header keeps the 4px corner inset
* **card:** with the design on, `radius` names map to none 0, xs 4, sm 4, md 8 (default), lg 12, xl 16 and full. Footer buttons follow the radius name instead of keeping their own
* **docs:** the card page and its API rows describe the corner size and what components inside follow

#### Fixed

* none

#### Removed

* none

### [3.18.0](https://github.com/pis2co/dasar-ui/compare/v3.17.0...v3.18.0) (2026-12-02)

#### Added

* **tree:** `spacing="relaxed"`
* **parent-style:** `DASAR_PARENT_STYLE` token and the `DasarParentStyle` and `DasarStyleKey` types, exported from the public API
* **button, button-group, chip, input, textarea, number-input, pin, select, datepicker, calendar, checkbox, radio, switch, slider, toggle, table, tree, pagination:** with the design on, `radius` and `size` follow the nearest card, modal, drawer or alert. A value set on the component itself always wins. Components that have no `radius` or no `size` follow only the one they have

#### Changed

* **tree:** `spacing` accepts `relaxed`, the new name of `normal`. With the design on the default is compact. With it off the default stays normal. `normal` keeps working and means the same as `relaxed`
* **button-group:** its buttons get the group `size` and `radius` as before. A button that sets none hands the value back to the parent, or to the default

#### Fixed

* none

#### Removed

* none

### [3.17.0](https://github.com/pis2co/dasar-ui/compare/v3.16.1...v3.17.0) (2026-12-01)

#### Added

* **ripple:** `effect-class` and `effect-style` inputs, with config keys under `components.ripple`
* **docs:** the ripple page describes the new inputs, with an example

#### Changed

* **ripple:** with the design on, the effect takes 250ms with the design easing. With it off it stays 500ms

#### Fixed

* none

#### Removed

* none

### [3.16.1](https://github.com/pis2co/dasar-ui/compare/v3.16.0...v3.16.1) (2026-12-01)

#### Added

* none

#### Changed

* **ripple:** the host `position` and `overflow` are written without `!important`, so app styles with higher priority can change them. An app rule that makes overflow visible lets the ripple show outside the host

#### Fixed

* **ripple:** app styles could not override the host `position` and `overflow`

#### Removed

* none

### [3.16.0](https://github.com/pis2co/dasar-ui/compare/v3.15.1...v3.16.0) (2026-12-01)

#### Added

* **menu:** `divider-class`, `divider-style`, `label-class` and `label-style` inputs, with matching config keys
* **docs:** the menu page describes the new inputs, with an example

#### Changed

* **menu:** `fluid` now also removes the panel padding, in both designs
* **menu:** with the design on, the panel and items use design spacing, text, corners, motion and elevation. Items are at least 32, 40 and 48px high for `sm`, `md` and `lg`, which is below the 44px target for the first two. A long label ends in an ellipsis and its full text is the title

#### Fixed

* none

#### Removed

* none

### [3.15.1](https://github.com/pis2co/dasar-ui/compare/v3.15.0...v3.15.1) (2026-12-01)

#### Added

* **menu:** `itemFocusRing` and `itemActiveBackground` theme keys

#### Changed

* **menu:** a focused item now has a ring and a pressed item has its own background, in both designs

#### Fixed

* **menu:** keyboard focus on an item had no visible ring
* **menu:** the `container-class` and `container-style` inputs had no effect. They now apply to the host
* **menu:** reduced motion did not stop the panel animation or the item transition

#### Removed

* none

### [3.15.0](https://github.com/pis2co/dasar-ui/compare/v3.14.1...v3.15.0) (2026-12-01)

#### Added

* **chip:** `icon-class`, `icon-style`, `close-class`, `close-style` and `content-fluid` inputs, with matching config keys
* **chip:** `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-expanded`, `aria-controls`, `aria-haspopup` and `aria-current` inputs are passed to the main button
* **chip:** `closeTargetMin` theme key. With the design on, the remove button has an invisible 44px hit area, which may overlap the main button
* **docs:** the chip page describes the new inputs, with an example

#### Changed

* **chip:** with the design on, a long label stays on one line with an ellipsis and the full text is its title, and the inner gap uses the design spacing. Nothing changes with the design off

#### Fixed

* none

#### Removed

* none

### [3.14.1](https://github.com/pis2co/dasar-ui/compare/v3.14.0...v3.14.1) (2026-12-01)

#### Added

* **chip:** `closeFocusRing` and `closeInsetInlineEnd` theme keys

#### Changed

* **chip:** the remove control is now a native `button` next to the main button instead of a `span` inside it. Class names stay. A style that expects `.chip-close-wrapper` inside `.dasar-chip-container` no longer matches
* **chip:** with the design on, the remove button sits 4px from the end edge in both writing directions, with a round corner

#### Fixed

* **chip:** the remove control could not be reached or used by keyboard, and had no focus ring
* **chip:** the remove control hover background never appeared
* **chip:** reduced motion did not stop the remove control transition

#### Removed

* none

### [3.14.0](https://github.com/pis2co/dasar-ui/compare/v3.13.1...v3.14.0) (2026-12-01)

#### Added

* **toggle:** `toggle-fluid`, `host-class` and `host-style` inputs, with config keys `toggleFluid`, `hostClass` and `hostStyle`
* **toggle:** `focusRing` and `targetMin` theme keys. `--dasar-toggle-focus-ring` sets the fluid focus ring
* **toggle:** with the design on, an invisible 44 by 44px hit area that keeps the drawn size. `--dasar-toggle-target-min` changes it
* **docs:** the toggle page describes the new inputs, with an example

#### Changed

* **toggle:** with the design on, sizes, spacing, text, corners, motion and elevation use the design values and labels wrap. Component variables still win. Nothing changes with the design off
* **toggle:** a `dasar-toggle-content` element inside the native button holds the projected content. It makes no box with the design off. A style aimed at direct children of `.dasar-toggle-native` no longer matches projected content

#### Fixed

* none

#### Removed

* none

### [3.13.1](https://github.com/pis2co/dasar-ui/compare/v3.13.0...v3.13.1) (2026-12-01)

#### Added

* **toggle:** `aria-labelledby`, `aria-describedby`, `aria-expanded`, `aria-controls`, `aria-haspopup` and `aria-current` inputs are passed to the native button, with the design on or off
* **toggle:** the success, warning and danger hover background and border keys and the secondary hover border key can now be set from the theme. The styles already read these variables

#### Changed

* **toggle:** when no focus ring variable is set, every variant now uses `--dasar-ds-focus-ring-color`, a blue that meets 3:1, in both designs. A variant `--dasar-toggle-*-focus-ring` variable still wins
* **toggle:** pressing a toggle now dims it and adds an inset shadow, in both designs

#### Fixed

* **toggle:** the `xl` height used an undefined variable, so the height was not applied
* **toggle:** `--dasar-toggle-disabled-opacity` was ignored by the styles
* **toggle:** reduced motion did not stop the hover and pressed motion

#### Removed

* none

### [3.13.0](https://github.com/pis2co/dasar-ui/compare/v3.12.1...v3.13.0) (2026-12-01)

#### Added

* **docs:** the button group page describes the group name and description, with an example

#### Changed

* **button-group:** with the design on, detached buttons use the design gap and corner names use the design radius values. `--dasar-btn-group-gap` still wins. Nothing changes with the design off
* **button-group:** with the design on, the hit area of a button in an attached group does not grow along the joined side, so it never covers its neighbour

#### Fixed

* none

#### Removed

* none

### [3.12.1](https://github.com/pis2co/dasar-ui/compare/v3.12.0...v3.12.1) (2026-12-01)

#### Added

* **button-group:** `aria-label` and `aria-describedby` inputs are set on the element with `role="group"`, with the design on or off. An app can now name a group without extra markup

#### Changed

* none

#### Fixed

* **button-group:** there was no way to give the element with `role="group"` an accessible name or description

#### Removed

* none

### [3.12.0](https://github.com/pis2co/dasar-ui/compare/v3.11.1...v3.12.0) (2026-12-01)

#### Added

* **button:** with the design on, an invisible 44 by 44px hit area that keeps the drawn size. `--dasar-btn-target-min`, theme key `targetMin`, changes it, and `0px` removes it. Closely spaced, joined or clipped buttons get less
* **button:** a `dasar-button-content` element inside the native button holds the projected content. It makes no box with the design off. A style aimed at direct children of `.dasar-button-native` no longer matches projected content
* **docs:** the button page describes the accessibility inputs, with an example

#### Changed

* **button:** with the design on, heights are `xs` 24, `sm` 32, `md` 40, `lg` 48 and `xl` 56px, with design spacing, text sizes, corners, motion and elevation. Component variables still win. Nothing changes with the design off
* **button:** with the design on, labels wrap and the height is a minimum. Icon only buttons are square, and a size set by another component, such as the card close button, is kept

#### Fixed

* none

#### Removed

* none

### [3.11.1](https://github.com/pis2co/dasar-ui/compare/v3.11.0...v3.11.1) (2026-12-01)

#### Added

* **button:** `aria-labelledby`, `aria-describedby`, `aria-expanded`, `aria-controls`, `aria-haspopup` and `aria-current` inputs are passed to the native button, with the design on or off
* **button:** `focusRing` theme key, which sets `--dasar-btn-focus-ring` for the `fluid` focus ring

#### Changed

* **button:** when no focus ring variable is set, every variant now uses `--dasar-ds-focus-ring-color`, a blue that meets 3:1, in both designs. A variant `--dasar-btn-*-focus-ring` variable still wins
* **button:** the `fluid` rules no longer use `!important`, so inline styles and `button-style` now win over them. An app that relied on `fluid` beating its own styles must remove them

#### Fixed

* **button:** `fluid` buttons had no visible keyboard focus. They now show a ring
* **button:** several focus rings were below 3:1 contrast
* **button:** reduced motion now stops the transitions of every appearance and variant, not only the pressed one

#### Removed

* none

### [3.11.0](https://github.com/pis2co/dasar-ui/compare/v3.10.0...v3.11.0) (2026-12-01)

#### Added

* **theme-provider:** with the design on, the wrapper sets `--dasar-theme-text-secondary-color` to the design color and adds `--dasar-theme-text-primary-accent-color`. Filled controls keep the primary color
* **docs:** a top bar and menu switch compares both designs, and the Theming Overview page has a New Design guide

#### Changed

* **icon:** with the design on, icons are square: `xs` 12, `sm` 16, `md` 20, `lg` 24, `xl` 32, `none` and `full` 16, and a number keeps its value for both sides. With it off, sizes stay as before
* **theme-provider:** with the design on, the background transition takes 250ms instead of 300ms. Other components do not change yet

#### Fixed

* none

#### Removed

* none

### [3.10.0](https://github.com/pis2co/dasar-ui/compare/v3.9.0...v3.10.0) (2026-12-01)

#### Added

* **theme:** `provideDasarDesign()` turns the new design on at startup, `DasarThemeService.setNewDesign()` switches it at run time, `newDesign` reads it, and `DasarThemeConfig.newDesign` sets it through `setGlobalTheme`. It is off by default and marks the document element with `data-dasar-design="on"`. In this version the setting changes no appearance

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.9.0](https://github.com/pis2co/dasar-ui/compare/v3.8.0...v3.9.0) (2026-12-01)

#### Added

* **theme:** `--dasar-ds-*` variables for spacing, radius, font size, line height, elevation, motion, target size, focus ring and contrast colors, with light and dark values. No component reads them yet, so nothing looks different. Current variables keep their names and values
* **theme:** `design` group in `tokens.light` and `tokens.dark`, typed as `DasarThemeDesign`. Nothing is written unless an app sets it, and dark does not fall back to light

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.8.0](https://github.com/pis2co/dasar-ui/compare/v3.7.2...v3.8.0) (2026-12-01)

#### Added

* **icon:** `icon-class` and `icon-style` inputs, with config keys `iconClass` and `iconStyle`
* **icon:** `icon` theme group in `setGlobalTheme` and provider `tokenConfig`. `color` sets `--dasar-icon-color` and `strokeWidth` sets `--dasar-icon-stroke-width`. An explicit input or component config wins. App style rules on the SVG still win over the theme values

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.7.2](https://github.com/pis2co/dasar-ui/compare/v3.7.1...v3.7.2) (2026-12-01)

#### Added

* none

#### Changed

* **icon:** an unknown name still renders nothing, and now logs one console warning per name in development mode

#### Fixed

* **icon:** the `color` input did not reach paths that paint with `currentColor`, found in 51 icons. They now follow it, which changes how those icons look when `color` is set
* **icon:** `fluid` used an invalid padding value. It now sets zero padding
* **icon:** values from the icon registry are escaped like the other SVG values

#### Removed

* none

### [3.7.1](https://github.com/pis2co/dasar-ui/compare/v3.7.0...v3.7.1) (2026-12-01)

#### Added

* **icon:** `label` input. When set, the SVG gets `role="img"` with that name

#### Changed

* **icon:** the SVG now has `aria-hidden="true"` by default and `focusable="false"`. An icon that carried meaning on its own needs a `label`, or a name on the control around it

#### Fixed

* **icon:** decorative icons were exposed to assistive technology as unnamed graphics

#### Removed

* none

### [3.7.0](https://github.com/pis2co/dasar-ui/compare/v3.6.0...v3.7.0) (2026-12-01)

#### Added

* **breakpoint:** `breakpoint-class` and `breakpoint-style` inputs apply to the host, with component config keys `breakpointClass` and `breakpointStyle`. Current host classes, classes the app writes and the `hidden-at` and `show-at` behaviour stay

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.6.0](https://github.com/pis2co/dasar-ui/compare/v3.5.5...v3.6.0) (2026-12-01)

#### Added

* **theme-provider:** `wrapper-class` and `wrapper-style` inputs apply to the inner `.dasar-theme-wrapper` element. They have no component config keys, because the provider is the source of config

#### Changed

* none

#### Fixed

* none

#### Removed

* none

### [3.5.5](https://github.com/pis2co/dasar-ui/compare/v3.5.4...v3.5.5) (2026-12-01)

#### Added

* none

#### Changed

* none

#### Fixed

* **theme-provider:** the background transition ran even when the system asks for reduced motion. It is now turned off in that case. No app change is needed

#### Removed

* none

### [3.5.4](https://github.com/pis2co/dasar-ui/compare/v3.5.3...v3.5.4) (2026-12-01)

#### Added

* none

#### Changed

* **theme-provider:** a provider now writes `--dasar-theme-text-color` on itself from the text primary color of its mode. An app that set this variable in CSS above a provider now gets the provider value inside it. Set `textPrimaryColor` in the theme config instead

#### Fixed

* **theme-provider:** plain text in a light provider inside a dark one could be white on white. A light provider and any `[data-theme="light"]` area now reset the plain text color
* **theme-provider:** `textPrimaryColor` did not change plain text inside the provider. It now does, which is visible in apps that already set it

#### Removed

* none

### [3.5.3](https://github.com/pis2co/dasar-ui/compare/v3.5.2...v3.5.3) (2026-12-01)

#### Added

* none

#### Changed

* none

#### Fixed

* **theme-provider:** custom palette variables from `colorConfig` were removed when the mode or `tokenConfig` changed, including on a nested provider that follows its parent. They now stay. No app change is needed
* **theme-provider:** setting `colorConfig` to `undefined`, or leaving a shade out of a new object, kept the old variables. They are now removed
* **docs:** the PIN examples render real PIN fields, and the production docs build is back under its size budget by loading pages when they are opened

#### Removed

* none

### [3.5.2](https://github.com/pis2co/dasar-ui/compare/v3.5.1...v3.5.2) (2026-11-30)

#### Added

* none

#### Changed

* none

#### Fixed

* **icon (security):** `color`, `stroke` and `size` on `dasar-icon` went into the SVG markup unescaped, and that markup skips the Angular HTML sanitizer. A value holding quotes or angle brackets could add attributes or elements, so an app that binds user controlled data to these inputs was open to script injection. The characters `&`, `<`, `>` and `"` are now escaped. Normal values such as named colors, `currentColor`, `rgb()`, `var()` and numbers render as before. The fix applies to every app and needs no code change. Apps that pass user controlled data to these inputs should upgrade
* **icon:** a `name` that exists on every JavaScript object, such as `constructor`, threw an error. Only names in the icon registry are looked up now, and any other name renders no icon

#### Removed

* none

### [3.5.1](///compare/v3.5.0...v3.5.1) (2026-11-30)

## [3.5.0](///compare/v3.4.1...v3.5.0) (2026-11-30)


### Features

* **card:** add action alignment and fix header layout 4b7ff6c, closes #32
* **docs:** generated docs content, decimal and form examples, win scripts 6370982


### Bug Fixes

* **z-index:** new stack for overlapping components 4eca6c4

### [3.4.2](https://github.com/pis2co/dasar-ui/compare/v3.4.1...v3.4.2) (2026-11-20)


### Features

* **docs:** generated docs content, decimal and form examples, win scripts ([73ef369](https://github.com/pis2co/dasar-ui/commit/73ef3691e68c05d4a4ed22ea0881e1bc15f08603))


### Bug Fixes

* **z-index:** new stack for overlapping components ([93f865e](https://github.com/pis2co/dasar-ui/commit/93f865e2d46f1b32f1ecbb1817efbcf9ab7e08ba))

### [3.4.1](https://github.com/pis2co/dasar-ui/compare/v3.4.0...v3.4.1) (2026-11-20)

## [3.4.0](https://github.com/pis2co/dasar-ui/compare/v3.3.0...v3.4.0) (2026-11-16)

## [3.3.0](https://github.com/pis2co/dasar-ui/compare/v3.2.0...v3.3.0) (2026-11-16)


### Bug Fixes

* align calendar/datepicker header typography with day cell weight ([f7fe47d](https://github.com/pis2co/dasar-ui/commit/f7fe47d454a68a35a6636aee78cb9741312cdddf))

## [3.2.0](https://github.com/pis2co/dasar-ui/compare/v3.1.0...v3.2.0) (2026-11-16)


### Bug Fixes

* prevent bootstrap crash when a trigger is projected into dasar-theme-provider ([39d0508](https://github.com/pis2co/dasar-ui/commit/39d05082921eab191fcc92168e8538829b44a975))

## [3.1.0](https://github.com/pis2co/dasar-ui/compare/v3.0.1...v3.1.0) (2026-11-16)


### Bug Fixes

* modal/menu theming and menu positioning ([b28e075](https://github.com/pis2co/dasar-ui/commit/b28e0751fa4d7f8556612a255d96376c2d2aa493))
* raise overlay z-index defaults, drawer example, alert icon alignment ([5938a1a](https://github.com/pis2co/dasar-ui/commit/5938a1aff6cdb5a6a30bc46de94bf8ebcd30781a))

### [3.0.1](https://github.com/pis2co/dasar-ui/compare/v3.0.0...v3.0.1) (2026-11-09)


### Features

* add changelog and more about new version ([af42b59](https://github.com/pis2co/dasar-ui/commit/af42b59ec41fd550f1b648351a8a45b288806ea8))

## [3.0.0](https://github.com/pis2co/dasar-ui/compare/v2.6.5...v3.0.0) (2026-11-09)

### ⚠ BREAKING CHANGES

- **modal:** replaces the declarative `[open]`/`(onClose)` API with a
  `dasarModalTrigger` + `<ng-template let-close="close">` pattern. Focus-trap,
  scroll-lock, escape and outside-click handling now come from ng-primitives'
  `NgpDialog`/`NgpDialogOverlay`/`NgpDialogTrigger` instead of hand-rolled logic.
  See the modal docs for the updated usage.

- **primitives:** Button, Checkbox, Switch, Radio/RadioGroup, Calendar (and the
  Datepicker built on it), Pin, Slider, Toggle, Tooltip and Textarea now delegate
  their interaction behavior (focus, keyboard nav, press/active state, DI wiring)
  to the corresponding [ng-primitives](https://ng-primitives.dev) directive
  (`NgpButton`, `NgpCheckbox`, `NgpSwitch`, `NgpRadioItem`/`NgpRadioGroup`,
  `NgpDatePicker`/`NgpDateRangePicker`, `NgpInputOtp`, `NgpSlider`, `NgpToggle`,
  `NgpTooltip`, `NgpTextarea`) instead of bespoke directives. Public `@Input`/`@Output`
  names and templates are unchanged for these components, but any code that reached
  into their internals (host classes, private directive instances, or relied on the
  old hand-rolled focus/keyboard handling) should be re-verified against the new
  primitive-backed implementation.

### Features

- add appearance to DasarCheckbox and DasarCheckboxGroup ([d3e65a9](https://github.com/pis2co/dasar-ui/commit/d3e65a98404c79e05c7e859f0c4563846278481b))
- add appearance to DasarRadio and DasarRadioGroup with docs examples ([91ed83d](https://github.com/pis2co/dasar-ui/commit/91ed83d618167c73b9948b27b7545770c2bdbee8))
- add appearance to DasarSwitch ([508cfbb](https://github.com/pis2co/dasar-ui/commit/508cfbbce8b3cff6cc5f115d2cc0844adedb9305))
- add built-on-primitive badge to docs layout ([fee8f15](https://github.com/pis2co/dasar-ui/commit/fee8f15b59c6c2f9aa25ca8fae1615235fc3de52))
- add dasarRipple directive with hover and ripple animation ([d97ded5](https://github.com/pis2co/dasar-ui/commit/d97ded563dececc50678e8704e970361dce49be3))
- add decade-paginated month/year selector to DasarCalendar ([3dc9bd6](https://github.com/pis2co/dasar-ui/commit/3dc9bd6e3335a2542fe8e5dfc5997965d4fc9ca2))
- add elevated appearance to DasarButton ([a0367fd](https://github.com/pis2co/dasar-ui/commit/a0367fda6cddac12f94c69703b2e05c8a1e1b9e5))
- add elevated appearance to DasarDatepicker ([433fd15](https://github.com/pis2co/dasar-ui/commit/433fd15bf7abde0435d6b5f203b93efe74df97d3))
- add elevated appearance to DasarDrawer ([6d51fb7](https://github.com/pis2co/dasar-ui/commit/6d51fb76c3d5bd8bd9db6514c6d5c7468dddd389))
- add elevated appearance to DasarInput ([cb1e12c](https://github.com/pis2co/dasar-ui/commit/cb1e12ccc28dd6a807717e0552bd775b15617a0f))
- add elevated appearance to DasarMenu ([40f7e14](https://github.com/pis2co/dasar-ui/commit/40f7e14cede53947b94faf930fafac5cfbcb7b05))
- add elevated appearance to DasarNumberInput ([63b1d1d](https://github.com/pis2co/dasar-ui/commit/63b1d1dd14bd9e2d6c4580a762cec7982c1057e6))
- add elevated appearance to DasarPagination ([bc6e026](https://github.com/pis2co/dasar-ui/commit/bc6e02625790231028dea2fd2c31c9d814f2b1df))
- add elevated appearance to DasarToast ([877a440](https://github.com/pis2co/dasar-ui/commit/877a440f834aa8036be99991f4c17a31df446cfd))
- add mobile dashboard layout and fix dropdown nav icon styling ([ae64ab3](https://github.com/pis2co/dasar-ui/commit/ae64ab3455a7a42a89dd710a9aa16786100ff0d5))
- add pressed appearance matching Pencil design ([ca27653](https://github.com/pis2co/dasar-ui/commit/ca27653b107c1f88383ef1e1397a0902bafa01e9))
- add time-of-day picker section alongside the calendar ([a266fd6](https://github.com/pis2co/dasar-ui/commit/a266fd6add9bbc1a6dafd85e9481d5f237becddb))
- **alert:** add appearance input (outline/borderless/elevated) ([35de0c6](https://github.com/pis2co/dasar-ui/commit/35de0c636e3aa48dfec8d19c92f8e19bf57e4060))
- animate pressed appearance on press-down ([b1effc2](https://github.com/pis2co/dasar-ui/commit/b1effc23ac2f7b383406a83340d8ffd602dcf2de))
- **button:** adopt NgpButton primitive from ng-primitives ([7c5e162](https://github.com/pis2co/dasar-ui/commit/7c5e1629bda4e293c88fe9b6c1f3de56c65d80dc))
- **calendar:** adopt NgpDatePicker/NgpDateRangePicker primitives with date-fns adapter ([e864675](https://github.com/pis2co/dasar-ui/commit/e86467539fc7c34133a65f7887bee1d2918b3f35))
- **checkbox:** adopt NgpCheckbox primitive from ng-primitives ([9181846](https://github.com/pis2co/dasar-ui/commit/91818468129f248061dbba41c62754aa829f9167))
- implement DasarPin using NgpInputOtp primitive ([1852574](https://github.com/pis2co/dasar-ui/commit/18525748e9ae8a62868d412ac5c1eb7ef780347f))
- implement DasarSlider using NgpSlider primitive ([d489ada](https://github.com/pis2co/dasar-ui/commit/d489ada8964b6dd786b7b30b54df3be5c0b3d640))
- implement DasarToggle using NgpToggle primitive ([4b1dd1c](https://github.com/pis2co/dasar-ui/commit/4b1dd1cb61febfec596510c670a7636459313964))
- implement DasarTooltip directive using NgpTooltip primitive ([5d6a3ac](https://github.com/pis2co/dasar-ui/commit/5d6a3acc777dac6db6a2683b022c2aefcfe908ad))
- **radio-group:** wire NgpRadioGroup for grouped radio item DI ([fd752c2](https://github.com/pis2co/dasar-ui/commit/fd752c2c081cce9469cff6dd1766905984161a91))
- **radio:** adopt NgpRadioItem primitive for grouped usage, preserve standalone path ([976cded](https://github.com/pis2co/dasar-ui/commit/976cded3743b90f10098fc6e9fd6320773dfd275))
- revamp dashboard mobile view and consolidate radius/border ownership ([1d82492](https://github.com/pis2co/dasar-ui/commit/1d82492794e5d6568e3f921c3b1ede21a7f2cf40))
- revamp panel to match Pencil design, add time-only type ([d036089](https://github.com/pis2co/dasar-ui/commit/d036089a703abab3121bf2cc2b32e21272722af4))
- **switch:** adopt NgpSwitch primitive from ng-primitives ([20b403b](https://github.com/pis2co/dasar-ui/commit/20b403bc5c74251118adfb2d60eaf4828bdac4e7))
- **tabs:** add elevated appearance to DasarTabs ([8e877e8](https://github.com/pis2co/dasar-ui/commit/8e877e8217a29975830c368f1f1ab87769d5a757))
- wire theme config, NgpTextarea primitive, and token support ([14d5725](https://github.com/pis2co/dasar-ui/commit/14d572503810d000fedcc315e2619f3eae47d5f5))

### Bug Fixes

- add aria-label to prevent verbose date-button accessible name ([d2931af](https://github.com/pis2co/dasar-ui/commit/d2931aff469dcfe4f26f629dbe9cf123c26b4bb9))
- **build:** allow ng-primitives as a non-peer dependency for ng-packagr ([0d18e7e](https://github.com/pis2co/dasar-ui/commit/0d18e7e7b76e1bea8231071eb90160f16ded49ca))
- calendar cell and style ([14287dd](https://github.com/pis2co/dasar-ui/commit/14287ddc9fe41a1856d172de2dddf6fd666fff97))
- calendar variant and styles ([848d3e7](https://github.com/pis2co/dasar-ui/commit/848d3e7a4d4ba9939f3820b00ecf1b7459e3a459))
- **checkbox:** restore native disabled attribute and fix indeterminate desync with NgpCheckbox ([63c9b38](https://github.com/pis2co/dasar-ui/commit/63c9b3819b49d3429e1836450bc2c55701f62d33))
- correct numberAttribute transform, example attribute casing, and token variable ([09559b9](https://github.com/pis2co/dasar-ui/commit/09559b9e18c3e3ef1990d7ed4555a87ee6b52594))
- correct subtle appearance background and hover tones ([4e9357b](https://github.com/pis2co/dasar-ui/commit/4e9357bb66203407c28a551289b3c23a86f76723))
- **dasar-calendar:** resolve dashboard variant colors through theme tokens ([3f273fc](https://github.com/pis2co/dasar-ui/commit/3f273fc8af4cfb52975cb154998a02ca030dfa9a))
- datepicker time meridiem and more ([4c3e54a](https://github.com/pis2co/dasar-ui/commit/4c3e54a8a42028f3b6f31991182edf62eecfd7a0))
- default font-family to system-ui stack and make customize-modal reset apply immediately ([91d6b1e](https://github.com/pis2co/dasar-ui/commit/91d6b1e5ba286d67053b78aa7afe49f6470c1a23))
- gate DasarDrawer's box-shadow behind the elevated appearance ([588a970](https://github.com/pis2co/dasar-ui/commit/588a970ca16b4a821b26cd814fa81d59503e7cc7))
- match dropdown day-view header to Pencil nav row ([af154fb](https://github.com/pis2co/dasar-ui/commit/af154fb71599f48fdf76a8b68d00a9b13ca611e7))
- match dropdown month/year grid headers to Pencil ([3553b6b](https://github.com/pis2co/dasar-ui/commit/3553b6b36b8aea53189e19f218956ffba377b8f8))
- preserve customized font-family through dropdown portal ([1fa14e6](https://github.com/pis2co/dasar-ui/commit/1fa14e6914903415ff63cdd36d329ce37e787122))
- **radio-group:** stop double-emitting valueChange and fix compareWith/disabled sync with NgpRadioGroup ([42e1c87](https://github.com/pis2co/dasar-ui/commit/42e1c87643a5544e753817dc497084807f9b1974))
- **radio:** resolve NgpRadioGroup DI resolution and sync focus/click selection ([54749df](https://github.com/pis2co/dasar-ui/commit/54749dfdacf51d0179292158e82ba681f7148db9))
- regenerate grid when navigating months ([b8fca3e](https://github.com/pis2co/dasar-ui/commit/b8fca3e7b9345bad8491477a5b59eb1b2f3e79db))
- **tabs:** remove transform from tab fade-in animation ([ce674c4](https://github.com/pis2co/dasar-ui/commit/ce674c45b07d1d35d59884dae6127810ca51a55e))
- update DasarPagination ellipsis dropdown for NgpMenu trigger API ([4983b8d](https://github.com/pis2co/dasar-ui/commit/4983b8ddea6a2bbe174824d25eb85994bcd80623))
- wire remaining radius tokens and set default radius ([f3487f3](https://github.com/pis2co/dasar-ui/commit/f3487f327eb15ffc5e400161d3fafa931ab0aadf))

### Code Refactoring

- **modal:** migrate DasarModal to NgpDialog/NgpDialogTrigger primitives ([77f1242](https://github.com/pis2co/dasar-ui/commit/77f1242678b3083933f3edd5d63e3df327bc020e))

### [2.6.5](https://github.com/pis2co/dasar-ui/compare/v2.6.4...v2.6.5) (2026-10-26)

### Bug Fixes

- **style:** default input container color ([da3c021](https://github.com/pis2co/dasar-ui/commit/da3c021a890f7c3b335e94356157a3e6b9b4d742))

### [2.6.4](https://github.com/pis2co/dasar-ui/compare/v2.6.3...v2.6.4) (2026-10-26)

### Features

- **component:** adjusting input styling ([7fe203e](https://github.com/pis2co/dasar-ui/commit/7fe203e9562a0052c44a9fc783e59c7a38987516))

### [2.6.3](https://github.com/pis2co/dasar-ui/compare/v2.6.2...v2.6.3) (2026-10-23)

### [2.6.2](https://github.com/pis2co/dasar-ui/compare/v2.6.1...v2.6.2) (2026-10-23)

### Bug Fixes

- slot styling and more ([d04b9ca](https://github.com/pis2co/dasar-ui/commit/d04b9ca5337ea9a3a9c1f3ea6bc2188d09f19003))

### [2.6.1](https://github.com/pis2co/dasar-ui/compare/v2.6.0...v2.6.1) (2026-10-22)

### Features

- add compact spacing to tree ([3750a18](https://github.com/pis2co/dasar-ui/commit/3750a1878d317afbc21db61e137a36dd658cb8f0))

### Bug Fixes

- slot padding and more ([91b0bd4](https://github.com/pis2co/dasar-ui/commit/91b0bd4752e205d91ce7b79cc61bfed2ae39cbf7))

## [2.6.0](https://github.com/pis2co/dasar-ui/compare/v2.5.1...v2.6.0) (2026-10-22)

### Features

- add dasar-toast service and provider ([f91405a](https://github.com/pis2co/dasar-ui/commit/f91405a6302a3bbfca720ea7fc395be03ca50a34))
- ghost close button and closeable-slot for alert ([8fd45f4](https://github.com/pis2co/dasar-ui/commit/8fd45f455ea61b77c6db87937f0bef343690131a))

### Bug Fixes

- align toast icon, label and close button, and make the scroll container full height ([9b5b004](https://github.com/pis2co/dasar-ui/commit/9b5b0045acbfea7dfca8928da3e31092f5cd6ae2))
- keep toast width on hover and stop clipping the scroll container ([134324f](https://github.com/pis2co/dasar-ui/commit/134324fa4b7dfd710fcb950470963ad279cfb8ea))

### [2.5.1](https://github.com/pis2co/dasar-ui/compare/v2.5.0...v2.5.1) (2026-10-22)

### Bug Fixes

- unmatched height ([b9a872b](https://github.com/pis2co/dasar-ui/commit/b9a872b41a7e2009c2e177d8c343d81560c4c566))

## [2.5.0](https://github.com/pis2co/dasar-ui/compare/v2.4.2...v2.5.0) (2026-10-21)

### Features

- add dasar-split component ([341acfc](https://github.com/pis2co/dasar-ui/commit/341acfcb3f05d6fdac8216ee1664bab0bb71e5bd))

### [2.4.2](https://github.com/pis2co/dasar-ui/compare/v2.4.1...v2.4.2) (2026-10-21)

### Bug Fixes

- adjust script ([ac2be88](https://github.com/pis2co/dasar-ui/commit/ac2be8839b842d0beab4e767a13a09a78dd41d53))
- let a nested dasar-theme-provider use its own light or dark mode ([696aec9](https://github.com/pis2co/dasar-ui/commit/696aec94b74911650164d085fde65f47120acf12))

### [2.4.1](https://github.com/pis2co/dasar-ui/compare/v2.4.0...v2.4.1) (2026-10-21)

### Features

- add a mobile menu to the docs header and make it follow the customized theme ([cc65b48](https://github.com/pis2co/dasar-ui/commit/cc65b487c137723270d7c8661b2520bedc0d6af5))
- add the dasar ui logo and favicon to the docs header ([fc269cd](https://github.com/pis2co/dasar-ui/commit/fc269cd17407833cca952b10dc6a9133d9e3c933))

### Bug Fixes

- align dasar-checkbox and dasar-radio label sizes with the other components ([b6d1189](https://github.com/pis2co/dasar-ui/commit/b6d1189b73e51e862fed95795f3bbf2fe7930818))
- header navigation and more ([9831dc4](https://github.com/pis2co/dasar-ui/commit/9831dc4281baf5da50cf057a606a51658332dd2f))
- position dasar-select, menu and datepicker panels correctly on first open ([fb65736](https://github.com/pis2co/dasar-ui/commit/fb657369cfad850c12ffba0590a9ee34b34c6a94))

## [2.4.0](https://github.com/pis2co/dasar-ui/compare/v2.3.1...v2.4.0) (2026-10-21)

### ⚠ BREAKING CHANGES

- rename any CSS variable overrides in your own styles by inserting dasar- after the leading dashes. Tokens set through setGlobalTheme or [tokenConfig] need no change.

### Features

- add dasar-drawer component ([8d8cb38](https://github.com/pis2co/dasar-ui/commit/8d8cb38e8ca733ef1287505202212e1c0ac859c9))
- add dasar-tree component ([305ad56](https://github.com/pis2co/dasar-ui/commit/305ad56c786e194aa8cead3f0d074021bcd7e47d))
- add indeterminate state to dasar-checkbox ([f6bc573](https://github.com/pis2co/dasar-ui/commit/f6bc57303928f8ab820658c45a73f33ef44b409e))
- prefix all css variables with dasar ([f1b5364](https://github.com/pis2co/dasar-ui/commit/f1b53642a1a94002d01027dcb4580611dfffbd1f))
- use dasar-list for the docs sidebar and reset scroll on navigation ([c83f0a6](https://github.com/pis2co/dasar-ui/commit/c83f0a6a8e005b0e81d7afda822a0852cb079bb1))

### Bug Fixes

- only scroll inside dasar-list when a max height is set ([622345e](https://github.com/pis2co/dasar-ui/commit/622345e6649a5b8e94b74b5b84814df6272b4498))
- treat numeric string sizes as px in dasar-skeleton ([c5e09ea](https://github.com/pis2co/dasar-ui/commit/c5e09ea7655b07607f8aaa735b87d6c8b3d0e4c1))

### [2.3.1](https://github.com/pis2co/dasar-ui/compare/v2.3.0...v2.3.1) (2026-10-21)

### Features

- update list theming variable ([10ff366](https://github.com/pis2co/dasar-ui/commit/10ff36694609265bfe47eb1f23066e90a3e3805f))

## [2.3.0](https://github.com/pis2co/dasar-ui/compare/v2.2.2...v2.3.0) (2026-10-21)

### Features

- add component dasar-datepicker ([b137c9b](https://github.com/pis2co/dasar-ui/commit/b137c9b8f4900f957a66e614dfbfa380d874d79b))

### [2.2.2](https://github.com/pis2co/dasar-ui/compare/v2.2.1...v2.2.2) (2026-10-19)

### Bug Fixes

- alert colors and more ([6d4ddf1](https://github.com/pis2co/dasar-ui/commit/6d4ddf1f11f9582e2a309d34c6d84b947b0d03fa))

### [2.2.1](https://github.com/pis2co/dasar-ui/compare/v2.1.0...v2.2.1) (2026-10-16)

### Features

- add dasar-switch component ([bff0b49](https://github.com/pis2co/dasar-ui/commit/bff0b4907ee9073370088d311ca7948b06f86c98))
- add radius config and more ([6b54f92](https://github.com/pis2co/dasar-ui/commit/6b54f92dc8f26e927f0494c83327b016f281b63b))
- add skeleton and adjust input components ([d701362](https://github.com/pis2co/dasar-ui/commit/d701362b5df4a870bc37b5e8552a98659d77d9f9))

### Bug Fixes

- adjust margin ([128849e](https://github.com/pis2co/dasar-ui/commit/128849e16631c366d44615505da1d5e9bdbf55a6))
- adjust pagination component ([bf638fe](https://github.com/pis2co/dasar-ui/commit/bf638feea5451ca08b4491f31bfd38b06a0a59c8))
- dasar list focus state ([7c81493](https://github.com/pis2co/dasar-ui/commit/7c81493926599f9a68b228bbc2dd3423f235a057))
- routes order adjustment ([e319543](https://github.com/pis2co/dasar-ui/commit/e3195437daf8475b39b3522edb882838d6e8866e))

## [2.2.0](https://github.com/pis2co/dasar-ui/compare/v2.1.0...v2.2.0) (2026-10-15)

### Features

- add dasar-switch component ([9922207](https://github.com/pis2co/dasar-ui/commit/992220768cb5e725b238c2b58767dcefa7300fd6))
- add radius config and more ([2a258f5](https://github.com/pis2co/dasar-ui/commit/2a258f587d0a2e436db120a1313b58613977cbe7))
- add skeleton and adjust input components ([69be24b](https://github.com/pis2co/dasar-ui/commit/69be24beded83edfddb59750b068369aa252bf1d))

### Bug Fixes

- adjust margin ([e6e466e](https://github.com/pis2co/dasar-ui/commit/e6e466ef60c9254d3aef13edb7a87d73db9665d0))
- adjust pagination component ([f68e6ee](https://github.com/pis2co/dasar-ui/commit/f68e6ee45790b3bb90453b5335e0ce672c97df89))
- dasar list focus state ([4754d5a](https://github.com/pis2co/dasar-ui/commit/4754d5ac67ca8066d3b8ebcc67c5f71c7cb61658))

## [2.1.0](https://github.com/pis2co/dasar-ui/compare/v2.0.3...v2.1.0) (2026-10-15)

### Features

- add alert and checkbox component ([a8bc858](https://github.com/pis2co/dasar-ui/commit/a8bc8586db1a110b14eaaebffa88b388baf3f878))
- add breakpoint, radio and more ([24c6e54](https://github.com/pis2co/dasar-ui/commit/24c6e54eae82c71ca37d1e323abd94bfffef1900))

### Bug Fixes

- container issue on radio and checkbox component ([81d27a0](https://github.com/pis2co/dasar-ui/commit/81d27a0d4f6ff6d2073f604fcafe6ff6482a039e))

### [2.0.3](https://github.com/pis2co/dasar-ui/compare/v2.0.2...v2.0.3) (2026-10-15)

### Bug Fixes

- update readme ([23e18f6](https://github.com/pis2co/dasar-ui/commit/23e18f62e4afebc966bd14023d0cb47a42573565))

### [2.0.1](https://github.com/pis2co/dasar-ui/compare/v2.0.0...v2.0.1) (2026-10-15)

### Bug Fixes

- doc layout component ([59b4b9c](https://github.com/pis2co/dasar-ui/commit/59b4b9c5d664eb1b8eaba10eda2b27a783ebdf67))
- update readme ([9d76faa](https://github.com/pis2co/dasar-ui/commit/9d76faa0064b4179e9552954d0c22d98d319d3fc))
- vertical example button group ([4ee7bd8](https://github.com/pis2co/dasar-ui/commit/4ee7bd865d0e046248e038c263c8e4e6866ecc2a))

## [2.0.0](https://github.com/pis2co/dasar-ui/compare/v1.10.1...v2.0.0) (2026-10-15)

### [1.10.1](https://github.com/pis2co/dasar-ui/compare/v1.10.0...v1.10.1) (2026-10-15)

## [1.10.0](https://github.com/pis2co/dasar-ui/compare/v1.9.3...v1.10.0) (2026-10-15)

### Features

- add button group and divider ([4c53652](https://github.com/pis2co/dasar-ui/commit/4c53652ae72d562186d9a19db9d3db964b8d95cc))

### [1.9.3](https://github.com/pis2co/dasar-ui/compare/v1.9.2...v1.9.3) (2026-10-15)

### [1.9.2](https://github.com/pis2co/dasar-ui/compare/v1.9.1...v1.9.2) (2026-10-15)

### [1.9.1](https://github.com/pis2co/dasar-ui/compare/v1.9.0...v1.9.1) (2026-10-15)

### Bug Fixes

- docs and script publish ([1012339](https://github.com/pis2co/dasar-ui/commit/10123392d668821b282ca96d274cc5d68f799049))

## [1.9.0](https://github.com/pis2co/dasar-ui/compare/v1.7.1...v1.9.0) (2026-10-15)

### Bug Fixes

- adjust docs ([e40bfef](https://github.com/pis2co/dasar-ui/commit/e40bfef5251752f24716b96c5081a8831a0991ed))

## [1.8.0](https://github.com/pis2co/dasar-ui/compare/v1.7.1...v1.8.0) (2026-10-15)

### Bug Fixes

- adjust docs ([4b59465](https://github.com/pis2co/dasar-ui/commit/4b5946546fbbbb5de97ddc1d66687593dd289266))

### [1.7.1](https://github.com/pis2co/dasar-ui/compare/v1.7.0...v1.7.1) (2026-10-15)

### Bug Fixes

- navbar styling ([05045d7](https://github.com/pis2co/dasar-ui/commit/05045d7e3c93f3a1f5bd1c68705be5937e0550ea))

## [1.7.0](https://github.com/pis2co/dasar-ui/compare/v1.6.0...v1.7.0) (2026-10-15)

## [1.6.0](https://github.com/pis2co/dasar-ui/compare/v1.5.2...v1.6.0) (2026-10-15)

### Features

- add more documentation page for basic and theme ([7671853](https://github.com/pis2co/dasar-ui/commit/7671853fb07d291a897bdd995f89daac893ac354))

### [1.5.2](https://github.com/pis2co/dasar-ui/compare/v1.5.1...v1.5.2) (2026-10-15)

### Features

- add documentation for dasar-list ([dab366a](https://github.com/pis2co/dasar-ui/commit/dab366adee2661891c601e3bd8eed6e65fb236f6))

### [1.5.1](https://github.com/pis2co/dasar-ui/compare/v1.5.0...v1.5.1) (2026-10-15)

### Bug Fixes

- theme and tokens configuration ([2af6c69](https://github.com/pis2co/dasar-ui/commit/2af6c69ec4bb54be02b12e199e8ad4caf64b62f6))

## [1.5.0](https://github.com/pis2co/dasar-ui/compare/v1.4.0...v1.5.0) (2026-10-15)

### Features

- adjust dasar-tabs functionality and more ([998739a](https://github.com/pis2co/dasar-ui/commit/998739afce63b1ce1beec5b65126c1ee2aa7e7e5))
- adjust tabs component and more ([208f9aa](https://github.com/pis2co/dasar-ui/commit/208f9aa6706aacb766f592ddebcdd8480d06f945))
- create dasar-list component ([94efa8c](https://github.com/pis2co/dasar-ui/commit/94efa8c92a03b9e92609b187c16f691e68d2cef6))

## [1.4.0](https://github.com/pis2co/dasar-ui/compare/v1.3.0...v1.4.0) (2026-10-15)

### Features

- config, custom modal and more ([0972e21](https://github.com/pis2co/dasar-ui/commit/0972e21ae8070c63ff11705d8ba107a1a7cf948b))

### Bug Fixes

- placement and more ([b2174e8](https://github.com/pis2co/dasar-ui/commit/b2174e8130e63214890ee1a80d3dc2e912d315ef))

## [1.3.0](https://github.com/pis2co/dasar-ui/compare/v1.2.0...v1.3.0) (2026-10-09)

## [1.2.0](https://github.com/pis2co/dasar-ui/compare/v1.1.0...v1.2.0) (2026-10-09)

### Features

- add library package json as bump files ([7d5b56b](https://github.com/pis2co/dasar-ui/commit/7d5b56b04423eb05bcb262100703e91c444d56fb))

## [1.1.0](https://github.com/pis2co/dasar-ui/compare/v1.0.0...v1.1.0) (2026-10-09)

### Bug Fixes

- set repo to public ([a47b464](https://github.com/pis2co/dasar-ui/commit/a47b4642184ebb7fd85728947c4e8222963cb185))

## 1.0.0 (2026-10-09)

### Features

- initial commit for dasar-ui library ([972f154](https://github.com/pis2co/dasar-ui/commit/972f154d0b0b763485806eded49088d551d80288))
- resolve npm script and code cleanup ([798e4b8](https://github.com/pis2co/dasar-ui/commit/798e4b83a621409ae363ba5be714d6f077a694ce))
