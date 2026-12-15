import { afterNextRender, Component, ElementRef, Input, inject, signal } from '@angular/core';
import { DasarCardComponent, DasarIconComponent } from 'dasar-ui';

/**
 * A short, scannable reference note. Parts, each optional:
 *   [lead]    one sentence that says what to know
 *   [facts]   a dl, with labels as dt and values as dd
 *   [callout] a caveat. Its kind attribute is tip, warning or compat, and label is its word
 * Anything else inside is shown as plain text after them. A code word inside the note copies
 * when it is clicked
 */
@Component({
  selector: 'doc-note',
  standalone: true,
  imports: [DasarCardComponent, DasarIconComponent],
  host: { '(click)': 'copy($event)' },
  template: `
    <dasar-card
      class="note"
      appearance="outline"
      [header-style]="{ padding: 'var(--dasar-space-3)' }"
      [body-style]="{ padding: 'var(--dasar-space-3)' }"
    >
      <div header-slot class="note-header">
        <span class="note-icon" aria-hidden="true"><dasar-icon [name]="icon" /></span>
        <h3 class="note-title">{{ title }}</h3>
      </div>
      <div class="note-body">
        <div class="note-main">
          <div class="note-lead"><ng-content select="[lead]"></ng-content></div>
          <ng-content></ng-content>
          <ng-content select="[callout]"></ng-content>
        </div>
        <div class="note-facts"><ng-content select="[facts]"></ng-content></div>
      </div>
      <div class="note-table"><ng-content select="[table]"></ng-content></div>
      @if (copied()) {
        <span class="note-copied" role="status">Copied {{ copied() }}</span>
      }
    </dasar-card>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        max-width: 100%;
      }
      .note {
        display: block;
        position: relative;
        min-width: 0;
        max-width: 100%;
      }
      .note-header {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-3);
        width: 100%;
      }
      .note-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        flex: 0 0 auto;
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-primary-surface-color);
        color: var(--dasar-theme-primary-color);
      }
      .note-title {
        flex: 1;
        margin: 0;
        font-size: var(--dasar-font-size-lg);
        font-weight: var(--dasar-font-weight-semibold);
        color: var(--dasar-theme-text-primary-color);
      }
      .note-body {
        display: grid;
        min-width: 0;
        gap: var(--dasar-space-4);
        grid-template-columns: minmax(0, 1fr);
      }
      @media (min-width: 1000px) {
        .note-body:has(.note-facts:not(:empty)) {
          grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
          align-items: stretch;
        }
        .note-facts {
          display: grid;
        }
        :host ::ng-deep dl[facts] {
          grid-auto-rows: auto;
          align-content: start;
          grid-template-rows: var(--fact-rows, none);
        }
      }
      .note-main {
        display: flex;
        flex-direction: column;
        gap: var(--dasar-space-4);
        min-width: 0;
        line-height: 1.5;
        color: var(--dasar-theme-text-primary-color);
      }
      .note-lead {
        font-size: var(--dasar-font-size-md, 1.05em);
        font-weight: var(--dasar-font-weight-medium);
      }
      .note-lead:empty {
        display: none;
      }
      .note-table:not(:empty) {
        margin-top: var(--dasar-space-4);
      }
      .note-facts:empty {
        display: none;
      }
      .note-facts {
        min-width: 0;
      }
      :host ::ng-deep p {
        margin: 0;
      }
      :host ::ng-deep code {
        white-space: normal;
        overflow-wrap: anywhere;
        padding: 1px var(--dasar-space-1);
        border-radius: var(--dasar-radius-sm);
        background: var(--dasar-theme-bg-hover-color);
        color: var(--dasar-theme-primary-color);
        font-size: 0.9em;
        cursor: copy;
      }
      :host ::ng-deep dl[facts] {
        display: grid;
        grid-template-columns: minmax(0, auto) minmax(0, 1fr);
        min-width: 0;
        margin: 0;
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        overflow: hidden;
      }
      :host ::ng-deep dl[facts] dt,
      :host ::ng-deep dl[facts] dd {
        margin: 0;
        padding: var(--dasar-space-base) var(--dasar-space-3);
        border-top: 1px solid var(--dasar-theme-border-subtle-color);
        min-width: 0;
        overflow-wrap: anywhere;
        align-content: start;
      }
      :host ::ng-deep dl[facts] dt:first-of-type,
      :host ::ng-deep dl[facts] dt:first-of-type + dd {
        border-top: 0;
      }
      :host ::ng-deep dl[facts] dt {
        font-size: var(--dasar-font-size-sm);
        font-weight: var(--dasar-font-weight-semibold);
        color: var(--dasar-theme-text-secondary-color);
        background: var(--dasar-theme-bg-hover-color);
      }
      @media (max-width: 479.98px) {
        :host ::ng-deep dl[facts] {
          grid-template-columns: minmax(0, 1fr);
        }
        :host ::ng-deep dl[facts] dd {
          border-top: 0;
        }
      }
      :host ::ng-deep [callout] {
        display: block;
        width: 100%;
        box-sizing: border-box;
      }
      .note-copied {
        position: absolute;
        inset-block-end: var(--dasar-space-base);
        inset-inline-end: var(--dasar-space-3);
        font-size: var(--dasar-font-size-xs);
        color: var(--dasar-theme-primary-color);
      }
    `,
  ],
})
export class DocNoteComponent {
  @Input() title = '';
  @Input() icon = 'info-circle';

  protected readonly copied = signal('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      for (const facts of this.host.nativeElement.querySelectorAll<HTMLElement>('dl[facts]')) {
        const rows = facts.querySelectorAll(':scope > dt').length;
        facts.style.setProperty('--fact-rows', rows > 1
          ? `repeat(${rows - 1}, auto) minmax(auto, 1fr)`
          : 'minmax(auto, 1fr)');
      }
    });
  }

  protected copy(event: MouseEvent): void {
    const code = (event.target as HTMLElement).closest('code');
    if (!code || !this.host.nativeElement.contains(code)) return;
    const text = code.textContent?.trim() ?? '';
    if (!text) return;
    void navigator.clipboard?.writeText(text).then(() => {
      this.copied.set(text);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.copied.set(''), 1400);
    });
  }
}
