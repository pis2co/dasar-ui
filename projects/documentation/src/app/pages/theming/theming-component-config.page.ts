import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DasarInputComponent, DasarTableComponent, DasarTableColumn } from 'dasar-ui';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { COMPONENT_CONFIG_DOCS } from './theming.data';

@Component({
  imports: [CommonModule, FormsModule, DocsLayoutComponent, DasarTableComponent, DasarInputComponent],
  template: `<docs-layout
    title="Component Config"
    description="Every components.* key of DasarComponentConfig. Set them in setGlobalTheme or [componentConfig] on dasar-theme-provider. Explicit inputs on a component always win over these defaults."
  >
    <dasar-input
      label="Search config"
      placeholder="For example button, radius or spacing"
      full-width
      clearable
      [(ngModel)]="query"
      hint="{{ count() }} properties"
    />
    @if (count() === 0) {
      <p class="theming-empty">No config matches the search</p>
    }
    @for (group of filtered(); track group.component) {
      <h2 class="theming-group-title">components.{{ group.component }}</h2>
      <dasar-table
        [columns]="columns"
        [hoverable]="true"
        [striped]="true"
        [data]="group.rows"
        appearance="outline"
        spacing="normal"
      />
    }
  </docs-layout>`,
  styles: [
    `
      .theming-group-title {
        font-size: var(--dasar-font-size-lg);
      }
      dasar-table {
        display: block;
        margin-bottom: var(--dasar-space-6);
      }
      dasar-input {
        display: block;
        margin-bottom: var(--dasar-space-4);
      }
      .theming-empty {
        color: var(--dasar-theme-text-secondary-color);
      }
    `,
  ],
  selector: 'app-theming-component-config-page',
  standalone: true,
})
export class ThemingComponentConfigDocPage {
  protected query = signal('');

  constructor() {
    // A search result opens this page with q=text, and the search box starts with that text
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const q = params.get('q');
        if (q !== null) this.query.set(q);
      });
  }

  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Property' },
    { key: 'type', label: 'Type' },
    { key: 'defaultValue', label: 'Default' },
    { key: 'description', label: 'Description' },
  ];

  protected groups = Object.entries(COMPONENT_CONFIG_DOCS).map(([component, rows]) => ({
    component,
    rows,
  }));

  // A group stays when its name matches, and then shows all its rows. Otherwise only the rows that
  // match in the property, type, default or description stay
  protected filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.groups;
    return this.groups
      .map((group) => {
        if (`components.${group.component}`.toLowerCase().includes(q)) return group;
        const rows = group.rows.filter((row) =>
          [row.name, row.type, row.defaultValue, row.description].some((text) =>
            String(text ?? '')
              .toLowerCase()
              .includes(q),
          ),
        );
        return { component: group.component, rows };
      })
      .filter((group) => group.rows.length > 0);
  });

  protected count = computed(() =>
    this.filtered().reduce((total, group) => total + group.rows.length, 0),
  );
}
