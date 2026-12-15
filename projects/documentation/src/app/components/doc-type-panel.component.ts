import { DOCUMENT } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, ElementRef, HostListener, ViewChild, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DasarButtonComponent, DasarCardComponent, DasarIconComponent } from 'dasar-ui';
import { DocCodeComponent } from './doc-code.component';
import { DocModel, getDocModel } from '../docs-models.generated';

interface TypeToken {
  text: string;
  model?: DocModel;
}

@Component({
  selector: 'doc-type-panel',
  standalone: true,
  imports: [RouterLink, DasarButtonComponent, DasarCardComponent, DasarIconComponent, DocCodeComponent],
  template: `
    <code class="type-code">
      @for (token of tokens(); track $index) {
        @if (token.model) {
          <button type="button" class="type-trigger" aria-haspopup="dialog"
            [attr.aria-expanded]="active() === token.model"
            (click)="open(token.model, $event)">{{ token.text }}</button>
        } @else {
          {{ token.text }}
        }
      }
    </code>
    @if (active(); as model) {
      <div #panel popover="manual" class="type-panel" role="dialog" tabindex="-1"
        [attr.aria-label]="model.name" [style.left.px]="left" [style.top.px]="top"
        [style.max-height.px]="height">
        <dasar-card class="panel-card"
          [container-style]="{ maxHeight: height + 'px', borderRadius: 'inherit', overflow: 'hidden' }"
          [body-style]="{ minHeight: '0', overflow: 'auto' }">
        <header header-slot>
          <strong>{{ model.name }}</strong>
          <dasar-button variant="ghost" icon-only aria-label="Close" (click)="close()"><dasar-icon name="x" /></dasar-button>
        </header>
        @if (model.description) { <p>{{ model.description }}</p> }
        <doc-code [value]="model.definition" language="typescript" />
        <footer action-slot>
          <div class="panel-actions">
            <dasar-button size="sm" (click)="copy(model.definition)">Copy definition</dasar-button>
          @if (!inline()) {
            <dasar-button size="sm" appearance="outline" (click)="copy(model.example)">Copy example</dasar-button>
            <dasar-button size="sm" variant="ghost" routerLink="/data/models" [fragment]="model.name" (click)="close()">Open in Models</dasar-button>
          }
          </div>
        <span role="status">{{ status() }}</span>
        </footer>
        </dasar-card>
      </div>
    }
  `,
  styles: [`
    :host { display: block; text-align: var(--doc-type-align, left); min-width: 0; }
    .type-code, code { font-family: 'Menlo', 'Monaco', 'Courier New', monospace; }
    .type-code { background: var(--dasar-theme-bg-hover-color); color: var(--dasar-theme-primary-color); padding: var(--dasar-space-0-5) var(--dasar-space-1); border-radius: var(--dasar-radius-xs); text-align: var(--doc-type-align, left); white-space: pre-wrap; overflow-wrap: anywhere; box-decoration-break: clone; }
    .type-trigger { font: inherit; color: inherit; border: 0; padding: 0; background: transparent; cursor: pointer; text-decoration: underline dotted; text-underline-offset: var(--dasar-space-1); min-height: var(--dasar-btn-height-lg, var(--dasar-space-12)); text-align: var(--doc-type-align, left); white-space: normal; overflow-wrap: anywhere; max-width: 100%; }
    .type-trigger:hover { background: var(--dasar-theme-primary-surface-color); }
    .type-trigger:focus-visible, a:focus-visible { outline: var(--dasar-space-0-5) solid var(--dasar-theme-primary-color); outline-offset: var(--dasar-space-1); }
    .type-panel { position: fixed; inset: auto; margin: 0; width: min(92vw, 520px); max-width: calc(100vw - 2 * var(--dasar-ds-space-8)); max-height: 360px; column-gap: var(--dasar-ds-space-8); box-sizing: border-box; overflow: auto; padding: 0; border: 0; border-radius: var(--dasar-card-radius-md, var(--dasar-radius-md)); background: var(--dasar-theme-bg-surface-color); color: var(--dasar-theme-text-primary-color); font-family: var(--dasar-font-sans); font-size: var(--dasar-font-size-base); text-align: left; }
    .panel-card { width: 100%; border-radius: inherit; }
    header, .panel-actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--dasar-space-3); }
    header strong { overflow-wrap: anywhere; flex: 1; }
    footer { width: 100%; min-width: 0; }
    p { line-height: var(--dasar-line-height-normal); margin: 0 0 var(--dasar-space-3); }
    [role=status] { display: block; }
  `],
})
export class DocTypePanelComponent {
  readonly type = input('');
  protected readonly active = signal<DocModel | null>(null);
  protected readonly inline = signal(false);
  protected readonly status = signal('');
  protected left = 0;
  protected top = 0;
  protected height = 360;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  private trigger?: HTMLElement;
  private timer?: ReturnType<typeof setTimeout>;
  private readonly document = inject(DOCUMENT);
  private readonly changeDetector = inject(ChangeDetectorRef);

  protected readonly tokens = computed<TypeToken[]>(() => {
    const expression = /(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")(?:\s*\|\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"))+|[A-Za-z_$][\w$]*/g;
    const result: TypeToken[] = [];
    let end = 0;
    for (const match of this.type().matchAll(expression)) {
      const index = match.index!;
      if (index > end) result.push({ text: this.type().slice(end, index) });
      const text = match[0];
      const members = text.match(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g);
      const model = members && members.length > 1 ? {
        name: text, kind: 'type' as const, group: 'Value types', component: '', source: '',
        description: '', definition: text, fields: [], members, example: members[0], usedBy: [],
      } : getDocModel(text);
      result.push({ text, model });
      end = index + text.length;
    }
    if (end < this.type().length) result.push({ text: this.type().slice(end) });
    return result;
  });

  constructor() {
    const onScroll = (event: Event) => {
      if (this.active() && !this.panel?.nativeElement.contains(event.target as Node)) this.position();
    };
    this.document.addEventListener('scroll', onScroll, true);
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      this.document.removeEventListener('scroll', onScroll, true);
    });
  }

  protected open(model: DocModel, event: MouseEvent): void {
    const trigger = event.currentTarget as HTMLElement;
    if (this.active() === model) { this.close(); return; }
    this.trigger = trigger;
    this.inline.set(!getDocModel(model.name));
    this.status.set('');
    this.active.set(model);
    this.changeDetector.detectChanges();
    const panel = this.panel?.nativeElement;
    if (!panel) return;
    panel.style.visibility = 'hidden';
    panel.showPopover();
    this.position();
    if (this.active()) panel.focus({ preventScroll: true });
  }

  private position(): void {
    const panel = this.panel?.nativeElement;
    const trigger = this.trigger;
    if (!panel || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewport = this.document.documentElement;
    if (!trigger.isConnected || rect.bottom <= 0 || rect.top >= viewport.clientHeight ||
      rect.right <= 0 || rect.left >= viewport.clientWidth) {
      this.close();
      return;
    }
    const margin = parseFloat(this.document.defaultView!.getComputedStyle(panel).columnGap);
    this.height = 360;
    this.changeDetector.detectChanges();
    const measured = panel.getBoundingClientRect();
    const below = Math.max(0, viewport.clientHeight - rect.bottom - margin * 2);
    const above = Math.max(0, rect.top - margin * 2);
    const placeAbove = measured.height > below && above > below;
    this.height = Math.min(360, placeAbove ? above : below);
    this.changeDetector.detectChanges();
    const height = panel.getBoundingClientRect().height;
    this.left = Math.max(margin, Math.min(rect.left, viewport.clientWidth - measured.width - margin));
    this.top = Math.max(margin, Math.min(
      placeAbove ? rect.top - margin - height : rect.bottom + margin,
      viewport.clientHeight - height - margin,
    ));
    this.changeDetector.detectChanges();
    panel.style.visibility = 'visible';
  }

  protected close(): void {
    this.panel?.nativeElement.hidePopover();
    this.active.set(null);
    clearTimeout(this.timer);
    this.status.set('');
    this.trigger?.focus({ preventScroll: true });
  }

  @HostListener('document:click', ['$event'])
  protected outsideClick(event: MouseEvent): void {
    const target = event.target as Node;
    if (this.active() && !this.trigger?.contains(target) && !this.panel?.nativeElement.contains(target)) this.close();
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected escape(event: Event): void {
    if (this.active()) { event.preventDefault(); this.close(); }
  }

  @HostListener('window:resize')
  protected resize(): void {
    if (this.active()) this.position();
  }

  protected async copy(text: string): Promise<void> {
    try {
      if (!this.document.defaultView?.navigator.clipboard) throw new Error('Clipboard unavailable');
      await this.document.defaultView.navigator.clipboard.writeText(text);
    } catch {
      const textarea = this.document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      this.panel?.nativeElement.append(textarea);
      textarea.select();
      const copied = this.document.execCommand('copy');
      textarea.remove();
      this.panel?.nativeElement.focus();
      if (!copied) { this.status.set('Copy failed'); return; }
    }
    this.status.set('Copied');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.status.set(''), 2000);
  }
}
