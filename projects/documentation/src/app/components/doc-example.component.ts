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
    <dasar-card
      [label]="title"
      header-class="doc-example-header"
      content-header-class="doc-example-title"
      extra-header-class="doc-example-switch"
    >
      <dasar-card
        extra-header-slot
        class="doc-example-segments"
        [class.scrollable]="codes.length > 3"
        body-class="doc-example-segments-body"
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
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dasar-space-base);
        width: 100%;
        min-width: 0;
      }
      :host ::ng-deep .preview-area > * {
        min-width: 0;
      }
      .hidden {
        display: none !important;
      }
      @media (width < 640px) {
        /* Card class inputs live inside its view, beyond this component's style scope */
        :host ::ng-deep .doc-example-header {
          flex-direction: column;
          align-items: stretch;
        }
        :host ::ng-deep .doc-example-title,
        :host ::ng-deep .doc-example-switch,
        .doc-example-segments {
          width: 100%;
          min-width: 0;
        }
        :host ::ng-deep .doc-example-segments-body {
          display: flex;
          min-width: 0;
        }
        .doc-example-segments dasar-button {
          flex: 1 1 0;
          min-width: 0;
        }
        :host ::ng-deep .doc-example-segments .dasar-button-native {
          width: 100%;
          min-width: 0;
          height: auto;
          min-height: var(--dasar-btn-target-min, var(--dasar-ds-target-min, var(--dasar-space-12)));
          padding-inline: var(--dasar-space-1);
          white-space: normal;
          overflow-wrap: anywhere;
          text-align: center;
        }
        :host ::ng-deep .doc-example-segments .dasar-button-native:focus-visible {
          outline-offset: calc(-1 * var(--dasar-space-1));
        }
        :host ::ng-deep .doc-example-segments.scrollable .doc-example-segments-body {
          overflow-x: auto;
        }
        .doc-example-segments.scrollable dasar-button {
          min-width: 25%;
        }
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
