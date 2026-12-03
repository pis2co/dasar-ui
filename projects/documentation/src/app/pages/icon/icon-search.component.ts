import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DasarButtonComponent, DasarIconComponent, DasarInputComponent } from 'dasar-ui';
import { docsIconNames } from '../../docs-icons.generated';

const STEP = 120;

@Component({
  imports: [FormsModule, DasarButtonComponent, DasarIconComponent, DasarInputComponent],
  template: `
    <dasar-input
      label="Search icons"
      placeholder="For example arrow or chevron-left"
      full-width
      clearable
      [ngModel]="query()"
      (ngModelChange)="search($event)"
      hint="{{ count() }} icons"
    />
    @if (count() === 0) {
      <p class="icon-search-empty">No icon matches the search</p>
    } @else {
      <ul class="icon-search-grid">
        @for (name of visible(); track name) {
          <li>
            <button
              type="button"
              class="icon-search-tile"
              [attr.aria-label]="'Copy icon name ' + name"
              (click)="copy(name)"
            >
              <dasar-icon [name]="name" size="lg"></dasar-icon>
              <span class="icon-search-name">{{ copied() === name ? 'Copied' : name }}</span>
            </button>
          </li>
        }
      </ul>
      @if (hasMore()) {
        <div class="icon-search-more">
          <dasar-button appearance="outline" variant="secondary" (click)="more()">
            Show more ({{ count() - visible().length }} left)
          </dasar-button>
        </div>
      }
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .icon-search-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
        gap: var(--dasar-space-base);
        margin: var(--dasar-space-4) 0 0;
        padding: 0;
        list-style: none;
      }
      @media (max-width: 480px) {
        .icon-search-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .icon-search-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--dasar-space-base);
        width: 100%;
        padding: var(--dasar-space-4) var(--dasar-space-base);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        background: transparent;
        color: var(--dasar-theme-text-primary-color);
        font: inherit;
        cursor: pointer;
      }
      .icon-search-tile:hover {
        background: var(--dasar-theme-bg-hover-color);
      }
      .icon-search-tile:focus-visible {
        outline: 2px solid var(--dasar-theme-primary-color);
        outline-offset: 2px;
      }
      .icon-search-name {
        max-width: 100%;
        overflow: hidden;
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-text-secondary-color);
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .icon-search-empty {
        margin: var(--dasar-space-4) 0 0;
        color: var(--dasar-theme-text-secondary-color);
      }
      .icon-search-more {
        display: flex;
        justify-content: center;
        margin-top: var(--dasar-space-4);
      }
    `,
  ],
  selector: 'app-icon-search',
  standalone: true,
})
export class IconSearchComponent {
  protected query = signal('');
  protected shown = signal(STEP);
  protected copied = signal('');
  private copiedTimer?: ReturnType<typeof setTimeout>;

  // A space counts as a dash, and case does not matter
  protected matches = computed(() => {
    const q = this.query().trim().toLowerCase().replace(/\s+/g, '-');
    return q ? docsIconNames.filter((name) => name.includes(q)) : docsIconNames;
  });
  protected count = computed(() => this.matches().length);
  protected visible = computed(() => this.matches().slice(0, this.shown()));
  protected hasMore = computed(() => this.visible().length < this.count());

  protected search(value: string): void {
    this.query.set(value ?? '');
    this.shown.set(STEP);
  }

  protected more(): void {
    this.shown.update((n) => n + STEP);
  }

  constructor() {
    // A search result opens this page with q=text, and the search box starts with that text
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const q = params.get('q');
        if (q !== null) this.search(q);
      });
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
}
