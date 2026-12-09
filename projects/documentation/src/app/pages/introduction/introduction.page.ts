import {
  DasarAlertComponent,
  DasarButtonComponent,
  DasarChipComponent,
  DasarCardComponent,
  DasarIconComponent,
  DasarSwitchComponent,
  DasarThemeProviderComponent,
} from 'dasar-ui';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { DOC_NAVIGATION } from '../../layouts/doc-navigation';
import { docsVersion } from '../../docs-version.generated';
import { RouterLink } from '@angular/router';
import { Component } from '@angular/core';

interface Feature {
  icon: string;
  title: string;
  text: string;
}

const FEATURES: Feature[] = [
  {
    icon: 'puzzle',
    title: 'Standalone components',
    text: 'Import only what you use. No NgModule setup.',
  },
  {
    icon: 'palette',
    title: 'Three theming layers',
    text: 'CSS variables, theme tokens and component config, with a fixed order of precedence.',
  },
  {
    icon: 'moon',
    title: 'Light and dark mode',
    text: 'Switch with data-theme="dark", or with the theme provider.',
  },
  {
    icon: 'server',
    title: 'SSR safe',
    text: 'The components and this documentation app render on the server.',
  },
  {
    icon: 'ruler-2',
    title: 'Design tokens',
    text: 'Colors, type, spacing and radius, and per component styles.',
  },
];

const GUIDES = [
  { label: 'Installation', note: 'Requirements, install and styles', route: '/installation' },
  { label: 'Getting started', note: 'Render a component and add the theme', route: '/getting-started' },
  { label: 'Theming', note: 'Tokens, CSS variables and config', route: '/theming' },
  { label: 'Changelog', note: 'What changed in each release', route: '/changelog' },
];

const PEOPLE = [
  { name: 'pis2co', role: 'Organization and maintainer', url: 'https://github.com/pis2co' },
  { name: 'dxxta', role: 'Author and maintainer', url: 'https://github.com/dxxta' },
];

const COMPONENTS = DOC_NAVIGATION.filter((group) =>
  ['Basic', 'API', 'Date', 'Input', 'Data'].includes(group.title),
).map((group) => ({ title: group.title, items: group.items }));

@Component({
  imports: [
    RouterLink,
    DasarAlertComponent,
    DasarButtonComponent,
    DasarChipComponent,
    DasarCardComponent,
    DasarIconComponent,
    DasarSwitchComponent,
    DasarThemeProviderComponent,
    DocsLayoutComponent,
  ],
  template: `<docs-layout>
    <div class="intro-shell">
      <div class="intro-grid">
        <div class="intro-main">
          <section class="hero">
            <div class="hero-copy">
              <p class="hero-eyebrow">
                <dasar-chip static size="sm" appearance="subtle" variant="primary"
                  >dasar-ui v{{ version }}</dasar-chip
                >
              </p>
              <h2 class="hero-title">Angular components based on Danarakca Design System</h2>
              <p class="hero-text">
                Standalone, SSR safe Angular components with light and dark mode. Based on Danarakca design system but you can override it. Start from tokens for the whole app, to component config for defaults and inputs on a single instance.
              </p>
              <div class="hero-actions">
                <dasar-button routerLink="/getting-started" size="lg" full-width>
                  Get started
                  <dasar-icon name="arrow-right" />
                </dasar-button>
                <dasar-button routerLink="/installation" size="lg" appearance="outline" variant="secondary" full-width>
                  Installation
                </dasar-button>
                <dasar-button
                  size="lg"
                  full-width
                  appearance="outline"
                  variant="secondary"
                  (click)="open('https://github.com/pis2co/dasar-ui')"
                >
                  <dasar-icon name="brand-github" />
                  GitHub
                </dasar-button>
              </div>
            </div>
          </section>

          <dasar-alert variant="primary" title="v3.0.0 is here">
            Several components (Button, Checkbox, Switch, Radio, Calendar/Datepicker, Pin, Slider,
            Toggle, Tooltip, Textarea) now run on
            <a href="https://ng-primitives.dev" target="_blank" rel="noopener">ng-primitives</a>
            under the hood, and Modal's API changed to a trigger + template pattern. See the
            <a routerLink="/changelog">Changelog</a> for the full breaking-change details before
            upgrading.
          </dasar-alert>

          <section aria-labelledby="intro-features">
            <h2 id="intro-features" class="section-title">Why Dasar UI</h2>
            <ul class="features">
              @for (feature of features; track feature.title) {
                <li class="feature">
                  <dasar-card appearance="outline">
                    <span class="feature-icon" aria-hidden="true">
                      <dasar-icon [name]="feature.icon" />
                    </span>
                    <h3 class="feature-title">{{ feature.title }}</h3>
                    <p class="feature-text">{{ feature.text }}</p>
                  </dasar-card>
                </li>
              }
            </ul>
          </section>

          <section aria-labelledby="intro-components">
            <h2 id="intro-components" class="section-title">Components</h2>
            @for (group of components; track group.title) {
              <h3 class="group-title">{{ group.title }}</h3>
              <ul class="pills">
                @for (item of group.items; track item.route) {
                  <li>
                    <dasar-button
                      [routerLink]="item.route"
                      appearance="outline"
                      variant="secondary"
                      >{{ item.label }}</dasar-button
                    >
                  </li>
                }
              </ul>
            }
          </section>

          <section aria-labelledby="intro-people">
            <h2 id="intro-people" class="section-title">Contributors</h2>
            <ul class="people">
              @for (person of people; track person.name) {
                <li>
                  <a class="person" [href]="person.url" target="_blank" rel="noopener noreferrer">
                    <dasar-card appearance="outline">
                      <span class="person-row">
                    <img
                      class="avatar"
                      [src]="'https://github.com/' + person.name + '.png?size=80'"
                      width="40"
                      height="40"
                      alt=""
                    />
                    <span class="person-text">
                      <span class="person-name">{{ person.name }}</span>
                      <span class="person-role">{{ person.role }}</span>
                    </span>
                      </span>
                    </dasar-card>
                  </a>
                </li>
              }
            </ul>
            <p class="people-note">
              Contributions are welcome. Open an issue or a pull request on
              <a href="https://github.com/pis2co/dasar-ui" target="_blank" rel="noopener noreferrer"
                >GitHub</a
              >, and follow the Code of Conduct.
            </p>
          </section>
        </div>
        <aside class="intro-guides" aria-labelledby="intro-guides">
          <div class="intro-guides-scroll">
            <h2 id="intro-guides" class="section-title">Read the guides</h2>
            <div class="cards">
              @for (guide of guides; track guide.route) {
                <a class="card" [routerLink]="guide.route">
                  <dasar-card appearance="outline">
                    <span class="card-row">
                      <span class="card-text">
                        <span class="card-label">{{ guide.label }}</span>
                        <span class="card-note">{{ guide.note }}</span>
                      </span>
                      <dasar-icon name="arrow-right" />
                    </span>
                  </dasar-card>
                </a>
              }
            </div>
                <dasar-theme-provider
                  class="intro-demo"
                  [componentConfig]="{ button: { appearance: 'outline', radius: 'full' } }"
                  [wrapper-style]="{ height: 'auto', background: 'var(--dasar-theme-bg-surface-color)' }"
                >
                  <dasar-card appearance="outline">
                    <div class="hero-demo-content">
                      <h3 class="hero-demo-title">Try a scoped theme</h3>
                      <p class="hero-demo-note">
                        This provider sets outline buttons with full radius. The switch overrides this
                        button's appearance.
                      </p>
                      <dasar-switch #filledButton label="Use a solid button" />
                      <dasar-button
                        routerLink="/theming"
                        [appearance]="filledButton.value ? 'solid' : 'outline'"
                        full-width
                      >
                        Read the theming guide
                      </dasar-button>
                    </div>
                  </dasar-card>
                </dasar-theme-provider>
          </div>
        </aside>
      </div>
    </div>
  </docs-layout>`,
  styles: [
    `
      /* The page host stays inline, as on every docs page, so the layout can fill the screen
         height and scroll inside */
      .intro-shell {
        min-width: 0;
      }
      .intro-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: var(--dasar-space-3);
      }
      .intro-main {
        display: grid;
        gap: var(--dasar-space-3);
        min-width: 0;
        container: intro-main / inline-size;
      }
      .intro-guides {
        min-width: 0;
      }
      /* The scoped theme demo only shows on desktop, see the container query below */
      .intro-demo {
        display: none;
      }
      @container docs-scroll (min-width: 64rem) {
        .intro-grid {
          grid-template-columns: minmax(0, 1fr) 20rem;
          gap: var(--dasar-space-6);
        }
        .intro-guides {
          position: sticky;
          top: calc(var(--dasar-space-6) - var(--dasar-space-base));
          align-self: start;
          margin: calc(var(--dasar-space-base) * -1);
        }
        .intro-demo {
          display: block;
        }
        .intro-guides-scroll {
          /* Keep card outlines inside the scroll box and the sticky wrapper outside it */
          padding: var(--dasar-space-base);
          box-sizing: border-box;
          max-height: calc(100cqh - (var(--dasar-space-6) - var(--dasar-space-base)) * 2);
          overflow-y: auto;
        }
      }
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: center;
        gap: var(--dasar-space-6);
        min-width: 0;
        padding: var(--dasar-space-6);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-lg);
        background: var(--dasar-theme-bg-surface-color);
      }
      .hero-copy,
      .hero-demo-content {
        display: grid;
        gap: var(--dasar-space-4);
        min-width: 0;
      }
      /* The scoped theme demo lives in the sidebar, so it only shows on desktop */
      .intro-demo {
        height: auto;
        min-width: 0;
        margin-top: var(--dasar-space-4);
      }
      .hero-eyebrow {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dasar-space-3);
        margin: 0;
        font-size: var(--dasar-font-size-sm);
        font-weight: var(--dasar-font-weight-semibold);
        line-height: 1.5;
        color: var(--dasar-theme-text-primary-color);
      }
      .hero-version {
        font-weight: var(--dasar-font-weight-regular);
        color: var(--dasar-theme-text-secondary-color);
      }
      .hero-demo-title {
        margin: 0;
        font-size: var(--dasar-font-size-lg);
        color: var(--dasar-theme-text-primary-color);
      }
      .hero-demo-note {
        margin: 0;
        line-height: 1.6;
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .hero-title {
        margin: 0;
        max-width: 80%;
        font-size: clamp(1.75rem, 1.25rem + 3cqi, 2.75rem);
        line-height: 1.1;
        font-family: var(--dasar-font-hero);
        color: var(--dasar-theme-text-primary-color);
        text-wrap: balance;
        overflow-wrap: anywhere;
      }
      .hero-text {
        margin: 0;
        max-width: 80%;
        font-size: clamp(1rem, 0.95rem + 0.4cqi, 1.125rem);
        line-height: 1.6;
        color: var(--dasar-theme-text-secondary-color);
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dasar-space-3);
        width: 100%;
        padding-top: var(--dasar-space-base);
      }
      .hero-actions dasar-button {
        width: fit-content;
        max-width: 100%;
      }
      @container intro-main (max-width: 32rem) {
        .hero {
          padding: var(--dasar-space-5);
        }
        .hero-actions {
          flex-direction: column;
          align-items: stretch;
        }
        .hero-actions dasar-button {
          width: 100%;
        }
      }
      dasar-alert {
        display: block;
        margin-block: calc(var(--dasar-space-4) - var(--dasar-space-3));
      }
      .section-title {
        margin: 0 0 var(--dasar-space-base);
        font-size: var(--dasar-font-size-lg);
      }
      .features {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-auto-rows: 1fr;
        gap: var(--dasar-space-4);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      @container intro-main (min-width: 32rem) {
        .features {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @container intro-main (min-width: 48rem) {
        .features {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      .feature-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        margin-bottom: var(--dasar-space-3);
        border-radius: var(--dasar-radius-full);
        background: var(--dasar-theme-primary-surface-color);
        color: var(--dasar-theme-primary-color);
      }
      .feature-title {
        margin: 0 0 var(--dasar-space-1);
        font-size: var(--dasar-font-size-md, 1.05em);
      }
      .feature-text {
        margin: 0;
        line-height: 1.55;
        color: var(--dasar-theme-text-secondary-color);
      }
      .quick {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
        align-items: stretch;
        gap: var(--dasar-space-4);
      }
      .quick-step {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .quick-label {
        display: block;
        margin-bottom: var(--dasar-space-base);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .cards {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dasar-space-3);
      }
      .feature {
        display: grid;
        min-width: 0;
      }
      .card,
      .person {
        display: block;
        border-radius: var(--dasar-radius-md);
        color: var(--dasar-theme-text-primary-color);
        text-decoration: none;
      }
      .card,
      .person {
        display: grid;
      }
      .feature ::ng-deep .dasar-card-container,
      .card ::ng-deep .dasar-card-container,
      .person ::ng-deep .dasar-card-container {
        height: 100%;
      }
      .card:hover,
      .card:focus-visible,
      .person:hover,
      .person:focus-visible {
        outline: 2px solid var(--dasar-theme-primary-color);
        outline-offset: 2px;
      }
      .card-row,
      .person-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dasar-space-3);
      }
      .card-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        overflow-wrap: anywhere;
        text-align: start;
      }
      .card-label {
        font-weight: var(--dasar-font-weight-semibold);
      }
      .card-note {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .group-title {
        margin: var(--dasar-space-3) 0 var(--dasar-space-base);
        font-size: var(--dasar-font-size-sm);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--dasar-theme-text-secondary-color);
      }
      .pills {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dasar-space-base);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .people {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dasar-space-3);
        margin: 0 0 var(--dasar-space-base);
        padding: 0;
        list-style: none;
      }
      .avatar {
        border-radius: var(--dasar-radius-full);
      }
      .person-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        text-align: start;
      }
      .person-row {
        justify-content: flex-start;
        gap: var(--dasar-space-4);
      }
      .avatar {
        flex: 0 0 auto;
      }
      .person-name {
        font-weight: var(--dasar-font-weight-semibold);
      }
      .group-title:first-of-type {
        margin-top: 0;
      }
      .people-note {
        margin: 0;
      }
      .person-role,
      .people-note {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      a {
        color: var(--dasar-theme-primary-color);
      }
    `,
  ],
  selector: 'app-introduction-page',
  standalone: true,
})
export class IntroductionDocPage {
  protected readonly version = docsVersion;
  protected readonly features = FEATURES;
  protected readonly guides = GUIDES;
  protected readonly people = PEOPLE;
  protected readonly components = COMPONENTS;
  protected readonly quickStart = `import { DasarButtonComponent } from 'dasar-ui';

@Component({
  imports: [DasarButtonComponent],
  template: \`<dasar-button variant="primary">Save</dasar-button>\`,
})
export class App {}`;

  protected open(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
