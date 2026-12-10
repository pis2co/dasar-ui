import { Component, computed, input, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Prism } from '../utils/prism';

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderCodeBlock(value: string, language: string): string {
  const lang = /^[\w-]+$/.test(language) ? language : 'text';
  const prismLang = lang === 'html' ? 'markup' : lang === 'ts' ? 'typescript' : lang;
  const grammar = Object.hasOwn(Prism.languages, prismLang) ? Prism.languages[prismLang] : null;
  const code = grammar ? Prism.highlight(value, grammar, prismLang) : escapeHtml(value);
  return `<div class="doc-code-block"><div class="doc-code-header"><span class="doc-code-lang">${lang.toUpperCase()}</span><button type="button" class="doc-code-copy" aria-label="Copy code">Copy</button></div><div class="doc-code-content"><pre><code class="language-${lang}">${code}</code></pre></div></div>`;
}

export function copyCodeBlock(event: MouseEvent): void {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.doc-code-copy');
  const code = button?.closest('.doc-code-block')?.querySelector('code');
  if (!button || !code) return;
  void navigator.clipboard?.writeText(code.textContent ?? '').then(() => {
    button.textContent = 'Copied!';
    button.setAttribute('aria-label', 'Code copied');
    button.classList.add('copied');
    setTimeout(() => {
      button.textContent = 'Copy';
      button.setAttribute('aria-label', 'Copy code');
      button.classList.remove('copied');
    }, 1000);
  });
}

export const DOC_CODE_STYLES = `
  :host ::ng-deep .doc-code-block {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    background: #1e1e1e;
    border: 1px solid var(--dasar-theme-border-subtle-color);
    border-radius: var(--dasar-radius-md);
    overflow: hidden;
  }
  :host ::ng-deep .doc-code-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--dasar-space-base);
    padding: var(--dasar-space-base);
    background: #2d2d2d;
    border-bottom: 1px solid #404040;
  }
  :host ::ng-deep .doc-code-lang {
    padding: var(--dasar-space-1) var(--dasar-space-base);
    border-radius: var(--dasar-radius-full);
    background: #404040;
    color: #cccccc;
    font-size: var(--dasar-font-size-xs);
    font-weight: var(--dasar-font-weight-semibold);
  }
  :host ::ng-deep .doc-code-copy {
    padding: var(--dasar-space-1) var(--dasar-space-3);
    border: 1px solid #555;
    border-radius: var(--dasar-radius-sm);
    background: transparent;
    color: #cccccc;
    font: inherit;
    font-size: var(--dasar-font-size-sm);
    cursor: pointer;
  }
  :host ::ng-deep .doc-code-copy:hover {
    background: #444;
    color: #ffffff;
  }
  :host ::ng-deep .doc-code-copy:focus-visible {
    outline: 2px solid var(--dasar-theme-primary-color);
    outline-offset: 2px;
  }
  :host ::ng-deep .doc-code-copy.copied {
    background: var(--dasar-theme-success-color);
    border-color: var(--dasar-theme-success-color);
    color: #ffffff;
  }
  :host ::ng-deep .doc-code-content {
    flex: 1;
    padding: var(--dasar-space-base);
    overflow-x: auto;
  }
  :host ::ng-deep .doc-code-content pre {
    margin: 0;
    padding: 0;
    background: transparent;
  }
  :host ::ng-deep .doc-code-content code {
    padding: 0;
    background: transparent;
    font-family: 'Menlo', 'Monaco', 'Consolas', 'Courier New', monospace;
    color: #d4d4d4;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
`;

@Component({
  selector: 'doc-code',
  standalone: true,
  host: { '(click)': 'copy($event)' },
  template: `<div class="code" [innerHTML]="html()"></div>`,
  styles: [DOC_CODE_STYLES, `
    :host, .code {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
    }
  `],
})
export class DocCodeComponent {
  value = input('');
  language = input('text');

  private readonly sanitizer = inject(DomSanitizer);
  protected readonly copy = copyCodeBlock;

  protected readonly html = computed(() =>
    this.sanitizer.bypassSecurityTrustHtml(renderCodeBlock(this.value(), this.language())),
  );
}
