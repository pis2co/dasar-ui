import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DasarTableColumn, DasarTableComponent } from 'dasar-ui';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';

import { ThemingCustomTokensExample } from './examples/custom-tokens/theming-custom-tokens.example';
import { ThemingSurfaceTokensExample } from './examples/surface-tokens/theming-surface-tokens.example';
import { ThemingComponentConfigExample } from './examples/component-config/theming-component-config.example';
import { ThemingLightDarkExample } from './examples/light-dark/theming-light-dark.example';
import { ThemingGlobalThemeExample } from './examples/global-theme/theming-global-theme.example';
import { ThemingCssOverrideExample } from './examples/css-override/theming-css-override.example';
import { DocNoteComponent } from '../../components/doc-note.component';
import { DasarAlertComponent } from 'dasar-ui';

// prettier-ignore
const customTokensHtml = getDocsContent('projects/documentation/src/app/pages/theming/examples/custom-tokens/theming-custom-tokens.example.html');
// prettier-ignore
const customTokensTs = getDocsContent('projects/documentation/src/app/pages/theming/examples/custom-tokens/theming-custom-tokens.example.ts');

// prettier-ignore
const surfaceTokensHtml = getDocsContent('projects/documentation/src/app/pages/theming/examples/surface-tokens/theming-surface-tokens.example.html');
// prettier-ignore
const surfaceTokensTs = getDocsContent('projects/documentation/src/app/pages/theming/examples/surface-tokens/theming-surface-tokens.example.ts');

// prettier-ignore
const componentConfigHtml = getDocsContent('projects/documentation/src/app/pages/theming/examples/component-config/theming-component-config.example.html');
// prettier-ignore
const componentConfigTs = getDocsContent('projects/documentation/src/app/pages/theming/examples/component-config/theming-component-config.example.ts');

// prettier-ignore
const lightDarkHtml = getDocsContent('projects/documentation/src/app/pages/theming/examples/light-dark/theming-light-dark.example.html');
// prettier-ignore
const lightDarkTs = getDocsContent('projects/documentation/src/app/pages/theming/examples/light-dark/theming-light-dark.example.ts');

// prettier-ignore
const globalThemeHtml = getDocsContent('projects/documentation/src/app/pages/theming/examples/global-theme/theming-global-theme.example.html');
// prettier-ignore
const globalThemeTs = getDocsContent('projects/documentation/src/app/pages/theming/examples/global-theme/theming-global-theme.example.ts');

// prettier-ignore
const cssOverrideHtml = getDocsContent('projects/documentation/src/app/pages/theming/examples/css-override/theming-css-override.example.html');
// prettier-ignore
const cssOverrideTs = getDocsContent('projects/documentation/src/app/pages/theming/examples/css-override/theming-css-override.example.ts');
// prettier-ignore
const cssOverrideCss = getDocsContent('projects/documentation/src/app/pages/theming/examples/css-override/theming-css-override.example.scss');

@Component({
  imports: [
    DasarAlertComponent,
    DocNoteComponent,
    CommonModule,
    DasarTableComponent,
    DocsLayoutComponent,
    DocExampleComponent,
    ThemingCustomTokensExample,
    ThemingSurfaceTokensExample,
    ThemingComponentConfigExample,
    ThemingLightDarkExample,
    ThemingGlobalThemeExample,
    ThemingCssOverrideExample,
  ],
  templateUrl: './theming.page.html',
  selector: 'app-theming-page',
  standalone: true,
})
export class ThemingDocPage {
  protected readonly startupCode = `import { ApplicationConfig } from '@angular/core';
import { provideDasarDesign } from 'dasar-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideDasarDesign()],
};`;

  protected readonly runtimeCode = `import { inject } from '@angular/core';
import { DasarThemeService } from 'dasar-ui';

// Inside a component or service
private readonly theme = inject(DasarThemeService);

enableDesign() {
  this.theme.setNewDesign(true);
}

disableDesign() {
  this.theme.setNewDesign(false);
}

isDesignEnabled() {
  return this.theme.newDesign();
}

applyTheme() {
  this.theme.setGlobalTheme({ mode: 'light', newDesign: true });
}`;

  protected readonly designConfigCode = `import { DasarThemeConfig } from 'dasar-ui';

const themeConfig: DasarThemeConfig = {
  mode: 'light',
  newDesign: true,
  tokens: {
    light: {
      design: { space16: '1rem', radius8: '0.5rem', focusRingColor: '#2563eb' },
      icon: { color: '#1b4d8e', strokeWidth: 2 },
    },
    dark: {
      design: { space16: '1rem', radius8: '0.5rem', focusRingColor: '#60a5fa' },
      icon: { color: '#93c5fd', strokeWidth: 2 },
    },
  },
};

// Inside a component with an injected DasarThemeService named theme
this.theme.setGlobalTheme(themeConfig);`;

  protected readonly providerCode = `<dasar-theme-provider
  [mode]="themeConfig.mode"
  [tokenConfig]="themeConfig.tokens"
  wrapper-class="app-theme"
  [wrapper-style]="{ padding: 'var(--dasar-ds-space-16)' }"
>
  <dasar-icon name="sun" size="md" label="Light mode" />
  <dasar-breakpoint
    breakpoint-class="app-breakpoint"
    [breakpoint-style]="{ padding: 'var(--dasar-ds-space-8)' }"
  >
    Content
  </dasar-breakpoint>
</dasar-theme-provider>`;

  protected readonly tokenColumns: DasarTableColumn[] = [
    { key: 'name', label: 'CSS variable' },
    { key: 'light', label: 'Light value' },
    { key: 'dark', label: 'Dark value' },
  ];
  protected readonly designTokens = [
    {
      name: '--dasar-ds-space-4',
      light: '0.25rem',
      dark: '0.25rem',
    },
    {
      name: '--dasar-ds-space-8',
      light: '0.5rem',
      dark: '0.5rem',
    },
    {
      name: '--dasar-ds-space-16',
      light: '1rem',
      dark: '1rem',
    },
    {
      name: '--dasar-ds-space-24',
      light: '1.5rem',
      dark: '1.5rem',
    },
    {
      name: '--dasar-ds-space-32',
      light: '2rem',
      dark: '2rem',
    },
    {
      name: '--dasar-ds-space-48',
      light: '3rem',
      dark: '3rem',
    },
    {
      name: '--dasar-ds-space-64',
      light: '4rem',
      dark: '4rem',
    },
    {
      name: '--dasar-ds-radius-0',
      light: '0',
      dark: '0',
    },
    {
      name: '--dasar-ds-radius-4',
      light: '0.25rem',
      dark: '0.25rem',
    },
    {
      name: '--dasar-ds-radius-8',
      light: '0.5rem',
      dark: '0.5rem',
    },
    {
      name: '--dasar-ds-radius-12',
      light: '0.75rem',
      dark: '0.75rem',
    },
    {
      name: '--dasar-ds-radius-16',
      light: '1rem',
      dark: '1rem',
    },
    {
      name: '--dasar-ds-radius-24',
      light: '1.5rem',
      dark: '1.5rem',
    },
    {
      name: '--dasar-ds-radius-32',
      light: '2rem',
      dark: '2rem',
    },
    {
      name: '--dasar-ds-radius-full',
      light: '9999px',
      dark: '9999px',
    },
    {
      name: '--dasar-ds-font-size-12',
      light: '0.75rem',
      dark: '0.75rem',
    },
    {
      name: '--dasar-ds-font-size-14',
      light: '0.875rem',
      dark: '0.875rem',
    },
    {
      name: '--dasar-ds-font-size-16',
      light: '1rem',
      dark: '1rem',
    },
    {
      name: '--dasar-ds-font-size-20',
      light: '1.25rem',
      dark: '1.25rem',
    },
    {
      name: '--dasar-ds-font-size-24',
      light: '1.5rem',
      dark: '1.5rem',
    },
    {
      name: '--dasar-ds-font-size-32',
      light: '2rem',
      dark: '2rem',
    },
    {
      name: '--dasar-ds-font-size-48',
      light: '3rem',
      dark: '3rem',
    },
    {
      name: '--dasar-ds-line-height-12',
      light: '1.125rem',
      dark: '1.125rem',
    },
    {
      name: '--dasar-ds-line-height-14',
      light: '1.25rem',
      dark: '1.25rem',
    },
    {
      name: '--dasar-ds-line-height-16',
      light: '1.5rem',
      dark: '1.5rem',
    },
    {
      name: '--dasar-ds-line-height-20',
      light: '1.75rem',
      dark: '1.75rem',
    },
    {
      name: '--dasar-ds-line-height-24',
      light: '2rem',
      dark: '2rem',
    },
    {
      name: '--dasar-ds-line-height-32',
      light: '2.5rem',
      dark: '2.5rem',
    },
    {
      name: '--dasar-ds-line-height-48',
      light: '3.5rem',
      dark: '3.5rem',
    },
    {
      name: '--dasar-ds-duration-150',
      light: '150ms',
      dark: '150ms',
    },
    {
      name: '--dasar-ds-duration-250',
      light: '250ms',
      dark: '250ms',
    },
    {
      name: '--dasar-ds-easing',
      light: 'cubic-bezier(0.2, 0, 0, 1)',
      dark: 'cubic-bezier(0.2, 0, 0, 1)',
    },
    {
      name: '--dasar-ds-target-min',
      light: 'max(2.1875rem, 35px)',
      dark: 'max(2.1875rem, 35px)',
    },
    {
      name: '--dasar-ds-focus-ring-width',
      light: '2px',
      dark: '2px',
    },
    {
      name: '--dasar-ds-focus-ring-offset',
      light: '2px',
      dark: '2px',
    },
    {
      name: '--dasar-ds-elevation-1',
      light: '0 1px 3px rgb(17 24 39 / 0.12)',
      dark: '0 1px 3px rgb(0 0 0 / 0.4)',
    },
    {
      name: '--dasar-ds-elevation-2',
      light: '0 4px 8px -2px rgb(17 24 39 / 0.14)',
      dark: '0 4px 8px -2px rgb(0 0 0 / 0.5)',
    },
    {
      name: '--dasar-ds-elevation-3',
      light: '0 12px 28px -6px rgb(17 24 39 / 0.2)',
      dark: '0 12px 28px -6px rgb(0 0 0 / 0.6)',
    },
    {
      name: '--dasar-ds-focus-ring-color',
      light: '#2563eb',
      dark: '#60a5fa',
    },
    {
      name: '--dasar-ds-text-secondary-color',
      light: '#4b5563',
      dark: '#d1d5db',
    },
    {
      name: '--dasar-ds-text-primary-accent-color',
      light: '#1b4d8e',
      dark: '#93c5fd',
    },
    {
      name: '--dasar-ds-text-success-color',
      light: '#047857',
      dark: '#34d399',
    },
    {
      name: '--dasar-ds-text-danger-color',
      light: '#b91c1c',
      dark: '#fca5a5',
    },
    {
      name: '--dasar-ds-text-warning-color',
      light: '#b45309',
      dark: '#fbbf24',
    },
    {
      name: '--dasar-ds-control-border-color',
      light: '#6b7280',
      dark: '#9ca3af',
    },
  ];

  protected readonly actionColumns: DasarTableColumn[] = [
    { key: 'part', label: 'Component and part' },
    { key: 'value', label: 'Design value' },
  ];
  protected readonly actionDesignValues = [
    { part: 'button and toggle, height', value: '24, 32, 40, 48 and 56px for xs to xl' },
    { part: 'button and toggle, inline padding', value: '8, 8, 16, 16 and 24px for xs to xl' },
    { part: 'button and toggle, gap', value: '4px at xs and sm, 8px at md to xl' },
    {
      part: 'button and toggle, text',
      value: '12, 14, 14, 16 and 20px with the matching line height',
    },
    {
      part: 'button and toggle, corner',
      value: '0, 4, 4, 8, 12, 16 and full for none to full, so the default md is 8px',
    },
    {
      part: 'button and toggle, motion and shadow',
      value: '150ms with the shared easing, elevation 2 elevated and elevation 1 pressed',
    },
    {
      part: 'button and toggle, focus ring',
      value: 'width, offset and colour from the design focus ring tokens, on every variant',
    },
    {
      part: 'button and toggle, hit target',
      value: '35px minimum from --dasar-ds-target-min, with a per component override',
    },
    {
      part: 'button group, gap and corners',
      value:
        '8px detached gap, inner corners 0, outer corner from the design corner of its radius name',
    },
    {
      part: 'chip, inner content and remove control',
      value:
        '4px inner gap, remove control 4px from the end edge, 150ms hover, 2px ring at 2px offset',
    },
    {
      part: 'menu, panel and items',
      value:
        '4px panel padding, elevation 2 panel and elevation 3 elevated, 8px item gap, 4px divider margin, item corner at half the panel corner with matching curves on the outer corners, item minimum height equal to the button height',
    },
    {
      part: 'menu, motion and focus',
      value: '150ms panel animation and item transition, 2px item ring at 2px offset',
    },
    {
      part: 'ripple, effect',
      value: '250ms expansion with the shared easing, colour unchanged at --dasar-ripple-color',
    },
  ];

  protected readonly iconColumns: DasarTableColumn[] = [
    { key: 'size', label: 'Size' },
    { key: 'off', label: 'Design off, width × height in px' },
    { key: 'on', label: 'Design on, width × height in px' },
  ];
  protected readonly iconSizes = [
    { size: 'none, full', off: '16 × 12', on: '16 × 16' },
    { size: 'xs', off: '16 × 12', on: '12 × 12' },
    { size: 'sm', off: '16 × 12', on: '16 × 16' },
    { size: 'md', off: '24 × 20', on: '20 × 20' },
    { size: 'lg', off: '32 × 28', on: '24 × 24' },
    { size: 'xl', off: '40 × 36', on: '32 × 32' },
    { size: 'number n', off: 'n × (n − 4)', on: 'n × n' },
  ];
  protected customTokensHtml = customTokensHtml;
  protected customTokensTs = customTokensTs;

  protected surfaceTokensHtml = surfaceTokensHtml;
  protected surfaceTokensTs = surfaceTokensTs;

  protected componentConfigHtml = componentConfigHtml;
  protected componentConfigTs = componentConfigTs;

  protected lightDarkHtml = lightDarkHtml;
  protected lightDarkTs = lightDarkTs;

  protected globalThemeHtml = globalThemeHtml;
  protected globalThemeTs = globalThemeTs;

  protected cssOverrideHtml = cssOverrideHtml;
  protected cssOverrideTs = cssOverrideTs;
  protected cssOverrideCss = cssOverrideCss as unknown as string;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'CSS variables',
      type: 'layer 1',
      defaultValue: '-',
      description:
        'Lowest level. Every component reads var(--<component>-*) with a fallback. Override them in plain CSS, optionally scoped to a wrapper class. Full list on the CSS Variables page.',
    },
    {
      name: 'theme tokens',
      type: 'layer 2',
      defaultValue: '-',
      description:
        'Middle level. Token keys map to CSS variables through the *Map objects (for example listMap). Set them per mode with tokens.light / tokens.dark in setGlobalTheme or [tokenConfig]. Full list on the Theme Tokens page.',
    },
    {
      name: 'component config',
      type: 'layer 3',
      defaultValue: '-',
      description:
        'Highest level. Defaults for inputs such as size, appearance or bordered, set with components in setGlobalTheme or [componentConfig]. Explicit inputs on a component always win. Full list on the Component Config page.',
    },
    {
      name: '[tokenConfig]',
      type: "DasarThemeConfig['tokens']",
      defaultValue: '-',
      description:
        'On dasar-theme-provider. Scoped tokens: { light: { button: { ... } }, dark: { ... } }.',
    },
    {
      name: '[componentConfig]',
      type: 'DasarComponentConfig',
      defaultValue: '-',
      description:
        'On dasar-theme-provider. Scoped defaults: { button: { appearance: "outline" } }.',
    },
    {
      name: '[mode]',
      type: "'light' | 'dark'",
      defaultValue: "'light', or the parent provider's mode",
      description:
        'On dasar-theme-provider. Picks the light or dark token set and sets data-theme. A provider inside another provider follows its parent unless it sets its own mode.',
    },
    {
      name: 'setGlobalTheme',
      type: 'DasarThemeService method',
      defaultValue: '-',
      description:
        'Global theming: setGlobalTheme({ mode, colors, components, tokens }, targetElement?). Writes variables onto document.documentElement by default.',
    },
  ];
}
