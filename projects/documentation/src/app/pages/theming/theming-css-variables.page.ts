import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DasarButtonComponent,
  DasarIconComponent,
  DasarInputComponent,
  DasarTableComponent,
  DasarTableColumn,
} from 'dasar-ui';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { docsCssValues, docsDesignVariables } from '../../docs-css-values.generated';
import { TOKEN_ROWS } from './theming.data';
import { colorOf, partsOf, valueOfVariable } from './theming-values';

/** Rows for the variables the styles read or define that have no token key, such as the new design ones */
const KNOWN = new Set(TOKEN_ROWS.map((row) => row.cssVar));
const EXTRA_ROWS = [...new Set([...Object.keys(docsCssValues), ...docsDesignVariables])]
  .filter((name) => !KNOWN.has(name))
  .sort()
  .map((cssVar) => ({
    component: cssVar.startsWith('--dasar-ds-')
      ? 'design'
      : (cssVar.match(/^--dasar-([a-z0-9]+)/)?.[1] ?? 'other'),
    token: '–',
    cssVar,
    path: cssVar.startsWith('--dasar-ds-') ? 'theme.scss (new design)' : '–',
  }));
const ALL_ROWS = [...TOKEN_ROWS, ...EXTRA_ROWS];

@Component({
  imports: [
    CommonModule,
    FormsModule,
    DocsLayoutComponent,
    DasarTableComponent,
    DasarInputComponent,
    DasarButtonComponent,
    DasarIconComponent,
    RouterLink,
  ],
  template: `<docs-layout
    title="CSS Variables"
    description="Flat list of every CSS variable the library reads, with the component and token behind it. Override any of them in plain CSS. Foundation variables (spacing, radius, colors, palette) come from theme.scss and have no token key, so set them directly, for example :root { --dasar-space-base: 0.75em; }."
  >
    <dasar-input
      label="Search variables"
      placeholder="For example --dasar-btn- or --dasar-list-"
      full-width
      [ngModel]="query()"
      (ngModelChange)="edit($event)"
      hint="{{ rows().length }} variables"
    />
    <dasar-table
      [columns]="columns"
      [hoverable]="true"
      [striped]="true"
      [data]="rows()"
      appearance="outline"
      spacing="normal"
    >
      <ng-template cell-slot="cssVar" let-value>
        <span class="css-var-cell">
          <code>{{ value }}</code>
          <dasar-button
            variant="ghost"
            icon-only
            size="sm"
            [attr.aria-label]="'Copy ' + value"
            (click)="copy(value)"
          >
            <dasar-icon [name]="copied() === value ? 'check' : 'copy'" size="sm"></dasar-icon>
          </dasar-button>
        </span>
      </ng-template>
      <ng-template cell-slot="value" let-value let-row="row">
        <span class="css-var-value">
          @if (row.color) {
            <span class="css-var-swatch" [style.background]="row.color" aria-hidden="true"></span>
          }
          <span>
            @for (part of parts(value); track $index) {
              @if (part.ref) {
                <a
                  class="css-var-ref"
                  [routerLink]="[]"
                  [queryParams]="{ q: part.ref, exact: 1 }"
                  [attr.title]="'Show where ' + part.ref + ' is defined'"
                  >{{ part.text }}</a
                >
              } @else {
                {{ part.text }}
              }
            }
          </span>
        </span>
      </ng-template>
    </dasar-table>
  </docs-layout>`,
  styles: [
    `
      .theming-count {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .css-var-value {
        display: inline-flex;
        align-items: center;
        gap: var(--dasar-space-base);
        overflow-wrap: anywhere;
      }
      .css-var-swatch {
        flex: 0 0 auto;
        width: 1.25rem;
        height: 1.25rem;
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-sm);
      }
      .css-var-ref {
        color: var(--dasar-theme-primary-color);
        text-decoration: underline dotted;
        cursor: pointer;
      }
      .css-var-cell {
        display: inline-flex;
        align-items: center;
        gap: var(--dasar-space-base);
      }
      /* Fixed layout, so the column widths set in the columns are used */
      dasar-table ::ng-deep table {
        table-layout: fixed;
      }
      .css-var-cell code {
        overflow-wrap: anywhere;
      }
      dasar-table {
        display: block;
        margin-top: var(--dasar-space-4);
      }
    `,
  ],
  selector: 'app-theming-css-variables-page',
  standalone: true,
})
export class ThemingCssVariablesDocPage implements OnDestroy {
  protected query = signal('');
  protected copied = signal('');
  // A value link opens this table on one variable, so it matches that name exactly
  protected exact = signal(false);
  // Foundation variables are read from the page, so they follow light and dark mode and the
  // design. This counter makes the table read them again when one of those switches
  private tick = signal(0);
  private copiedTimer?: ReturnType<typeof setTimeout>;
  private observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.tick.update((n) => n + 1));

  constructor() {
    this.observer?.observe(document.documentElement, { attributes: true });
    // A search result opens this page with q=text, and the search box starts with that text
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const q = params.get('q');
        if (q !== null) this.query.set(q);
        this.exact.set(params.has('exact'));
      });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    clearTimeout(this.copiedTimer);
  }

  protected async copy(name: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(name);
    } catch {
      return;
    }
    this.copied.set(name);
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(''), 1200);
  }

  protected columns: DasarTableColumn[] = [
    { key: 'cssVar', label: 'CSS variable', width: '32%' },
    { key: 'value', label: 'Value', width: '20%' },
    { key: 'component', label: 'Component', width: '10%' },
    { key: 'token', label: 'Token key', width: '14%' },
    { key: 'path', label: 'Config path', width: '24%' },
  ];

  protected parts = partsOf;

  protected edit(value: string): void {
    this.query.set(value ?? '');
    this.exact.set(false);
  }

  private allRows = computed(() => {
    this.tick();
    return ALL_ROWS.map((row) => {
      const value = valueOfVariable(row.cssVar, row.path.startsWith('theme.scss'));
      return { ...row, value, color: colorOf(row.cssVar, value) };
    });
  });

  protected rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const all = this.allRows();
    if (!q) return all;
    if (this.exact()) return all.filter((row) => row.cssVar.toLowerCase() === q);
    return all.filter(
      (row) =>
        row.cssVar.toLowerCase().includes(q) ||
        row.token.toLowerCase().includes(q) ||
        row.component.toLowerCase().includes(q) ||
        row.value.toLowerCase().includes(q),
    );
  });
}
