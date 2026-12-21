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
import { SummaryCardSpacingExample } from './examples/spacing/spacing.example';
import { SummaryCardMobileScrollExample } from './examples/mobile-scroll/mobile-scroll.example';
import { SummaryCardLongValuesExample } from './examples/long-values/long-values.example';
import { SummaryCardCustomSlotsExample } from './examples/custom-slots/custom-slots.example';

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

const spacingHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/spacing/spacing.example.html');
const spacingTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/spacing/spacing.example.ts');

const mobileScrollHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/mobile-scroll/mobile-scroll.example.html');
const mobileScrollTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/mobile-scroll/mobile-scroll.example.ts');

const longValuesHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/long-values/long-values.example.html');
const longValuesTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/long-values/long-values.example.ts');

const customSlotsHtml = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/custom-slots/custom-slots.example.html');
const customSlotsTs = getDocsContent('projects/documentation/src/app/pages/summary-card/examples/custom-slots/custom-slots.example.ts');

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
    SummaryCardSpacingExample,
    SummaryCardMobileScrollExample,
    SummaryCardLongValuesExample,
    SummaryCardCustomSlotsExample,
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

  protected spacingHtml = spacingHtml;
  protected spacingTs = spacingTs;

  protected mobileScrollHtml = mobileScrollHtml;
  protected mobileScrollTs = mobileScrollTs;

  protected longValuesHtml = longValuesHtml;
  protected longValuesTs = longValuesTs;

  protected customSlotsHtml = customSlotsHtml;
  protected customSlotsTs = customSlotsTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'spacing',
      type: '\'relaxed\' | \'compact\' | \'descriptive\'',
      defaultValue: '\'relaxed\'',
      description: 'Card layout, inherited from the summary group unless set on the card',
    },
    {
      name: 'source',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Source text in the descriptive header when header-right-slot is absent',
    },
    {
      name: 'rows',
      type: 'DasarSummaryCardRow[]',
      defaultValue: '[]',
      description: 'Descriptive rows with an optional kicker, a label, a value and an optional tone',
    },
    {
      name: 'context',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Secondary context text shown after the subtitle in compact mode',
    },
    {
      name: 'context-tone',
      type: 'DasarSummaryCardTone',
      defaultValue: '\'neutral\'',
      description: 'Semantic color tone for the compact context text',
    },
    {
      name: 'dasar-summary-group: spacing',
      type: '\'relaxed\' | \'compact\' | \'descriptive\'',
      defaultValue: '\'relaxed\'',
      description: 'Shared layout for child cards, with one border and dividers in compact mode',
    },
    {
      name: 'dasar-summary-group: mobile-scroll',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enables a horizontal snap rail below 768px, or stacks cards when false',
    },
    {
      name: 'dasar-summary-group: min-card-width',
      type: 'string',
      defaultValue: '\'\'',
      description: 'CSS length for the desktop grid minimum and mobile card width, such as 16rem',
    },
    {
      name: 'dasar-summary-group: aria-label',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Accessible group name, falling back to Summary cards when mobile-scroll is true',
    },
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
      name: 'header-right-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Adds header context and replaces the descriptive source text',
    },
    {
      name: 'body-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Adds middle content such as a progress bar',
    },
    {
      name: 'footer-left-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Adds context on the left side of the footer',
    },
    {
      name: 'footer-right-slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Adds context on the right side of the footer',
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
      description: '--dasar-summary-card-min-height: 84px; --dasar-summary-card-compact-min-height: 58px; --dasar-summary-card-gap: 8px; --dasar-summary-card-accent-column: 16px; --dasar-summary-card-accent-width: 4px; --dasar-summary-card-accent-offset: 4px; --dasar-summary-card-accent-radius: 4px; --dasar-summary-card-accent-color: var(--dasar-theme-primary-color); --dasar-summary-card-label-gap: 0px; --dasar-summary-card-label-offset: 0px; --dasar-summary-card-title-font-size: 14px; --dasar-summary-card-subtitle-font-size: 12px; --dasar-summary-card-icon-color: var(--dasar-theme-border-strong-color); --dasar-summary-card-icon-color-dark: var(--dasar-theme-text-primary-color); --dasar-summary-card-value-color: var(--dasar-theme-primary-color); --dasar-summary-card-value-font-size: 32px',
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

