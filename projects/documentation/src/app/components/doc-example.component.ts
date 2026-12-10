import { DasarButtonComponent, DasarCardComponent } from 'dasar-ui';
import { Component, Input, signal } from '@angular/core';
import { DocCodeComponent } from './doc-code.component';
import { CommonModule } from '@angular/common';

interface DocExampleCodeOption {
  lang: 'html' | 'typescript' | 'scss' | 'css';
  label: string;
  value: string;
}

@Component({
  selector: 'doc-example-component',
  standalone: true,
  host: { '[attr.data-doc-title]': 'title || null' },
  imports: [
    CommonModule,
    DasarCardComponent,
    DocCodeComponent,
    DasarButtonComponent,
  ],
  template: `
    <dasar-card [label]="title">
      <dasar-card
        extra-header-slot
        fluid
        appearance="outline"
        [container-style]="{
          overflow: 'hidden',
        }"
      >
        <dasar-button
          [variant]="mode() === 'preview' ? 'primary' : 'secondary'"
          (click)="mode.set('preview')"
          appearance="subtle"
          radius="none"
          size="sm"
        >
          Preview
        </dasar-button>
        @if (codes.length > 0) {
          @for (codeItem of codes; track $index) {
            <dasar-button
              [variant]="mode() === 'code' && selectedCode() == codeItem ? 'primary' : 'secondary'"
              (click)="codeClicked(codeItem)"
              appearance="subtle"
              radius="none"
              size="sm"
            >
              {{ codeItem.label }}
            </dasar-button>
          }
        }
      </dasar-card>
      <div class="preview-area" [class.hidden]="mode() !== 'preview'" [ngStyle]="previewStyle">
        <ng-content></ng-content>
      </div>
      @if (selectedCode(); as code) {
        <doc-code [class.hidden]="mode() !== 'code'" [value]="code.value" [language]="code.lang" />
      }
    </dasar-card>
  `,
  styles: [
    `
      .example-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: var(--dasar-space-4);
        margin-bottom: var(--dasar-space-6);
        padding-bottom: var(--dasar-space-4);
        border-bottom: 1px solid var(--dasar-theme-border-subtle-color);
      }
      .example-desc p {
        margin: 0;
        color: var(--dasar-theme-text-secondary-color);
        line-height: 1.5;
      }
      .segmented-control {
        display: flex;
        flex-shrink: 0;
        gap: var(--dasar-space-1);
        background: var(--dasar-theme-bg-hover-color);
        padding: var(--dasar-space-1);
        border-radius: var(--dasar-radius-sm);
        border: 1px solid var(--dasar-theme-border-subtle-color);
      }
      .preview-area {
        display: grid;
        gap: var(--dasar-space-base);
        width: 100%;
      }
      .hidden {
        display: none !important;
      }
    `,
  ],
})
export class DocExampleComponent {
  @Input() previewStyle: Record<string, any> = {};
  @Input() codes: DocExampleCodeOption[] = [];
  @Input() description = '';
  @Input() title = '';

  selectedCode = signal<DocExampleCodeOption | null>(null);
  mode = signal<'preview' | 'code'>('preview');

  codeClicked(item: DocExampleCodeOption) {
    this.mode.set('code');
    this.selectedCode.set(item);
  }
}
