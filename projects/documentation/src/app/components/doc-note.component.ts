import { Component, ElementRef, Input, inject, signal } from '@angular/core';
import { DasarIconComponent } from 'dasar-ui';

type NoteScope = 'on' | 'off' | 'both' | 'none';

const SCOPES: Record<Exclude<NoteScope, 'none'>, { icon: string; label: string }> = {
  on: { icon: 'wand', label: 'Design on' },
  off: { icon: 'wand-off', label: 'Design off' },
  both: { icon: 'layers-intersect', label: 'Both designs' },
};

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
  imports: [DasarIconComponent],
  host: { '(click)': 'copy($event)' },
  template: `
    <article class="note">
      <header class="note-header">
        <span class="note-icon" aria-hidden="true"><dasar-icon [name]="icon" /></span>
        <h3 class="note-title">{{ title }}</h3>
        @if (scopeInfo(); as info) {
          <span class="note-scope">
            <dasar-icon [name]="info.icon" size="sm" />
            {{ info.label }}
          </span>
        }
      </header>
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
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .note {
        position: relative;
        padding: var(--dasar-space-4) var(--dasar-space-5, 1.25em);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-bg-surface-color);
      }
      .note-header {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-3);
        margin-bottom: var(--dasar-space-3);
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
      .note-scope {
        display: inline-flex;
        align-items: center;
        gap: var(--dasar-space-1);
        padding: 2px var(--dasar-space-base);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-full);
        font-size: var(--dasar-font-size-xs);
        font-weight: var(--dasar-font-weight-medium);
        color: var(--dasar-theme-text-secondary-color);
      }
      .note-body {
        display: grid;
        gap: var(--dasar-space-4);
        grid-template-columns: minmax(0, 1fr);
      }
      @media (min-width: 1000px) {
        .note-body {
          grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
        }
      }
      .note-main {
        display: flex;
        flex-direction: column;
        gap: var(--dasar-space-3);
        max-width: 75ch;
        line-height: 1.65;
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
      :host ::ng-deep p {
        margin: 0;
      }
      :host ::ng-deep code {
        padding: 1px var(--dasar-space-1);
        border-radius: var(--dasar-radius-sm);
        background: var(--dasar-theme-bg-hover-color);
        color: var(--dasar-theme-primary-color);
        font-size: 0.9em;
        cursor: copy;
      }
      :host ::ng-deep dl[facts] {
        display: grid;
        grid-template-columns: minmax(7rem, 0.9fr) minmax(0, 1.4fr);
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
      :host ::ng-deep [callout] {
        display: block;
        padding: var(--dasar-space-3);
        border: 1px solid var(--dasar-theme-primary-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-primary-surface-color);
      }
      :host ::ng-deep [callout][kind='warning'] {
        border-color: var(--dasar-theme-warning-color);
        background: var(--dasar-theme-warning-surface-color);
      }
      :host ::ng-deep [callout][kind='compat'] {
        border-color: var(--dasar-theme-success-color);
        background: var(--dasar-theme-success-surface-color);
      }
      :host ::ng-deep [callout]::before {
        content: attr(label);
        display: inline-block;
        margin-inline-end: var(--dasar-space-3);
        font-weight: var(--dasar-font-weight-bold);
        text-transform: uppercase;
        font-size: var(--dasar-font-size-xs);
        letter-spacing: 0.04em;
        padding-top: 0.2em;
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
  @Input() scope: NoteScope = 'none';

  protected readonly copied = signal('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private timer?: ReturnType<typeof setTimeout>;

  protected scopeInfo() {
    return this.scope === 'none' ? null : SCOPES[this.scope];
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
