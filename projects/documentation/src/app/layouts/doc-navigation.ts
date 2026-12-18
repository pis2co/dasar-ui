import { DasarListComponent } from 'dasar-ui';
import { NavigationEnd, Router } from '@angular/router';
import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Injectable,
  Output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

export interface DocNavItem {
  label: string;
  route: string;
  exact?: boolean;
}

export interface DocNavGroup {
  title: string;
  items: DocNavItem[];
}

export const DOC_NAVIGATION: DocNavGroup[] = [
  {
    title: 'Getting Started',
    items: [
      { label: 'Introduction', route: '/introduction' },
      { label: 'Installation', route: '/installation' },
      { label: 'Getting Started', route: '/getting-started' },
      { label: 'Changelog', route: '/changelog' },
    ],
  },
  {
    title: 'Theming',
    items: [
      { label: 'Overview', route: '/theming', exact: true },
      { label: 'Theme Tokens', route: '/theming/tokens' },
      { label: 'CSS Variables', route: '/theming/css-variables' },
      { label: 'Component Config', route: '/theming/component-config' },
      { label: 'Theme Provider', route: '/components/theme-provider' },
    ],
  },
  {
    title: 'Basic',
    items: [
      { label: 'Button', route: '/components/button' },
      { label: 'Ripple', route: '/components/ripple' },
      { label: 'Button Group', route: '/components/button-group' },
      { label: 'Toggle', route: '/components/toggle' },
      { label: 'Icon', route: '/components/icon' },
      { label: 'Chip', route: '/components/chip' },
      { label: 'Divider', route: '/components/divider' },
      { label: 'Alert', route: '/components/alert' },
      { label: 'Card', route: '/components/card' },
      { label: 'Summary Card', route: '/components/summary-card' },
      { label: 'Placeholder', route: '/components/placeholder' },
      { label: 'Ellipsis', route: '/components/ellipsis' },
      { label: 'Modal', route: '/components/modal' },
      { label: 'Drawer', route: '/components/drawer' },
      { label: 'Overlay', route: '/components/overlay' },
      { label: 'Tree', route: '/components/tree' },
      { label: 'Split', route: '/components/split' },
      { label: 'Tooltip', route: '/components/tooltip' },
      { label: 'Menu', route: '/components/menu' },
      { label: 'Tabs', route: '/components/tabs' },
      { label: 'List', route: '/components/list' },
      { label: 'Pagination', route: '/components/pagination' },
    ],
  },
  {
    title: 'API',
    items: [
      { label: 'Breakpoint', route: '/components/breakpoint' },
      { label: 'Toast', route: '/components/toast' },
    ],
  },
  {
    title: 'Date',
    items: [
      { label: 'Calendar', route: '/components/calendar' },
      { label: 'Datepicker', route: '/components/datepicker' },
    ],
  },
  {
    title: 'Input',
    items: [
      { label: 'Input', route: '/components/input' },
      { label: 'Textarea', route: '/components/textarea' },
      { label: 'Number Input', route: '/components/number-input' },
      { label: 'Pin', route: '/components/pin' },
      { label: 'Slider', route: '/components/slider' },
      { label: 'Checkbox', route: '/components/checkbox' },
      { label: 'Checkbox Group', route: '/components/checkbox-group' },
      { label: 'Radio', route: '/components/radio' },
      { label: 'Radio Group', route: '/components/radio-group' },
      { label: 'Switch', route: '/components/switch' },
      { label: 'Skeleton', route: '/components/skeleton' },

      { label: 'Select', route: '/components/select' },
    ],
  },
  {
    title: 'Data',
    items: [
      { label: 'Table', route: '/components/table' },
      { label: 'Models', route: '/data/models' },
    ],
  },
];

export const DOC_SIDEBAR_DEFAULT = 220;
export const DOC_SIDEBAR_MIN = 160;
export const DOC_SIDEBAR_MAX = 400;
const STORAGE_KEY = 'dasar-docs-sidebar-width';

/** The sidebar width. Every page draws its own layout, so the width is saved and read again */
@Injectable({ providedIn: 'root' })
export class DocsSidebarService {
  readonly width = signal(this.read());

  set(px: number): void {
    const width = this.clamp(px);
    this.width.set(width);
    try {
      localStorage.setItem(STORAGE_KEY, String(width));
    } catch {
      // A browser that blocks storage still resizes, it only forgets the width
    }
  }

  reset(): void {
    this.set(DOC_SIDEBAR_DEFAULT);
  }

  private clamp(px: number): number {
    return Math.round(Math.min(DOC_SIDEBAR_MAX, Math.max(DOC_SIDEBAR_MIN, px)));
  }

  private read(): number {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      return saved ? this.clamp(saved) : DOC_SIDEBAR_DEFAULT;
    } catch {
      return DOC_SIDEBAR_DEFAULT;
    }
  }
}

/** The page list. It sits in the sidebar, and in the drawer on narrow screens */
@Component({
  imports: [DasarListComponent],
  selector: 'doc-nav',
  standalone: true,
  template: `
    <nav class="docs-nav">
      @for (group of navigation; track group.title) {
        <dasar-list
          class="nav-group"
          selectable
          hoverable
          radius="none"
          [value]="activeRoute()"
          (onItemClick)="onNavigate($event.value)"
        >
          <div header-slot class="nav-group-title">{{ group.title }}</div>
          @for (item of group.items; track item.label) {
            <dasar-list-item [value]="item.route">{{ item.label }}</dasar-list-item>
          }
        </dasar-list>
      }
    </nav>
  `,
  styles: [
    `
      :host {
        --dasar-list-background: transparent;
        --dasar-list-header-padding: 0;
        --dasar-list-header-border: transparent;
        --dasar-list-header-background: transparent;
        display: block;
      }
      .nav-group-title {
        padding: var(--dasar-space-base) var(--dasar-space-3) var(--dasar-space-base);
        font-weight: var(--dasar-font-weight-semibold);
        font-size: var(--dasar-font-size-xs);
        text-transform: uppercase;
      }
    `,
  ],
})
export class DocNavComponent {
  /** Emits after a page was chosen, so a drawer can close */
  @Output() navigated = new EventEmitter<void>();

  private readonly router = inject(Router);
  protected readonly navigation = DOC_NAVIGATION;
  protected readonly activeRoute = signal('');

  constructor() {
    this.activeRoute.set(this.resolveActiveRoute(this.router.url));
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((event) => this.activeRoute.set(this.resolveActiveRoute(event.urlAfterRedirects)));
  }

  protected onNavigate(route: string): void {
    this.navigated.emit();
    if (this.router.url.split(/[?#]/)[0] === route) return;
    this.router.navigateByUrl(route);
  }

  private resolveActiveRoute(url: string): string {
    const path = url.split(/[?#]/)[0];
    const items = this.navigation.flatMap((group) => group.items);
    const exact = items.find((item) => item.route === path);
    if (exact) return exact.route;
    const prefixed = items
      .filter((item) => !item.exact && path.startsWith(`${item.route}/`))
      .sort((x, y) => y.route.length - x.route.length);
    return prefixed[0]?.route ?? '';
  }
}
