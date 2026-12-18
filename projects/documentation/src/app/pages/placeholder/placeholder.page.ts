import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { PlaceholderEmptyExample } from './examples/empty/placeholder-empty.example';
import { PlaceholderErrorExample } from './examples/error/placeholder-error.example';
import { PlaceholderWarningExample } from './examples/warning/placeholder-warning.example';
import { PlaceholderInfoExample } from './examples/info/placeholder-info.example';
import { PlaceholderCustomIconExample } from './examples/custom-icon/placeholder-custom-icon.example';
import { PlaceholderContentExample } from './examples/content/placeholder-content.example';
import { PlaceholderMinHeightExample } from './examples/min-height/placeholder-min-height.example';

const emptyHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/empty/placeholder-empty.example.html');
const emptyTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/empty/placeholder-empty.example.ts');

const errorHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/error/placeholder-error.example.html');
const errorTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/error/placeholder-error.example.ts');

const warningHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/warning/placeholder-warning.example.html');
const warningTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/warning/placeholder-warning.example.ts');

const infoHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/info/placeholder-info.example.html');
const infoTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/info/placeholder-info.example.ts');

const customIconHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/custom-icon/placeholder-custom-icon.example.html');
const customIconTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/custom-icon/placeholder-custom-icon.example.ts');

const contentHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/content/placeholder-content.example.html');
const contentTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/content/placeholder-content.example.ts');

const minHeightHtml = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/min-height/placeholder-min-height.example.html');
const minHeightTs = getDocsContent('projects/documentation/src/app/pages/placeholder/examples/min-height/placeholder-min-height.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    PlaceholderEmptyExample,
    PlaceholderErrorExample,
    PlaceholderWarningExample,
    PlaceholderInfoExample,
    PlaceholderCustomIconExample,
    PlaceholderContentExample,
    PlaceholderMinHeightExample,
  ],
  templateUrl: './placeholder.page.html',
  selector: 'app-placeholder-page',
  standalone: true,
})
export class PlaceholderDocPage {
  protected emptyHtml = emptyHtml;
  protected emptyTs = emptyTs;

  protected errorHtml = errorHtml;
  protected errorTs = errorTs;

  protected warningHtml = warningHtml;
  protected warningTs = warningTs;

  protected infoHtml = infoHtml;
  protected infoTs = infoTs;

  protected customIconHtml = customIconHtml;
  protected customIconTs = customIconTs;

  protected contentHtml = contentHtml;
  protected contentTs = contentTs;

  protected minHeightHtml = minHeightHtml;
  protected minHeightTs = minHeightTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'variant',
      type: '\'empty\' | \'error\' | \'warning\' | \'info\'',
      defaultValue: '\'empty\'',
      description: 'State appearance and default icon',
    },
    {
      name: 'icon',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Custom decorative icon name, with an empty string using the variant icon',
    },
    {
      name: 'title',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Heading text',
    },
    {
      name: 'heading-level',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      defaultValue: '3',
      description: 'Semantic heading level',
    },
    {
      name: 'description',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Supporting text, hidden when blank',
    },
    {
      name: 'code',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Optional diagnostic code, hidden when blank',
    },
    {
      name: 'action-label',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Built-in action label, with an empty string hiding the button',
    },
    {
      name: 'action-icon',
      type: 'string',
      defaultValue: '\'refresh\'',
      description: 'Built-in action icon, with an empty string hiding the icon',
    },
    {
      name: 'action-variant',
      type: '\'primary\' | \'success\' | \'warning\' | \'danger\' | \'secondary\' | \'ghost\'',
      defaultValue: '\'primary\'',
      description: 'Built-in button variant',
    },
    {
      name: 'min-height',
      type: 'string | null',
      defaultValue: 'null',
      description: 'Minimum host height, such as 20em',
    },
    {
      name: 'action',
      type: 'EventEmitter<void>',
      defaultValue: '-',
      description: 'Emits when the built-in action button is clicked',
    },
    {
      name: 'default slot',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Extra content below the description',
    },
    {
      name: 'placeholder-actions',
      type: 'Content projection',
      defaultValue: '-',
      description: 'Direct child with this attribute replaces the built-in action button',
    },
  ];
}
