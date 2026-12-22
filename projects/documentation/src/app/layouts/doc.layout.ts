import {
  DasarCardComponent,
  DasarChipComponent,
  DasarSplitComponent,
  DasarTabsComponent,
  DasarTableColumn,
  DasarTableComponent,
} from 'dasar-ui';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  OnDestroy,
  signal,
} from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { DocTypePanelComponent } from '../components/doc-type-panel.component';
import {
  DocNavComponent,
  DocsSidebarService,
  DOC_SIDEBAR_MAX,
  DOC_SIDEBAR_MIN,
} from './doc-navigation';

export type { DocNavGroup, DocNavItem } from './doc-navigation';

export interface DocApiProperty {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface DocExample {
  title: string;
  description?: string;
  code: string;
}

interface DocSection {
  label: string;
  element: HTMLElement;
}

// The sidebar only shows from this width. Below it the page list opens from the top bar
const SIDEBAR_QUERY = '(min-width: 768px)';

@Component({
  imports: [
    CommonModule,
    DasarSplitComponent,
    DasarTabsComponent,
    DasarTableComponent,
    DasarChipComponent,
    DasarCardComponent,
    DocNavComponent,
    DocTypePanelComponent,
  ],
  selector: 'docs-layout',
  standalone: true,
  host: { '(dblclick)': 'onDoubleClick($event)' },
  template: `
    <ng-template #page>
      <div class="docs-layout">
        <header class="docs-header">
          <div class="docs-title-row">
            <h1 class="docs-title">{{ title }}</h1>
            @if (builtOnPrimitive) {
              <dasar-chip variant="primary" appearance="subtle" size="xs">
                Built on ng-primitives
              </dasar-chip>
            }
          </div>
          <span class="docs-description">{{ description }}</span>
        </header>
        @if (sections().length > 1) {
          <div class="docs-tabs-bar">
            <dasar-tabs
              class="docs-tabs"
              appearance="outline"
              [items]="tabLabels()"
              [active-index]="activeIndex()"
              (onTabsChange)="goTo($event)"
            />
          </div>
        }
        <div class="docs-content">
          <ng-content></ng-content>
        </div>
        <div class="component-reference-section">
          <h2 class="api-title">Component Reference</h2>
          <div class="component-reference-card">
            <ng-content select="[reference-slot]"></ng-content>
          </div>
        </div>
        @if (apiData && apiData.length > 0) {
          <div class="api-reference-section">
            <h2 class="api-title">API Reference</h2>
            <!-- Stripe backgrounds override the card surface -->
            <dasar-table
              [columns]="apiColumns"
              [hoverable]="true"
              [striped]="apiResponsive !== 'cards'"
              [responsive]="apiResponsive"
              [data]="apiData"
              appearance="outline"
              spacing="normal"
            >
              <ng-template cell-slot="name" let-value>
                <span
                  ><code>{{ value }}</code></span
                >
              </ng-template>
              <ng-template cell-slot="type" let-value>
                <doc-type-panel [type]="value" />
              </ng-template>
            </dasar-table>
          </div>
        }
      </div>
    </ng-template>

    <div class="docs-page-wrapper">
      @if (wide()) {
        <dasar-split
          class="docs-split"
          [size]="sidebar.width()"
          [min]="minWidth"
          [max]="maxWidth"
          [first-panel-style]="{ overflow: 'hidden' }"
          [second-panel-style]="{ overflow: 'hidden' }"
          (sizeChange)="sidebar.set($event)"
        >
          <aside first-panel-slot class="docs-sidebar">
            <doc-nav />
          </aside>
          <main second-panel-slot class="docs-main">
            <ng-container *ngTemplateOutlet="page" />
          </main>
        </dasar-split>
      } @else {
        <main class="docs-main">
          <ng-container *ngTemplateOutlet="page" />
        </main>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: var(--docs-content-height, 100%);
        min-height: 0;
      }
      .docs-content {
        flex-direction: column;
        display: flex;
        gap: var(--dasar-space-3);
      }
      .docs-page-wrapper {
        background-color: var(--dasar-theme-bg-default-color);
        font-family: var(--dasar-font-sans);
        display: flex;
        height: 100%;
        min-height: 0;
      }
      /* The bar between the sidebar and the page is a thin line, like the old border. It turns
         primary on hover and while dragging, and its grab area stays 10px wide */
      .docs-split {
        --dasar-split-bar-size: 1px;
        --dasar-split-bar-color: var(--dasar-theme-border-subtle-color);
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .docs-sidebar {
        background: var(--dasar-theme-bg-surface-color);
        overflow-y: auto;
        overflow-x: hidden;
        width: 100%;
        height: 100%;
        min-height: 0;
        /* The scrollbar shows, so a visitor can see that the list scrolls. Its look is in styles.scss */
      }
      .docs-main {
        container: docs-scroll / size;
        overflow-y: auto;
        min-width: 0;
        min-height: 0;
        flex: 1;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
      }
      .docs-layout {
        padding: var(--dasar-space-6);
        color: var(--dasar-theme-text-primary-color);
        margin: 0 auto;
        min-width: 0;
      }
      .docs-header {
        margin-bottom: var(--dasar-space-base);
        padding-bottom: var(--dasar-space-base);
      }
      .docs-title-row {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-3, 12px);
        flex-wrap: wrap;
      }
      .docs-title {
        font-weight: var(--dasar-font-weight-semibold);
        color: var(--dasar-theme-text-primary-color);
        font-family: var(--dasar-font-hero);
        margin: 0;
      }
      .docs-description {
        color: var(--dasar-theme-text-secondary-color);
        line-height: 1.5;
        margin: 0;
      }
      /* The tab bar stays at the top of the scrolling page, in the place of the old divider */
      .docs-tabs-bar {
        position: sticky;
        top: 0;
        z-index: 2;
        margin: 0 calc(var(--dasar-space-6) * -1) var(--dasar-space-4);
        padding: 0 var(--dasar-space-6);
        background: var(--dasar-theme-bg-default-color);
      }
      /* Tab labels stay on one line. The tabs scroll sideways when there are many */
      .docs-tabs-bar ::ng-deep .dasar-tab-trigger-btn .dasar-button-native,
      .docs-tabs-bar ::ng-deep .dasar-tab-trigger-btn .dasar-button-content {
        white-space: nowrap;
      }
      /* The reference card is only drawn when a page puts notes in it */
      .component-reference-section:not(:has([reference-slot])) {
        display: none;
      }
      .component-reference-section,
      .api-reference-section {
        margin-top: var(--dasar-space-3);
      }
      .api-reference-section {
        min-width: 0;
        max-width: 100%;
      }
      .api-reference-section > dasar-table {
        display: block;
        min-width: 0;
        max-width: 100%;
      }
      .api-reference-section ::ng-deep .dasar-table-wrapper {
        max-width: 100%;
        overflow-x: auto;
      }
      @container (max-width: 767.98px) {
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td {
          min-width: 0;
          height: auto;
          min-height: var(--dasar-space-8);
          overflow: visible;
          overflow-wrap: anywhere;
        }
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td:nth-child(1 of :not(.expand-col-cell):not(.mobile-title)) {
          display: flex;
          grid-column: 1 / -1;
          grid-row: auto;
        }
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td:nth-child(1 of :not(.expand-col-cell):not(.mobile-title))::before {
          content: attr(data-label);
        }
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td > *,
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td > * * {
          max-height: none;
        }
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td:has(> doc-type-panel) {
          --doc-type-align: right;
        }
        .api-reference-section ::ng-deep .responsive-cards .dasar-table-native tbody tr.dasar-table-row > td > doc-type-panel {
          justify-self: end;
          max-width: 100%;
          min-width: 0;
          text-align: right;
        }
      }
      .component-reference-card {
        display: flex;
        flex-direction: column;
        gap: var(--dasar-space-3);
      }
      .component-reference-card ::ng-deep section + section {
        margin-top: 0;
      }
      .component-reference-card ::ng-deep section > h2 {
        margin: 0 0 var(--dasar-space-base);
        font-size: var(--dasar-font-size-lg);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .component-reference-card ::ng-deep section > p {
        margin: 0 0 var(--dasar-space-base);
        line-height: 1.6;
      }
      .api-title {
        font-weight: var(--dasar-font-weight-semibold);
        color: var(--dasar-theme-text-primary-color);
        margin: 0 0 var(--dasar-space-base);
        border-bottom: 1px solid var(--dasar-theme-border-subtle-color);
      }
      .api-reference-section code {
        font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
        background-color: var(--dasar-theme-bg-hover-color);
        color: var(--dasar-theme-primary-color);
        padding: var(--dasar-space-0-5) var(--dasar-space-1);
        border-radius: var(--dasar-radius-xs);
      }
      .prop-cell code {
        font-weight: var(--dasar-font-weight-medium);
      }
    `,
  ],
})
export class DocsLayoutComponent implements OnDestroy {
  @Input() title = '';
  @Input() description = '';
  @Input({ transform: booleanAttribute }) builtOnPrimitive = false;
  @Input() apiData: DocApiProperty[] = [];
  @Input('api-responsive') apiResponsive: 'scroll' | 'cards' = 'scroll';

  protected readonly sidebar = inject(DocsSidebarService);
  protected readonly minWidth = DOC_SIDEBAR_MIN;
  protected readonly maxWidth = DOC_SIDEBAR_MAX;
  protected readonly wide = signal(
    typeof matchMedia === 'undefined' ? true : matchMedia(SIDEBAR_QUERY).matches,
  );
  protected readonly sections = signal<DocSection[]>([]);
  protected readonly tabLabels = signal<string[]>([]);
  protected readonly activeIndex = signal(0);

  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private resizeObserver?: ResizeObserver;
  private resizeTimer = 0;
  private lastHeight = 0;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly media = typeof matchMedia === 'undefined' ? null : matchMedia(SIDEBAR_QUERY);
  private readonly onMedia = (event: MediaQueryListEvent) => {
    this.wide.set(event.matches);
    // The sidebar is drawn again after this turn
    setTimeout(() => this.prepareSidebar());
  };
  private scroller: HTMLElement | null = null;
  private sidebarElement: HTMLElement | null = null;
  private readonly onScroll = () => this.followScroll();
  private mutations?: MutationObserver;
  private frame = 0;
  private lockUntil = 0;

  apiColumns: DasarTableColumn[] = [
    { key: 'name', label: 'Property', primary: true },
    { key: 'type', label: 'Type', align: 'left' },
    { key: 'defaultValue', label: 'Default' },
    { key: 'description', label: 'Description' },
  ];

  constructor() {
    this.media?.addEventListener('change', this.onMedia);
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => {
        this.scroller?.scrollTo({ top: 0 });
        // A search result on this same page changes only the address, so the target is revealed here
        setTimeout(() => this.revealTarget(), 200);
      });

    afterNextRender(() => this.watchPage());
  }

  ngOnDestroy(): void {
    this.media?.removeEventListener('change', this.onMedia);
    this.scroller?.removeEventListener('scroll', this.onScroll);
    this.mutations?.disconnect();
    this.resizeObserver?.disconnect();
    clearTimeout(this.resizeTimer);
    // The server also destroys the layout, and it has no animation frames
    if (this.frame) cancelAnimationFrame(this.frame);
  }

  /** Double clicking the bar sets the default width again */
  protected onDoubleClick(event: Event): void {
    if ((event.target as HTMLElement).closest('.dasar-split-bar')) this.sidebar.reset();
  }

  protected goTo(index: number): void {
    const section = this.sections()[index];
    if (!section || !this.scroller) return;
    this.activeIndex.set(index);
    this.writeFragment(section.element);
    // The scroll events of the jump must not pick another tab on the way
    this.lockUntil = Date.now() + 900;
    section.element.setAttribute('tabindex', '-1');
    // The tabs scroll the clicked tab into view right after they emit, and that call stops a
    // smooth scroll that is already running on the page. So the jump starts one turn later
    setTimeout(() => {
      const scroller = this.scroller;
      if (!scroller) return;
      const bar = this.host.nativeElement.querySelector<HTMLElement>('.docs-tabs-bar');
      const top =
        section.element.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop -
        (bar?.offsetHeight ?? 0);
      // A person who asks for less motion gets an instant jump
      scroller.scrollTo({ top: Math.max(0, top), behavior: this.behavior() });
      section.element.focus({ preventScroll: true });
    });
  }

  private behavior(): ScrollBehavior {
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  /** The address follows the tab, without a navigation, so the page does not jump to the top */
  private writeFragment(element: HTMLElement): void {
    if (!element.id) return;
    const path = this.router.url.split('#')[0];
    this.location.replaceState(path + '#' + element.id);
  }

  /** A resize moves the sections, so the active one is brought back to the top of the page */
  private watchResize(): void {
    const scroller = this.scroller;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver?.disconnect();
    this.lastHeight = scroller.clientHeight;
    let lastWidth = scroller.clientWidth;
    this.resizeObserver = new ResizeObserver(() => {
      if (scroller.clientWidth === lastWidth && scroller.clientHeight === this.lastHeight) return;
      lastWidth = scroller.clientWidth;
      this.lastHeight = scroller.clientHeight;
      clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        const section = this.sections()[this.activeIndex()];
        if (!section || this.activeIndex() === 0) return;
        const bar = this.host.nativeElement.querySelector<HTMLElement>('.docs-tabs-bar');
        const top =
          section.element.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop -
          (bar?.offsetHeight ?? 0);
        this.lockUntil = Date.now() + 900;
        scroller.scrollTo({ top: Math.max(0, top), behavior: this.behavior() });
      }, 150);
    });
    this.resizeObserver.observe(scroller);
  }

  /**
   * The sidebar opens with the active page at the very top of the list. Near the end of the list
   * it stops where the list can scroll to, so the last pages stay lower down
   */
  private prepareSidebar(): void {
    const element = this.host.nativeElement.querySelector<HTMLElement>('.docs-sidebar');
    if (!element || element === this.sidebarElement) return;
    this.sidebarElement = element;
    const active = element.querySelector<HTMLElement>('.dasar-list-item.active');
    if (active) {
      element.scrollTop += active.getBoundingClientRect().top - element.getBoundingClientRect().top;
    }
  }

  /**
   * A search result can point at an example card (the address has its id) or at an API row (the
   * address has hl=name). The page scrolls there and the target is outlined for a moment
   */
  private revealTarget(): void {
    const tree = this.router.parseUrl(this.router.url);
    const fragment = tree.fragment;
    const find = tree.queryParams['hl'] as string | undefined;
    const root = this.host.nativeElement;
    let target: HTMLElement | null = null;
    if (fragment) target = root.querySelector<HTMLElement>(`[id="${fragment}"]`);
    else if (find) {
      const rows = Array.from(
        root.querySelectorAll<HTMLElement>('.api-reference-section tbody tr'),
      );
      target =
        rows.find((row) => row.querySelector('code')?.textContent?.trim() === find) ??
        rows.find((row) => row.textContent?.includes(find)) ??
        null;
    }
    const scroller = this.scroller;
    if (!target || !scroller) return;
    const bar = root.querySelector<HTMLElement>('.docs-tabs-bar');
    const top =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      (bar?.offsetHeight ?? 0) -
      8;
    this.lockUntil = Date.now() + 900;
    scroller.scrollTo({ top: Math.max(0, top), behavior: this.behavior() });
    target.classList.add('doc-highlight');
    setTimeout(() => target?.classList.remove('doc-highlight'), 2600);
  }

  private watchPage(): void {
    this.prepareSidebar();
    this.collect();
    setTimeout(() => this.revealTarget(), 350);
    const content = this.host.nativeElement.querySelector('.docs-content');
    if (content) {
      this.mutations = new MutationObserver(() => this.collect());
      this.mutations.observe(content, { childList: true });
    }
  }

  /** The scrolling element changes when the sidebar shows or hides, so it is looked up again */
  private attachScroller(): void {
    const scroller = this.host.nativeElement.querySelector<HTMLElement>('.docs-main');
    if (scroller === this.scroller) return;
    this.scroller?.removeEventListener('scroll', this.onScroll);
    this.scroller = scroller;
    this.scroller?.addEventListener('scroll', this.onScroll, { passive: true });
    this.watchResize();
  }

  /** Examples, each example card title, then the API table. The cards are read from the page */
  private collect(): void {
    this.attachScroller();
    const root = this.host.nativeElement;
    const found: DocSection[] = [];
    for (const section of root.querySelectorAll<HTMLElement>('[data-doc-section]')) {
      const label = section.dataset['docSection'] ?? '';
      section.id = section.id || 'section-' + this.slug(label);
      found.push({ label, element: section });
    }
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-doc-title]'));
    if (cards.length) {
      found.push({ label: 'Examples', element: cards[0] });
      for (const card of cards) {
        card.id = card.id || 'example-' + this.slug(card.dataset['docTitle'] ?? '');
        found.push({ label: card.dataset['docTitle'] ?? '', element: card });
      }
    }
    found.sort((a, b) => {
      if (a.element === b.element) return 0;
      const position = a.element.compareDocumentPosition(b.element);
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      return 0;
    });
    const reference = root.querySelector<HTMLElement>('.component-reference-section');
    if (reference?.querySelector('[reference-slot]')) {
      found.push({ label: 'Component Reference', element: reference });
    }
    const api = root.querySelector<HTMLElement>('.api-reference-section');
    if (api) found.push({ label: 'API Reference', element: api });
    this.sections.set(found);
    this.tabLabels.set(found.map((section) => section.label));
    this.followScroll();
  }

  private slug(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private followScroll(): void {
    if (Date.now() < this.lockUntil) return;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const scroller = this.scroller;
      const sections = this.sections();
      if (!scroller || !sections.length) return;
      const bar = this.host.nativeElement.querySelector<HTMLElement>('.docs-tabs-bar');
      const line = scroller.getBoundingClientRect().top + (bar?.offsetHeight ?? 0) + 24;
      let index = 0;
      // The Examples tab and the first card share a position, so the first card starts the count
      sections.forEach((section, i) => {
        if (i > 0 && section.element.getBoundingClientRect().top <= line) index = i;
      });
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
      if (atEnd && sections.length > 1) index = sections.length - 1;
      if (index !== this.activeIndex()) {
        this.activeIndex.set(index);
        const element = sections[index]?.element;
        if (element && index > 0) this.writeFragment(element);
      }
    });
  }
}
