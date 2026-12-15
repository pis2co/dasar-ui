import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { SummaryCardDefaultExample } from './examples/default/summary-card-default.example';
import { SummaryCardAccentExample } from './examples/accent/summary-card-accent.example';
import { SummaryCardNoValueExample } from './examples/no-value/summary-card-no-value.example';
import { SummaryCardLoadingExample } from './examples/loading/summary-card-loading.example';
import { SummaryCardRowExample } from './examples/row/summary-card-row.example';
import { SummaryCardAppearanceExample } from './examples/appearance/appearance.example';
import { SummaryCardSlotsExample } from './examples/slots/slots.example';

const defaultHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/default/summary-card-default.example.html');
const defaultTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/default/summary-card-default.example.ts');

const accentHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/accent/summary-card-accent.example.html');
const accentTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/accent/summary-card-accent.example.ts');

const noValueHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/no-value/summary-card-no-value.example.html');
const noValueTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/no-value/summary-card-no-value.example.ts');

const loadingHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/loading/summary-card-loading.example.html');
const loadingTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/loading/summary-card-loading.example.ts');

const rowHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/row/summary-card-row.example.html');
const rowTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/row/summary-card-row.example.ts');

const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/appearance/appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/appearance/appearance.example.ts');

const slotsHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/slots/slots.example.html');
const slotsTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/slots/slots.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    SummaryCardDefaultExample,
    SummaryCardAccentExample,
    SummaryCardNoValueExample,
    SummaryCardLoadingExample,
    SummaryCardRowExample,
    SummaryCardAppearanceExample,
    SummaryCardSlotsExample,
  ],
  templateUrl: './summary-card.page.html',
  selector: 'app-summary-card-page',
  standalone: true,
})
export class SummaryCardDocPage {
  protected defaultHtml = defaultHtml;
  protected defaultTs = defaultTs;

  protected accentHtml = accentHtml;
  protected accentTs = accentTs;

  protected noValueHtml = noValueHtml;
  protected noValueTs = noValueTs;

  protected loadingHtml = loadingHtml;
  protected loadingTs = loadingTs;

  protected rowHtml = rowHtml;
  protected rowTs = rowTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected slotsHtml = slotsHtml;
  protected slotsTs = slotsTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'title',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Title shown above the value',
    },
    {
      name: 'subtitle',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Supporting text below the title',
    },
    {
      name: 'value',
      type: 'string | number | null | undefined',
      defaultValue: 'null',
      description: 'Key figure to display, with a hyphen for null, undefined or an empty string',
    },
    {
      name: 'icon-name',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Name of the optional decorative icon',
    },
    {
      name: 'accent',
      type: 'string | null',
      defaultValue: 'null',
      description: 'Accent bar color, using the primary theme color when unset',
    },
    {
      name: 'loading',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows an animated skeleton while content loads',
    },
    {
      name: 'appearance',
      type: '\'outline\' | \'borderless\' | \'elevated\' | null',
      defaultValue: '\'outline\'',
      description: 'Card appearance, with null rendered as outline',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Removes the inner padding of the card',
    },
    {
      name: 'title-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Replaces the default title section',
    },
    {
      name: 'subtitle-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Replaces the default subtitle section',
    },
    {
      name: 'icon-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Replaces the default icon section, including when icon-name is empty',
    },
    {
      name: 'value-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Replaces the default value section',
    },
    {
      name: 'accent-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Replaces the default accent bar section',
    },
    {
      name: 'radius',
      type: 'DasarCardRadius',
      defaultValue: '\'md\'',
      description: 'Corner radius passed to the card component',
    },
    {
      name: 'container-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Classes applied to the summary card container',
    },
    {
      name: 'container-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline styles applied to the summary card container',
    },
    {
      name: 'css variables',
      type: 'CSS custom properties',
      defaultValue: '-',
      description: '--dasar-summary-card-min-height: 100px; --dasar-summary-card-gap: 8px; --dasar-summary-card-accent-column: 16px; --dasar-summary-card-accent-width: 4px; --dasar-summary-card-accent-offset: 4px; --dasar-summary-card-accent-radius: 4px; --dasar-summary-card-accent-color: var(--dasar-theme-primary-color); --dasar-summary-card-label-gap: 4px; --dasar-summary-card-label-offset: 4px; --dasar-summary-card-title-font-size: 14px; --dasar-summary-card-subtitle-font-size: 12px; --dasar-summary-card-icon-color: var(--dasar-theme-border-strong-color); --dasar-summary-card-icon-color-dark: #fff; --dasar-summary-card-value-color: var(--dasar-theme-primary-color); --dasar-summary-card-value-font-size: 36px',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeSummaryCard',
      defaultValue: '-',
      description: 'Set through tokens.light.summaryCard or tokens.dark.summaryCard in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider',
    },
    {
      name: 'component config',
      type: 'DasarSummaryCardConfig',
      defaultValue: '-',
      description: 'Defaults via components.summaryCard in DasarComponentConfig',
    },
  ];
}

