import { docsVersion } from '../../docs-version.generated';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DasarAlertComponent, DasarButtonComponent, DasarIconComponent } from 'dasar-ui';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { DOC_NAVIGATION } from '../../layouts/doc-navigation';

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
  {
    icon: 'wand',
    title: 'New design, opt in',
    text: 'One setting turns on the new look for the whole app. Off keeps 3.x as it is.',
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
    DasarIconComponent,
    DocsLayoutComponent,
  ],
  template: `<docs-layout title="Introduction" description="What dasar-ui is and where to go next.">
    <section class="hero">
      <p class="hero-eyebrow">Angular UI component library</p>
      <h2 class="hero-title">Build consistent Angular interfaces with Dasar UI</h2>
      <p class="hero-text">
        Standalone, SSR safe and themeable, with light and dark mode. Based on the danarakca design
        system.
      </p>
      <div class="hero-actions">
        <dasar-button routerLink="/getting-started" size="lg">
          Get started
          <dasar-icon name="arrow-right" />
        </dasar-button>
        <dasar-button routerLink="/installation" size="lg" appearance="outline" variant="secondary">
          Installation
        </dasar-button>
        <dasar-button
          size="lg"
          appearance="outline"
          variant="secondary"
          (click)="open('https://github.com/pis2co/dasar-ui')"
        >
          <dasar-icon name="brand-github" />
          GitHub
        </dasar-button>
      </div>
      <ul class="hero-badges" aria-label="Facts">
        <li>v{{ version }}</li>
        <li>Angular 22</li>
        <li>Standalone</li>
        <li>SSR safe</li>
        <li>Light and dark</li>
      </ul>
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
            <span class="feature-icon" aria-hidden="true">
              <dasar-icon [name]="feature.icon" />
            </span>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-text">{{ feature.text }}</p>
          </li>
        }
      </ul>
    </section>

    <section aria-labelledby="intro-quick">
      <h2 id="intro-quick" class="section-title">Quick start</h2>
      <div class="quick">
        <div class="quick-step">
          <span class="quick-label">1. Install</span>
          <pre class="quick-code"><code>npm i dasar-ui</code></pre>
        </div>
        <div class="quick-step">
          <span class="quick-label">2. Import a component</span>
          <pre class="quick-code"><code>{{ quickStart }}</code></pre>
        </div>
      </div>
    </section>

    <section aria-labelledby="intro-guides">
      <h2 id="intro-guides" class="section-title">Read the guides</h2>
      <div class="cards">
        @for (guide of guides; track guide.route) {
          <a class="card" [routerLink]="guide.route">
            <span class="card-text">
              <span class="card-label">{{ guide.label }}</span>
              <span class="card-note">{{ guide.note }}</span>
            </span>
            <dasar-icon name="arrow-right" />
          </a>
        }
      </div>
    </section>

    <section aria-labelledby="intro-components">
      <h2 id="intro-components" class="section-title">Components</h2>
      @for (group of components; track group.title) {
        <h3 class="group-title">{{ group.title }}</h3>
        <ul class="pills">
          @for (item of group.items; track item.route) {
            <li>
              <a class="pill" [routerLink]="item.route">{{ item.label }}</a>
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
  </docs-layout>`,
  styles: [
    `
      /* The page host stays inline, as on every docs page, so the layout can fill the screen
         height and scroll inside */
      .hero {
        padding: var(--dasar-space-8) var(--dasar-space-6);
        margin-bottom: var(--dasar-space-6);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-lg);
        background:
          radial-gradient(
            circle at 85% 0%,
            var(--dasar-theme-primary-surface-color),
            transparent 55%
          ),
          var(--dasar-theme-bg-surface-color);
      }
      .hero-eyebrow {
        margin: 0 0 var(--dasar-space-base);
        font-size: var(--dasar-font-size-sm);
        font-weight: var(--dasar-font-weight-semibold);
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--dasar-theme-primary-color);
      }
      .hero-title {
        max-width: 22ch;
        margin: 0 0 var(--dasar-space-3);
        font-size: clamp(1.75rem, 4vw, 2.75rem);
        line-height: 1.15;
        font-family: var(--dasar-font-hero);
      }
      .hero-text {
        max-width: 60ch;
        margin: 0 0 var(--dasar-space-6);
        font-size: var(--dasar-font-size-lg);
        line-height: 1.6;
        color: var(--dasar-theme-text-secondary-color);
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dasar-space-3);
        margin-bottom: var(--dasar-space-6);
      }
      .hero-badges {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dasar-space-base);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .hero-badges li {
        padding: 2px var(--dasar-space-3);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-full);
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      dasar-alert {
        display: block;
        margin-bottom: var(--dasar-space-6);
      }
      .section-title {
        margin: var(--dasar-space-8) 0 var(--dasar-space-4);
        font-size: var(--dasar-font-size-xl);
      }
      .features {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
        gap: var(--dasar-space-4);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .feature {
        padding: var(--dasar-space-4);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-bg-surface-color);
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
        grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
        gap: var(--dasar-space-4);
      }
      .quick-step {
        min-width: 0;
      }
      .quick-label {
        display: block;
        margin-bottom: var(--dasar-space-base);
        font-weight: var(--dasar-font-weight-semibold);
      }
      .quick-code {
        margin: 0;
        padding: var(--dasar-space-4);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-bg-hover-color);
        overflow: auto;
        font-size: var(--dasar-font-size-sm);
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
        gap: var(--dasar-space-3);
      }
      .card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dasar-space-3);
        min-height: 4rem;
        padding: var(--dasar-space-3) var(--dasar-space-4);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-md);
        background: var(--dasar-theme-bg-surface-color);
        color: var(--dasar-theme-text-primary-color);
        text-decoration: none;
      }
      .card:hover,
      .card:focus-visible {
        border-color: var(--dasar-theme-primary-color);
        background: var(--dasar-theme-primary-surface-color);
        color: var(--dasar-theme-primary-color);
        outline: none;
      }
      .card-text {
        display: flex;
        flex-direction: column;
      }
      .card-label {
        font-weight: var(--dasar-font-weight-semibold);
      }
      .card-note {
        font-size: var(--dasar-font-size-sm);
        color: var(--dasar-theme-text-secondary-color);
      }
      .group-title {
        margin: var(--dasar-space-4) 0 var(--dasar-space-base);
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
      .pill {
        display: inline-flex;
        align-items: center;
        min-height: 2.75rem;
        padding: 0 var(--dasar-space-4);
        border: 1px solid var(--dasar-theme-border-strong-color);
        border-radius: var(--dasar-radius-full);
        color: var(--dasar-theme-text-primary-color);
        text-decoration: none;
      }
      .pill:hover,
      .pill:focus-visible {
        border-color: var(--dasar-theme-primary-color);
        background: var(--dasar-theme-primary-surface-color);
        color: var(--dasar-theme-primary-color);
        outline: none;
      }
      .people {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dasar-space-4);
        margin: 0 0 var(--dasar-space-3);
        padding: 0;
        list-style: none;
      }
      .person {
        display: flex;
        align-items: center;
        gap: var(--dasar-space-3);
        padding: var(--dasar-space-3) var(--dasar-space-4);
        border: 1px solid var(--dasar-theme-border-subtle-color);
        border-radius: var(--dasar-radius-md);
        color: inherit;
        text-decoration: none;
      }
      .person:hover {
        border-color: var(--dasar-theme-primary-color);
      }
      .avatar {
        border-radius: var(--dasar-radius-full);
      }
      .person-text {
        display: flex;
        flex-direction: column;
      }
      .person-name {
        font-weight: var(--dasar-font-weight-semibold);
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
