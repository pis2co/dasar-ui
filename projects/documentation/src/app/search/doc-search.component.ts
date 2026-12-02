import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { DasarIconComponent, DasarModalComponent } from 'dasar-ui';
import type { DocsSearchEntry } from '../docs-search.generated';
import { DocSearchService } from './doc-search.service';
import type { SearchGroup } from './docs-search-index';

const GROUP_SIZE = 6;

type Index = typeof import('./docs-search-index');

interface Row {
  entry: DocsSearchEntry;
  icon: string;
  kindLabel: string;
}

@Component({
  selector: 'doc-search',
  standalone: true,
  imports: [DasarModalComponent, DasarIconComponent],
  template: `
    <span
      #triggerBtn
      style="display: none"
      [dasarModalTrigger]="searchTpl"
      (dasarModalTriggerClosed)="closed.emit()"
    ></span>

    <ng-template #searchTpl let-close="close">
      <dasar-modal label="Search docs" size="md">
        <div class="ds-box" (keydown)="onKey($event, close)">
          <label class="ds-field">
            <dasar-icon name="search" />
            <input
              #field
              class="ds-input"
              type="text"
              autocomplete="off"
              spellcheck="false"
              placeholder="Search pages, examples, API, icons, CSS variables"
              aria-label="Search docs"
              role="combobox"
              aria-expanded="true"
              aria-controls="doc-search-list"
              [attr.aria-activedescendant]="rows().length ? 'doc-search-option-' + active() : null"
              [value]="query()"
              (input)="onInput($any($event.target).value)"
            />
          </label>
          <p class="ds-count" aria-live="polite">{{ status() }}</p>
          <div class="ds-results" id="doc-search-list" role="listbox" aria-label="Results">
            @for (group of view(); track group.key) {
              <div class="ds-group" role="presentation">
                <div class="ds-group-title">
                  <dasar-icon [name]="group.icon" size="sm" />
                  <span>{{ group.label }}</span>
                  <span class="ds-group-count">{{ group.total }}</span>
                </div>
                @for (row of group.rows; track row.entry.k + row.entry.l + row.entry.r) {
                  <div
                    class="ds-row"
                    role="option"
                    [id]="'doc-search-option-' + row.index"
                    [class.active]="row.index === active()"
                    [attr.aria-selected]="row.index === active()"
                    (mousemove)="active.set(row.index)"
                    (click)="choose(row.entry, close)"
                  >
                    <dasar-icon class="ds-row-icon" [name]="row.icon" />
                    <span class="ds-row-text">
                      <span class="ds-row-label">
                        @for (part of row.parts; track $index) {
                          @if (part.m) {
                            <mark>{{ part.t }}</mark>
                          } @else {
                            {{ part.t }}
                          }
                        }
                      </span>
                      <span class="ds-row-context">{{ row.entry.c }}</span>
                    </span>
                    <span class="ds-row-kind">{{ row.kindLabel }}</span>
                  </div>
                }
                @if (group.hidden > 0) {
                  <button type="button" class="ds-more" (click)="expand(group.key)">
                    Show all {{ group.total }} in {{ group.label }}
                  </button>
                }
              </div>
            }
            @if (!view().length && ready()) {
              <div class="ds-empty">
                <p class="ds-empty-title">No results for “{{ query() }}”</p>
                <p>Try a component name, such as button or modal.</p>
              </div>
            }
          </div>
          <p class="ds-keys">
            <kbd>↑</kbd><kbd>↓</kbd> to move, <kbd>Enter</kbd> to open, <kbd>Esc</kbd> to close
          </p>
        </div>
      </dasar-modal>
    </ng-template>
  `,
  styles: [
    `
      .ds-box {
        display: flex;
        flex-direction: column;
        gap: var(--dasar-space-base);
        width: 100%;
        min-width: 0;
      }
      .ds-field {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-base);
        padding: 0 var(--dasar-space-3);
        min-height: 3rem;
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-md);
        color: var(--dasar-theme-text-secondary-color);
        background: var(--dasar-theme-bg-surface-color);
      }
      .ds-field:focus-within {
        border-color: var(--dasar-theme-primary-color);
        box-shadow: 0 0 0 3px var(--dasar-theme-primary-surface-color);
      }
      .ds-input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--dasar-theme-text-primary-color);
        font: inherit;
      }
      .ds-count {
        margin: 0;
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-text-secondary-color);
      }
      .ds-results {
        max-height: min(26rem, 55vh);
        overflow-y: auto;
        margin: 0 calc(var(--dasar-space-base) * -1);
        padding: 0 var(--dasar-space-base);
      }
      .ds-group + .ds-group {
        margin-top: var(--dasar-space-3);
      }
      .ds-group-title {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-base);
        padding: var(--dasar-space-base) var(--dasar-space-base) var(--dasar-space-1);
        font-size: var(--dasar-font-size-xs);
        font-weight: var(--dasar-font-weight-semibold);
        text-transform: uppercase;
        color: var(--dasar-theme-text-secondary-color);
      }
      .ds-group-count {
        padding: 0 var(--dasar-space-base);
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-bg-hover-color);
        font-weight: var(--dasar-font-weight-medium);
      }
      .ds-row {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-3);
        min-height: 2.75rem;
        padding: var(--dasar-space-1) var(--dasar-space-3);
        border-radius: var(--dasar-radius-md);
        cursor: pointer;
      }
      .ds-row.active {
        background: var(--dasar-theme-primary-surface-color);
        outline: 1px solid var(--dasar-theme-primary-color);
        outline-offset: -1px;
      }
      .ds-row-icon {
        flex: 0 0 auto;
        color: var(--dasar-theme-text-secondary-color);
      }
      .ds-row.active .ds-row-icon {
        color: var(--dasar-theme-primary-color);
      }
      .ds-row-text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
      }
      .ds-row-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: var(--dasar-font-weight-medium);
        color: var(--dasar-theme-text-primary-color);
      }
      .ds-row-label mark {
        background: transparent;
        color: var(--dasar-theme-primary-color);
        font-weight: var(--dasar-font-weight-bold);
      }
      .ds-row-context {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-text-secondary-color);
      }
      .ds-row-kind {
        flex: 0 0 auto;
        padding: 0 var(--dasar-space-base);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-full);
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-text-secondary-color);
      }
      .ds-more {
        width: 100%;
        min-height: 2.75rem;
        border: 0;
        background: transparent;
        color: var(--dasar-theme-primary-color);
        font: inherit;
        text-align: start;
        padding: 0 var(--dasar-space-3);
        cursor: pointer;
        border-radius: var(--dasar-radius-md);
      }
      .ds-more:hover,
      .ds-more:focus-visible {
        background: var(--dasar-theme-bg-hover-color);
      }
      .ds-empty {
        padding: var(--dasar-space-6) var(--dasar-space-3);
        text-align: center;
        color: var(--dasar-theme-text-secondary-color);
      }
      .ds-empty-title {
        margin: 0 0 var(--dasar-space-base);
        font-weight: var(--dasar-font-weight-semibold);
        color: var(--dasar-theme-text-primary-color);
      }
      .ds-keys {
        margin: 0;
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-text-secondary-color);
      }
      kbd {
        margin-inline: 2px;
        padding: 0 var(--dasar-space-base);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-sm);
        font: inherit;
      }
    `,
  ],
})
export class DocSearchComponent implements OnChanges {
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();
  @ViewChild('triggerBtn') triggerBtn?: ElementRef<HTMLElement>;

  private readonly router = inject(Router);
  private readonly service = inject(DocSearchService);
  private index: Index | null = null;

  protected readonly query = signal('');
  protected readonly active = signal(0);
  protected readonly ready = signal(false);
  private readonly expanded = signal<Set<string>>(new Set());
  private readonly groups = signal<SearchGroup[]>([]);

  /** The groups as drawn: the first few rows of each, or all of them once it is expanded */
  protected readonly view = computed(() => {
    const index = this.index;
    const recent = this.query().trim() ? [] : this.service.recent();
    const sources: { key: string; label: string; icon: string; entries: DocsSearchEntry[] }[] = [];
    if (recent.length) {
      sources.push({ key: 'recent', label: 'Recent', icon: 'history', entries: recent });
    }
    for (const group of this.groups()) {
      sources.push({
        key: group.kind,
        label: group.label,
        icon: group.icon,
        entries: group.entries,
      });
    }
    let position = 0;
    return sources.map((source) => {
      const all = this.expanded().has(source.key);
      const shown = all ? source.entries : source.entries.slice(0, GROUP_SIZE);
      const rows = shown.map((entry) => {
        const kind = index?.SEARCH_KINDS.find((k) => k.kind === entry.k);
        return {
          entry,
          index: position++,
          icon: kind?.icon ?? 'file-text',
          kindLabel: kind?.label.replace(/s$/, '') ?? entry.k,
          parts: index?.highlight(entry.l, this.query()) ?? [{ t: entry.l, m: false }],
        };
      });
      return {
        key: source.key,
        label: source.label,
        icon: source.icon,
        total: source.entries.length,
        hidden: source.entries.length - shown.length,
        rows,
      };
    });
  });

  protected readonly rows = computed<Row[]>(() =>
    this.view().flatMap((group) =>
      group.rows.map((row) => ({ entry: row.entry, icon: row.icon, kindLabel: row.kindLabel })),
    ),
  );

  protected readonly status = computed(() => {
    if (!this.ready()) return 'Loading the search index';
    const total = this.groups().reduce((sum, group) => sum + group.total, 0);
    return this.query().trim() ? `${total} results` : 'Pick a page, or type to search';
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open) {
      this.query.set('');
      this.expanded.set(new Set());
      this.active.set(0);
      queueMicrotask(() => this.triggerBtn?.nativeElement.click());
      void this.load();
    }
  }

  private async load(): Promise<void> {
    if (!this.index) this.index = await import('./docs-search-index');
    this.refresh();
    this.ready.set(true);
    setTimeout(() => document.querySelector<HTMLInputElement>('.ds-input')?.focus(), 50);
  }

  private refresh(): void {
    if (!this.index) return;
    const found = this.index.search(this.index.buildIndex(), this.query());
    // With nothing typed only the pages show, and the icons and variables wait for a search
    this.groups.set(this.query().trim() ? found : found.filter((group) => group.kind === 'page'));
    this.active.set(0);
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.expanded.set(new Set());
    this.refresh();
  }

  protected expand(key: string): void {
    this.expanded.update((set) => new Set(set).add(key));
  }

  protected onKey(event: KeyboardEvent, close: () => void): void {
    const count = this.rows().length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!count) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.set((this.active() + step + count) % count);
      document
        .getElementById('doc-search-option-' + this.active())
        ?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      const row = this.rows()[this.active()];
      if (row) {
        event.preventDefault();
        this.choose(row.entry, close);
      }
    }
  }

  protected choose(entry: DocsSearchEntry, close: () => void): void {
    this.service.remember(entry);
    close();
    const target = this.index?.targetOf(entry);
    if (!target) return;
    void this.router.navigate([target.route], {
      queryParams: target.query,
      fragment: target.fragment,
    });
  }
}
