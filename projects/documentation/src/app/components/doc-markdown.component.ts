import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Input,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { isPlatformBrowser } from '@angular/common';
import { Marked } from 'marked';
import { Prism } from '../utils/prism';
import { copyCodeBlock, DOC_CODE_STYLES, renderCodeBlock } from './doc-code.component';

const markdown = new Marked({
  renderer: {
    code({ text, lang }) {
      return renderCodeBlock(text, (lang ?? '').split(/\s+/)[0]);
    },
  },
});

const INTERNAL_DOC_LINKS: Array<[string, string]> = [
  ['./installation.md', '/installation'],
  ['../README.md', '/introduction'],
  ['./README.md', '/introduction'],
  ['README.md', '/introduction'],
  ['./getting-started.md', '/getting-started'],
  ['../docs/getting-started.md', '/getting-started'],
  ['../docs/installation.md', '/installation'],
];

@Component({
  selector: 'doc-markdown',
  standalone: true,
  host: { '(click)': 'copy($event)' },
  template: `<div class="doc-markdown" [innerHTML]="html()"></div>`,
  styles: [
    DOC_CODE_STYLES,
    `
      :host {
        display: block;
        min-width: 0;
      }
      :host ::ng-deep .doc-markdown {
        display: block;
        min-width: 0;
        color: var(--dasar-theme-text-primary-color);
        line-height: var(--dasar-line-height-normal);
      }
      :host ::ng-deep .doc-markdown h1 {
        font-size: var(--dasar-font-size-xl);
        margin: 0 0 var(--dasar-space-4);
      }
      :host ::ng-deep .doc-markdown h2 {
        font-size: var(--dasar-font-size-lg);
        margin: var(--dasar-space-8) 0 var(--dasar-space-3);
      }
      :host ::ng-deep .doc-markdown h3 {
        font-size: var(--dasar-font-size-base);
        margin: var(--dasar-space-6) 0 var(--dasar-space-base);
      }
      :host ::ng-deep .doc-markdown p {
        margin: 0 0 var(--dasar-space-4);
      }
      :host ::ng-deep .doc-markdown ul,
      :host ::ng-deep .doc-markdown ol {
        margin: 0 0 var(--dasar-space-4);
        padding-left: var(--dasar-space-6);
      }
      :host ::ng-deep .doc-markdown li {
        margin-bottom: var(--dasar-space-base);
      }
      :host ::ng-deep .doc-markdown a {
        color: var(--dasar-theme-primary-color);
      }
      :host ::ng-deep .doc-markdown table {
        width: 100%;
        border-collapse: collapse;
        margin: 0 0 var(--dasar-space-6);
        font-size: var(--dasar-font-size-sm);
      }
      :host ::ng-deep .doc-markdown th,
      :host ::ng-deep .doc-markdown td {
        text-align: left;
        padding: var(--dasar-space-base) var(--dasar-space-3);
        border-bottom: 1px solid var(--dasar-theme-border-subtle-color);
      }
      :host ::ng-deep .doc-markdown th {
        font-weight: var(--dasar-font-weight-semibold);
      }
      :host ::ng-deep .doc-markdown code:not(pre code) {
        font-size: var(--dasar-font-size-sm);
        padding: 0 var(--dasar-space-1);
        border-radius: var(--dasar-radius-xs);
        background: var(--dasar-theme-bg-hover-color);
      }
      :host ::ng-deep .doc-markdown > .doc-code-block {
        margin-bottom: var(--dasar-space-6);
      }
      :host ::ng-deep .doc-markdown blockquote {
        margin: 0 0 var(--dasar-space-4);
        padding-left: var(--dasar-space-4);
        border-left: 3px solid var(--dasar-theme-border-strong-color);
        color: var(--dasar-theme-text-secondary-color);
      }
      :host ::ng-deep .doc-markdown img {
        max-width: 100%;
        border-radius: var(--dasar-radius-full);
        vertical-align: middle;
      }
      :host ::ng-deep .doc-markdown td img {
        width: 64px;
        height: 64px;
      }
    `,
  ],
})
export class DocMarkdownComponent {
  @Input({ required: true }) set source(value: string) {
    this.raw.set(value);
  }

  private readonly raw = signal('');
  protected readonly copy = copyCodeBlock;

  private platformId = inject(PLATFORM_ID);
  private sanitizer = inject(DomSanitizer);
  private host = inject(ElementRef);
  private rendered = signal(false);

  protected html = computed(() => {
    const raw = markdown.parse(this.raw(), { async: false }) as unknown as string;
    return this.sanitizer.bypassSecurityTrustHtml(this.rewriteLinks(String(raw)));
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => {
        if (!this.rendered()) {
          this.rendered.set(true);
        }
        Prism.highlightAllUnder(this.host.nativeElement);
      });
    }
  }

  private rewriteLinks(html: string): string {
    let out = html;
    for (const [from, to] of INTERNAL_DOC_LINKS) {
      out = out.split(`href="${from}"`).join(`href="${to}"`);
    }
    out = out.replace(
      /<a href="(https?:\/\/[^"]+)"/g,
      '<a target="_blank" rel="noopener noreferrer" href="$1"',
    );
    return out;
  }
}
