import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { ThemeProviderScopedExample } from './examples/scoped/theme-provider-scoped.example';
import { ThemeProviderModeExample } from './examples/mode/theme-provider-mode.example';
import { ThemeProviderNestedExample } from './examples/nested/theme-provider-nested.example';

const scopedHtml = getDocsContent('projects/documentation/src/app/pages/theme-provider/examples/scoped/theme-provider-scoped.example.html');
const scopedTs = getDocsContent('projects/documentation/src/app/pages/theme-provider/examples/scoped/theme-provider-scoped.example.ts');

const modeHtml = getDocsContent('projects/documentation/src/app/pages/theme-provider/examples/mode/theme-provider-mode.example.html');
const modeTs = getDocsContent('projects/documentation/src/app/pages/theme-provider/examples/mode/theme-provider-mode.example.ts');

const nestedHtml = getDocsContent('projects/documentation/src/app/pages/theme-provider/examples/nested/theme-provider-nested.example.html');
const nestedTs = getDocsContent('projects/documentation/src/app/pages/theme-provider/examples/nested/theme-provider-nested.example.ts');

@Component({
  imports: [CommonModule, DocsLayoutComponent, DocExampleComponent, DocNoteComponent, ThemeProviderScopedExample, ThemeProviderModeExample, ThemeProviderNestedExample],
  templateUrl: './theme-provider.page.html',
  selector: 'app-theme-provider-page',
  standalone: true,
})
export class ThemeProviderDocPage {
  protected scopedHtml = scopedHtml;
  protected scopedTs = scopedTs;

  protected modeHtml = modeHtml;
  protected modeTs = modeTs;

  protected nestedHtml = nestedHtml;
  protected nestedTs = nestedTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'mode',
      type: '\'light\' | \'dark\' | undefined',
      defaultValue: 'undefined',
      description: 'Light or dark. A provider inside another provider follows the parent unless it sets its own mode. A top level provider falls back to light.',
    },
    {
      name: 'componentConfig',
      type: 'DasarComponentConfig',
      defaultValue: 'undefined',
      description: 'Default input values for the components inside, for example components.alert.closeable.',
    },
    {
      name: 'tokenConfig',
      type: 'DasarThemeConfig[\'tokens\']',
      defaultValue: 'undefined',
      description: 'Design tokens for the components inside, set per mode through tokens.light and tokens.dark.',
    },
    {
      name: 'colorConfig',
      type: 'DasarThemeConfig[\'colors\']',
      defaultValue: 'undefined',
      description: 'Color palette overrides for the components inside.',
    },
    {
      name: 'wrapper-class',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Class applied to the wrapper element.',
    },
    {
      name: 'wrapper-style',
      type: 'object',
      defaultValue: 'null',
      description: 'Inline style for the wrapper element.',
    },
    {
      name: 'DASAR_THEME_PROVIDER',
      type: 'InjectionToken',
      defaultValue: '-',
      description: 'Components inside read their defaults through this token. The closest provider wins, and values from a provider beat those from DasarThemeService.',
    },
  ];
}
