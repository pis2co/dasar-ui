import { docsVersion } from './docs-version.generated';
import {
  DasarThemeProviderComponent,
  DasarThemeService,
  DasarBreakpointService,
  DasarButtonComponent,
  DasarCardComponent,
  DasarChipComponent,
  DasarDrawerComponent,
  DasarIconComponent,
  DasarToastComponent,
  DASAR_TOAST_NAVIGATOR,
} from 'dasar-ui';
import { Component, computed, effect, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DocCustomizeService } from './services/doc-customize.service';
import { DocCustomizeModalComponent } from './components/doc-customize-modal.component';
import { DasarUiLogoComponent } from './components/dasar-ui-logo.component';
import { DocNavComponent } from './layouts/doc-navigation';
import { DocSearchComponent } from './search/doc-search.component';
import { DocSearchService } from './search/doc-search.service';

interface HeaderAction {
  key: 'changelog' | 'github' | 'npm' | 'customize' | 'theme' | 'design';
  label: string;
  icon: string;
  variant: 'primary' | 'secondary' | 'danger';
  appearance: 'solid' | 'outline';
  textOnDesktop?: boolean;
}

@Component({
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    DasarThemeProviderComponent,
    DasarButtonComponent,
    DasarCardComponent,
    DasarChipComponent,
    DasarDrawerComponent,
    DasarIconComponent,
    DasarToastComponent,
    DocCustomizeModalComponent,
    DasarUiLogoComponent,
    DocNavComponent,
    DocSearchComponent,
  ],
  providers: [
    {
      provide: DASAR_TOAST_NAVIGATOR,
      useFactory: () => {
        const router = inject(Router);
        return (to: string) => void router.navigateByUrl(to);
      },
    },
  ],
  templateUrl: './app.html',
  selector: 'app-root',
})
export class App {
  protected readonly customize = inject(DocCustomizeService);
  protected readonly search = inject(DocSearchService);
  private readonly theme = inject(DasarThemeService);
  private readonly breakpoint = inject(DasarBreakpointService);
  protected readonly customizeOpen = signal(false);
  protected readonly menuOpen = signal(false);
  // The page list opens from the top bar below 768px, where the sidebar is hidden
  protected readonly pagesOpen = signal(false);
  protected readonly logoVariant = computed(() =>
    this.customize.mode() === 'dark' ? 'horizontal-dark' : 'horizontal-light',
  );
  protected readonly actions = computed<HeaderAction[]>(() => [
    {
      key: 'changelog',
      label: 'Changelog',
      icon: 'history',
      variant: 'secondary',
      appearance: 'outline',
      textOnDesktop: true,
    },
    {
      key: 'github',
      label: 'GitHub',
      icon: 'brand-github',
      variant: 'secondary',
      appearance: 'outline',
    },
    { key: 'npm', label: 'npm', icon: 'brand-npm', variant: 'danger', appearance: 'outline' },
    {
      key: 'customize',
      label: 'Customize',
      icon: 'pencil',
      variant: 'secondary',
      appearance: 'outline',
    },
    {
      key: 'design',
      label: this.theme.newDesign() ? 'New design on: turn off' : 'New design off: turn on',
      icon: this.theme.newDesign() ? 'wand' : 'wand-off',
      variant: this.theme.newDesign() ? 'primary' : 'secondary',
      appearance: this.theme.newDesign() ? 'solid' : 'outline',
    },
    {
      key: 'theme',
      label: this.customize.mode() === 'light' ? 'Dark mode' : 'Light mode',
      icon: this.customize.mode() === 'light' ? 'moon' : 'sun',
      variant: 'primary',
      appearance: 'solid',
    },
  ]);
  protected readonly version: string = docsVersion;
  protected readonly latestVersion = signal<string | null>(null);

  constructor() {
    // Ctrl+K or Cmd+K opens the search anywhere, and / opens it when no field has the focus
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      document.addEventListener('keydown', (event) => {
        const target = event.target as HTMLElement | null;
        const typing =
          !!target &&
          (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          this.search.show();
        } else if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          this.search.show();
        }
      });
    }

    // The menu only exists on small screens, so close it when the window grows.
    effect(() => {
      if (!this.breakpoint.smAndDown()) {
        this.menuOpen.set(false);
        this.pagesOpen.set(false);
      }
    });

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      fetch('https://registry.npmjs.org/dasar-ui/latest')
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { version?: string } | null) => {
          if (data?.version && data.version !== this.version) {
            this.latestVersion.set(data.version);
          }
        })
        .catch(() => undefined);
    }
  }

  protected openExternal(url: string) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  protected runAction(action: HeaderAction, fromMenu = false) {
    if (action.key === 'design') {
      this.theme.setNewDesign(!this.theme.newDesign());
      return;
    }
    if (action.key === 'theme') {
      this.customize.toggleMode();
      return;
    }
    if (fromMenu) this.menuOpen.set(false);
    if (action.key === 'customize') this.customizeOpen.set(true);
    else if (action.key === 'github') this.openExternal('https://github.com/pis2co/dasar-ui');
    else if (action.key === 'npm') this.openExternal('https://www.npmjs.com/package/dasar-ui');
    else this.openExternal('https://github.com/pis2co/dasar-ui/blob/main/CHANGELOG.md');
  }
}
