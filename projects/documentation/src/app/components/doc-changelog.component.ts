import { Component, Input, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { Marked } from 'marked';
import { DasarButtonComponent, DasarIconComponent, DasarInputComponent } from 'dasar-ui';

type Kind = 'added' | 'changed' | 'fixed' | 'removed';

interface Block {
  kind: Kind;
  items: SafeHtml[];
  text: string[];
}

interface Release {
  version: string;
  link: string;
  date: string;
  blocks: Block[];
}

const KINDS: { kind: Kind; label: string; icon: string }[] = [
  { kind: 'added', label: 'Added', icon: 'circle-plus' },
  { kind: 'changed', label: 'Changed', icon: 'refresh' },
  { kind: 'fixed', label: 'Fixed', icon: 'bug' },
  { kind: 'removed', label: 'Removed', icon: 'trash' },
];

// Older entries come from the release tool, with its own section names
const SECTION_KIND: Record<string, Kind> = {
  added: 'added',
  features: 'added',
  changed: 'changed',
  'code refactoring': 'changed',
  'performance improvements': 'changed',
  fixed: 'fixed',
  'bug fixes': 'fixed',
  removed: 'removed',
  reverts: 'removed',
};

const PAGE = 8;
const inline = new Marked();

@Component({
  selector: 'doc-changelog',
  standalone: true,
  imports: [FormsModule, DasarButtonComponent, DasarIconComponent, DasarInputComponent],
  template: `
    <section class="cl-summary" aria-label="Summary">
      <div class="cl-stat">
        <span class="cl-stat-value">{{ releases().length }}</span>
        <span class="cl-stat-label">releases</span>
      </div>
      <div class="cl-stat">
        <span class="cl-stat-value">{{ releases()[0]?.version }}</span>
        <span class="cl-stat-label">latest, {{ releases()[0]?.date }}</span>
      </div>
      <div class="cl-stat">
        <span class="cl-stat-value">{{ total() }}</span>
        <span class="cl-stat-label">noted changes</span>
      </div>
    </section>

    <div class="cl-tools">
      <div class="cl-filters" role="group" aria-label="Filter by kind">
        <button
          type="button"
          class="cl-chip"
          [class.active]="filter() === 'all'"
          [attr.aria-pressed]="filter() === 'all'"
          (click)="setFilter('all')"
        >
          All
        </button>
        @for (kind of kinds; track kind.kind) {
          <button
            type="button"
            class="cl-chip"
            [attr.data-kind]="kind.kind"
            [class.active]="filter() === kind.kind"
            [attr.aria-pressed]="filter() === kind.kind"
            (click)="setFilter(kind.kind)"
          >
            <dasar-icon [name]="kind.icon" size="sm" />
            {{ kind.label }}
            <span class="cl-chip-count">{{ counts()[kind.kind] }}</span>
          </button>
        }
      </div>
      <dasar-input
        class="cl-search"
        placeholder="Search the changelog"
        aria-label="Search the changelog"
        clearable
        [ngModel]="query()"
        (ngModelChange)="setQuery($event)"
      />
    </div>

    <p class="cl-status" aria-live="polite">{{ status() }}</p>

    <ol class="cl-list">
      @for (release of visible(); track release.version; let first = $first) {
        <li class="cl-release">
          <span class="cl-dot" aria-hidden="true"></span>
          <article class="cl-card">
            <header class="cl-head">
              @if (release.link) {
                <a
                  class="cl-version"
                  [href]="release.link"
                  target="_blank"
                  rel="noopener noreferrer"
                  >v{{ release.version }}</a
                >
              } @else {
                <span class="cl-version">v{{ release.version }}</span>
              }
              @if (first && !filtered()) {
                <span class="cl-latest">Latest</span>
              }
              <span class="cl-date">{{ release.date }}</span>
            </header>
            <div class="cl-blocks">
              @for (block of release.blocks; track block.kind) {
                <section class="cl-block" [attr.data-kind]="block.kind">
                  <h3 class="cl-block-title">
                    <dasar-icon [name]="iconOf(block.kind)" size="sm" />
                    {{ labelOf(block.kind) }}
                    <span class="cl-chip-count">{{ block.items.length }}</span>
                  </h3>
                  <ul class="cl-items">
                    @for (item of block.items; track $index) {
                      <li [innerHTML]="item"></li>
                    }
                  </ul>
                </section>
              }
              @if (!release.blocks.length) {
                <p class="cl-empty">No notes for this release.</p>
              }
            </div>
          </article>
        </li>
      }
    </ol>

    @if (!matches().length) {
      <p class="cl-none">No release matches. Clear the search or the filter.</p>
    } @else if (hasMore()) {
      <div class="cl-more">
        <dasar-button appearance="outline" variant="secondary" (click)="more()">
          Show older releases ({{ matches().length - shown() }} more)
        </dasar-button>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        max-width: 60rem;
      }
      .cl-summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
        gap: var(--dasar-space-3);
        margin-bottom: var(--dasar-space-4);
      }
      .cl-stat {
        display: flex;
        flex-direction: column;
        padding: var(--dasar-space-3) var(--dasar-space-4);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-bg-surface-color);
      }
      .cl-stat-value {
        font-size: var(--dasar-font-size-xl);
        font-weight: var(--dasar-font-weight-bold);
        color: var(--dasar-theme-primary-color);
      }
      .cl-stat-label {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .cl-tools {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dasar-space-3);
      }
      .cl-filters {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dasar-space-base);
      }
      .cl-search {
        flex: 1 1 14rem;
        min-width: 0;
      }
      .cl-chip {
        display: inline-flex;
        align-items: center;
        gap: var(--dasar-space-1);
        min-height: 2.75rem;
        padding: 0 var(--dasar-space-3);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-full);
        background: transparent;
        color: var(--dasar-theme-text-primary-color);
        font: inherit;
        cursor: pointer;
      }
      .cl-chip:hover {
        background: var(--dasar-theme-bg-hover-color);
      }
      .cl-chip.active {
        border-color: var(--dasar-theme-primary-color);
        background: var(--dasar-theme-primary-surface-color);
        color: var(--dasar-theme-primary-color);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .cl-chip:focus-visible,
      .cl-version:focus-visible {
        outline: 2px solid var(--dasar-theme-primary-color);
        outline-offset: 2px;
      }
      .cl-chip-count {
        padding: 0 var(--dasar-space-base);
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-bg-hover-color);
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-text-secondary-color);
      }
      .cl-status {
        margin: var(--dasar-space-3) 0;
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .cl-list {
        position: relative;
        margin: 0;
        padding: 0 0 0 var(--dasar-space-6);
        list-style: none;
      }
      .cl-list::before {
        content: '';
        position: absolute;
        inset-block: 8px 0;
        inset-inline-start: 7px;
        width: 2px;
        background: var(--dasar-theme-border-subtle-color);
      }
      .cl-release {
        position: relative;
        margin-bottom: var(--dasar-space-4);
      }
      .cl-dot {
        position: absolute;
        inset-block-start: 1.1rem;
        inset-inline-start: calc(var(--dasar-space-6) * -1 + 2px);
        width: 12px;
        height: 12px;
        border: 3px solid var(--dasar-theme-bg-default-color);
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-primary-color);
        box-sizing: content-box;
      }
      .cl-card {
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-bg-surface-color);
        overflow: hidden;
      }
      .cl-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dasar-space-3);
        padding: var(--dasar-space-3) var(--dasar-space-4);
        border-bottom: 1px solid var(--dasar-theme-border-subtle-color);
        background: var(--dasar-theme-bg-hover-color);
      }
      .cl-version {
        font-size: var(--dasar-font-size-lg);
        font-weight: var(--dasar-font-weight-bold);
        color: var(--dasar-theme-text-primary-color);
        text-decoration: none;
      }
      a.cl-version:hover {
        color: var(--dasar-theme-primary-color);
        text-decoration: underline;
      }
      .cl-latest {
        padding: 0 var(--dasar-space-3);
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-primary-color);
        color: var(--dasar-theme-text-inverse-color);
        font-size: var(--dasar-font-size-xs);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .cl-date {
        margin-inline-start: auto;
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .cl-blocks {
        display: flex;
        flex-direction: column;
        gap: var(--dasar-space-4);
        padding: var(--dasar-space-4);
      }
      .cl-block {
        --kind: var(--dasar-theme-primary-color);
        --kind-surface: var(--dasar-theme-primary-surface-color);
      }
      .cl-block[data-kind='added'],
      .cl-chip[data-kind='added'].active {
        --kind: var(--dasar-theme-success-color);
        --kind-surface: var(--dasar-theme-success-surface-color);
      }
      .cl-block[data-kind='fixed'],
      .cl-chip[data-kind='fixed'].active {
        --kind: var(--dasar-theme-warning-color);
        --kind-surface: var(--dasar-theme-warning-surface-color);
      }
      .cl-block[data-kind='removed'],
      .cl-chip[data-kind='removed'].active {
        --kind: var(--dasar-theme-danger-color);
        --kind-surface: var(--dasar-theme-danger-surface-color);
      }
      .cl-chip[data-kind].active {
        border-color: var(--kind);
        background: var(--kind-surface);
        color: var(--kind);
      }
      .cl-block-title {
        display: inline-flex;
        align-items: center;
        gap: var(--dasar-space-base);
        margin: 0 0 var(--dasar-space-base);
        padding: 2px var(--dasar-space-3);
        border-radius: var(--dasar-radius-full);
        background: var(--kind-surface);
        color: var(--kind);
        font-size: var(--dasar-font-size-sm);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .cl-items {
        margin: 0;
        padding-inline-start: var(--dasar-space-5, 1.25em);
        max-width: 75ch;
        line-height: 1.6;
      }
      .cl-items li {
        margin-bottom: var(--dasar-space-base);
      }
      .cl-items ::ng-deep code {
        padding: 1px var(--dasar-space-1);
        border-radius: var(--dasar-radius-sm);
        background: var(--dasar-theme-bg-hover-color);
        font-size: 0.9em;
      }
      .cl-items ::ng-deep a {
        color: var(--dasar-theme-primary-color);
      }
      .cl-empty,
      .cl-none {
        margin: 0;
        color: var(--dasar-theme-text-secondary-color);
      }
      .cl-more {
        display: flex;
        justify-content: center;
        margin: var(--dasar-space-4) 0;
      }
    `,
  ],
})
export class DocChangelogComponent {
  @Input({ required: true }) set source(value: string) {
    this.raw.set(value);
  }

  private readonly sanitizer = inject(DomSanitizer);
  private readonly raw = signal('');
  protected readonly kinds = KINDS;
  protected readonly filter = signal<'all' | Kind>('all');
  protected readonly query = signal('');
  protected readonly shown = signal(PAGE);

  protected readonly releases = computed<Release[]>(() => this.parse(this.raw()));
  protected readonly total = computed(() =>
    this.releases().reduce((n, r) => n + r.blocks.reduce((m, b) => m + b.items.length, 0), 0),
  );
  protected readonly counts = computed(() => {
    const counts: Record<Kind, number> = { added: 0, changed: 0, fixed: 0, removed: 0 };
    for (const release of this.releases()) {
      for (const block of release.blocks) counts[block.kind] += block.items.length;
    }
    return counts;
  });

  /** The releases left after the filter and the search, each with only the notes that match */
  protected readonly matches = computed<Release[]>(() => {
    const kind = this.filter();
    const q = this.query().trim().toLowerCase();
    return this.releases()
      .map((release) => {
        const byKind = release.blocks.filter((block) => kind === 'all' || block.kind === kind);
        // A search for a version keeps every note of that release
        if (!q || `v${release.version}`.includes(q)) return { ...release, blocks: byKind };
        const blocks = byKind
          .map((block) => {
            const keep = block.text.map((text) => text.toLowerCase().includes(q));
            return {
              ...block,
              items: block.items.filter((_, i) => keep[i]),
              text: block.text.filter((_, i) => keep[i]),
            };
          })
          .filter((block) => block.items.length);
        return { ...release, blocks };
      })
      .filter((release) => release.blocks.length || (!q && kind === 'all'));
  });
  protected readonly visible = computed(() => this.matches().slice(0, this.shown()));
  protected readonly hasMore = computed(() => this.matches().length > this.shown());
  protected readonly filtered = computed(() => this.filter() !== 'all' || !!this.query().trim());
  protected readonly status = computed(() =>
    this.filtered()
      ? `${this.matches().length} releases match`
      : `Showing ${this.visible().length} of ${this.matches().length} releases`,
  );

  protected setFilter(kind: 'all' | Kind): void {
    this.filter.set(kind);
    this.shown.set(PAGE);
  }

  protected setQuery(value: string): void {
    this.query.set(value ?? '');
    this.shown.set(PAGE);
  }

  protected more(): void {
    this.shown.update((n) => n + PAGE);
  }

  protected iconOf(kind: Kind): string {
    return KINDS.find((k) => k.kind === kind)?.icon ?? 'info-circle';
  }

  protected labelOf(kind: Kind): string {
    return KINDS.find((k) => k.kind === kind)?.label ?? kind;
  }

  private parse(source: string): Release[] {
    const releases: Release[] = [];
    let release: Release | null = null;
    let block: Block | null = null;
    for (const line of source.split(/\r?\n/)) {
      const head = line.match(
        /^#{2,3}\s+\[?([0-9][\w.\-]*)\]?(?:\(([^)]*)\))?\s*\((\d{4}-\d{2}-\d{2})\)/,
      );
      if (head) {
        release = {
          version: head[1],
          link: /^https?:/.test(head[2] ?? '') ? head[2] : '',
          date: head[3],
          blocks: [],
        };
        releases.push(release);
        block = null;
        continue;
      }
      const section = line.match(/^#{3,4}\s+(.+?)\s*$/);
      if (section && release) {
        const kind = SECTION_KIND[section[1].toLowerCase()];
        block = kind ? this.blockFor(release, kind) : null;
        continue;
      }
      const item = line.match(/^\s*[*-]\s+(.*)$/);
      if (item && release && block) {
        const text = item[1].trim();
        if (!text || text.toLowerCase() === 'none') continue;
        block.text.push(text.replace(/<[^>]+>/g, ''));
        block.items.push(
          this.sanitizer.bypassSecurityTrustHtml(
            inline.parseInline(text, { async: false }) as string,
          ),
        );
      }
    }
    // A block that stayed empty, for example Removed with none, is not drawn
    for (const r of releases) r.blocks = r.blocks.filter((b) => b.items.length);
    return releases;
  }

  private blockFor(release: Release, kind: Kind): Block {
    let block = release.blocks.find((b) => b.kind === kind);
    if (!block) {
      block = { kind, items: [], text: [] };
      release.blocks.push(block);
      release.blocks.sort(
        (a, b) =>
          KINDS.findIndex((k) => k.kind === a.kind) - KINDS.findIndex((k) => k.kind === b.kind),
      );
    }
    return block;
  }
}
