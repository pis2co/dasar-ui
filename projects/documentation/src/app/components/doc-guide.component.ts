import { Component, Input, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DasarCardComponent, DasarChipComponent, DasarIconComponent } from 'dasar-ui';
import { DocMarkdownComponent } from './doc-markdown.component';

interface Step {
  number: number | null;
  title: string;
  body: string;
  kind: 'step' | 'warning' | 'next';
  links: { label: string; route: string; external: boolean; note: string }[];
}

/**
 * Draws a guide written in markdown as a list of steps. A heading that starts with a number is
 * a numbered step, one with "breaking" in it is a warning, and "Next steps" becomes link cards.
 * The markdown stays the single source, so the text is edited in one place
 */
@Component({
  selector: 'doc-guide',
  standalone: true,
  imports: [
    RouterLink,
    DasarCardComponent,
    DasarChipComponent,
    DasarIconComponent,
    DocMarkdownComponent,
  ],
  template: `
    <ol class="guide" [class.numbered]="numbered()">
      @for (step of steps(); track step.title) {
        @if (step.kind === 'next') {
          <li class="guide-next">
            <h2 class="guide-title">{{ step.title }}</h2>
            <div class="guide-cards">
              @for (link of step.links; track link.label) {
                <a class="guide-card" [routerLink]="link.route">
                  <dasar-card appearance="outline">
                    <span class="guide-card-row">
                      <span class="guide-card-text">
                        <span class="guide-card-label">{{ link.label }}</span>
                        @if (link.note) {
                          <span class="guide-card-note">{{ link.note }}</span>
                        }
                      </span>
                      <dasar-icon name="arrow-right" />
                    </span>
                  </dasar-card>
                </a>
              }
            </div>
          </li>
        } @else {
          <li class="guide-step" [class.warning]="step.kind === 'warning'">
            <span class="guide-badge" aria-hidden="true">
              @if (step.kind === 'warning') {
                <dasar-icon name="alert-triangle" />
              } @else if (step.number) {
                {{ step.number }}
              } @else {
                <dasar-icon name="circle-check" />
              }
            </span>
            <dasar-card
              class="guide-body"
              appearance="outline"
              [container-class]="step.kind === 'warning' ? 'guide-warning-card' : ''"
            >
              <h2 class="guide-title">
                {{ step.title }}
                @if (step.kind === 'warning') {
                  <dasar-chip static size="xs" variant="warning">Breaking</dasar-chip>
                }
              </h2>
              <doc-markdown [source]="step.body" />
            </dasar-card>
          </li>
        }
      }
    </ol>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
      .guide {
        position: relative;
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: var(--dasar-space-3);
      }
      .guide-step {
        position: relative;
        display: grid;
        grid-template-columns: 2.5rem minmax(0, 1fr);
        gap: var(--dasar-space-4);
      }
      /* The rail joins the step badges, so the steps read as one path */
      .guide-step:not(:last-child)::before {
        content: '';
        position: absolute;
        inset-block: 2.75rem calc(var(--dasar-space-3) * -1);
        inset-inline-start: calc(1.25rem - 1px);
        width: 2px;
        background: var(--dasar-theme-border-subtle-color);
      }
      .guide-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-primary-color);
        color: var(--dasar-theme-text-inverse-color);
        font-weight: var(--dasar-font-weight-bold);
        z-index: 1;
      }
      .guide-title {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-3);
        margin: 0 0 var(--dasar-space-base);
        font-size: var(--dasar-font-size-lg);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .guide-body ::ng-deep .doc-markdown h2 {
        margin-top: 0;
      }
      .guide-body ::ng-deep .doc-markdown > p,
      .guide-body ::ng-deep .doc-markdown > ul,
      .guide-body ::ng-deep .doc-markdown > ol,
      .guide-body ::ng-deep .doc-markdown > blockquote {
        margin-bottom: var(--dasar-space-base);
      }
      .guide-body ::ng-deep .doc-markdown > .doc-code-block,
      .guide-body ::ng-deep .doc-markdown > table {
        margin-bottom: var(--dasar-space-3);
      }
      .guide-body ::ng-deep .doc-markdown > :last-child {
        margin-bottom: 0;
      }
      .guide-body ::ng-deep .doc-markdown > blockquote {
        margin-top: var(--dasar-space-4);
      }
      .guide-step.warning .guide-badge {
        background: var(--dasar-theme-warning-color);
      }
      .guide-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
        gap: var(--dasar-space-3);
      }
      .guide-body {
        display: block;
        min-width: 0;
      }
      .guide-body ::ng-deep .guide-warning-card.guide-warning-card {
        border-color: var(--dasar-theme-warning-color);
        background: var(--dasar-theme-warning-surface-color);
      }
      .guide-card {
        display: grid;
        min-width: 0;
        border-radius: var(--dasar-radius-md);
        color: var(--dasar-theme-text-primary-color);
        text-decoration: none;
      }
      .guide-card ::ng-deep .dasar-card-container {
        height: 100%;
      }
      .guide-card:hover,
      .guide-card:focus-visible {
        outline: 2px solid var(--dasar-theme-primary-color);
        outline-offset: 2px;
      }
      .guide-card-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dasar-space-3);
      }
      .guide-card-text {
        display: flex;
        flex-direction: column;
        text-align: start;
      }
      .guide-card-label {
        font-weight: var(--dasar-font-weight-semibold);
      }
      .guide-card-note {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
    `,
  ],
})
export class DocGuideComponent {
  @Input({ required: true }) set source(value: string) {
    this.raw.set(value);
  }

  private readonly raw = signal('');
  protected readonly steps = computed<Step[]>(() => this.parse(this.raw()));
  protected readonly numbered = computed(() => this.steps().some((step) => step.number !== null));

  private parse(source: string): Step[] {
    const steps: Step[] = [];
    const lines = source.split(/\r?\n/).join('\n');
    const parts = lines.split(/^## /m).filter((part) => part.trim());
    for (const part of parts) {
      const [heading, ...rest] = part.split('\n');
      const body = rest.join('\n').trim();
      const numbered = heading.match(/^(\d+)\.\s*(.*)$/);
      const title = (numbered ? numbered[2] : heading).trim();
      if (/^next steps/i.test(title)) {
        steps.push({ number: null, title, body, kind: 'next', links: this.links(body) });
      } else {
        steps.push({
          number: numbered ? Number(numbered[1]) : null,
          title,
          body,
          kind: /breaking/i.test(title) ? 'warning' : 'step',
          links: [],
        });
      }
    }
    return steps;
  }

  /** A markdown list of links, or a plain item that names an app route in brackets */
  private links(body: string): Step['links'] {
    const out: Step['links'] = [];
    for (const line of body.split('\n')) {
      const link = line.match(/^\s*[-*]\s+\[([^\]]+)\]\(([^)]+)\)/);
      if (link) {
        const route = link[2]
          .replace(/^\.\//, '/')
          .replace(/\.md$/, '')
          .replace(/^\/?\.\.\/docs\//, '/');
        out.push({ label: link[1], route, external: /^https?:/.test(link[2]), note: '' });
        continue;
      }
      const theming = line.match(/^\s*[-*]\s+Theming overview[^(]*\(`(\/[\w/-]+)`\)(.*)$/);
      if (theming) {
        out.push({
          label: 'Theming overview',
          route: theming[1],
          external: false,
          note: theming[2].replace(/^,\s*/, '').trim(),
        });
      }
    }
    return out;
  }
}
