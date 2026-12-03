import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DasarInputComponent, DasarTableComponent, DasarTableColumn } from 'dasar-ui';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { TOKEN_GROUPS } from './theming.data';
import { colorOf, partsOf, valueOfVariable } from './theming-values';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    DocsLayoutComponent,
    DasarTableComponent,
    DasarInputComponent,
  ],
  template: `<docs-layout
    title="Theme Tokens"
    description="Every token key, the CSS variable it writes, and the config path that sets it. Use tokens.light.<component> or tokens.dark.<component> in setGlobalTheme or [tokenConfig]."
  >
    <dasar-input
      label="Search tokens"
      placeholder="For example primary, button or --dasar-theme-"
      full-width
      clearable
      [(ngModel)]="query"
      hint="{{ count() }} tokens"
    />
    @if (count() === 0) {
      <p class="theming-empty">No token matches the search</p>
    }
    @for (group of groups(); track group.component) {
      <h2 class="theming-group-title">{{ group.component }}</h2>
      <p class="theming-group-path">{{ group.path }}</p>
      <dasar-table
        [columns]="columns"
        [hoverable]="true"
        [striped]="true"
        [data]="group.rows"
        appearance="outline"
        spacing="normal"
      >
        <ng-template cell-slot="value" let-value let-row="row">
          <span class="token-value">
            @if (row.color) {
              <span class="token-swatch" [style.background]="row.color" aria-hidden="true"></span>
            }
            <span>
              @for (part of parts(value); track $index) {
                @if (part.ref) {
                  <a
                    class="token-ref"
                    routerLink="/theming/css-variables"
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
    }
  </docs-layout>`,
  styles: [
    `
      .theming-group-title {
        text-transform: capitalize;
      }
      .theming-group-path {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .theming-empty {
        color: var(--dasar-theme-text-secondary-color);
      }
      dasar-input {
        display: block;
        margin-bottom: var(--dasar-space-4);
      }
      dasar-table {
        display: block;
        margin-bottom: var(--dasar-space-6);
      }
      dasar-table ::ng-deep table {
        table-layout: fixed;
      }
      .token-value {
        display: inline-flex;
        align-items: center;
        gap: var(--dasar-space-base);
        overflow-wrap: anywhere;
      }
      .token-swatch {
        flex: 0 0 auto;
        width: 1.25rem;
        height: 1.25rem;
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-sm);
      }
      .token-ref {
        color: var(--dasar-theme-primary-color);
        text-decoration: underline dotted;
        cursor: pointer;
      }
    `,
  ],
  selector: 'app-theming-tokens-page',
  standalone: true,
})
export class ThemingTokensDocPage implements OnDestroy {
  protected query = signal('');
  protected parts = partsOf;

  // The values are read from the page, so they follow light and dark mode and the design. This
  // counter makes the table read them again when one of those switches
  private tick = signal(0);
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
      });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  protected columns: DasarTableColumn[] = [
    { key: 'token', label: 'Token key', width: '28%' },
    { key: 'cssVar', label: 'CSS variable', width: '40%' },
    { key: 'value', label: 'Value', width: '32%' },
  ];

  private all = computed(() => {
    this.tick();
    return TOKEN_GROUPS.map((group) => ({
      component: group.component,
      path: group.path,
      rows: Object.entries(group.map).map(([token, cssVar]) => {
        const value = valueOfVariable(cssVar);
        return { token, cssVar, value, color: colorOf(cssVar, value) };
      }),
    }));
  });

  // A group stays whole when its name matches, otherwise only the rows that match stay
  protected groups = computed(() => {
    const q = this.query().trim().toLowerCase();
    const all = this.all();
    if (!q) return all;
    return all
      .map((group) => {
        if (group.component.toLowerCase().includes(q)) return group;
        const rows = group.rows.filter((row) =>
          [row.token, row.cssVar, row.value].some((text) => text.toLowerCase().includes(q)),
        );
        return { ...group, rows };
      })
      .filter((group) => group.rows.length > 0);
  });

  protected count = computed(() =>
    this.groups().reduce((total, group) => total + group.rows.length, 0),
  );
}
