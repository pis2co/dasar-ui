import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { EllipsisDefaultExample } from './examples/default/ellipsis-default.example';
import { EllipsisLinesExample } from './examples/lines/ellipsis-lines.example';
import { EllipsisMaxCharsExample } from './examples/max-chars/ellipsis-max-chars.example';
import { EllipsisUnderlineExample } from './examples/underline/ellipsis-underline.example';
import { EllipsisPlacementExample } from './examples/placement/ellipsis-placement.example';
import { EllipsisShortExample } from './examples/short/ellipsis-short.example';

const defaultHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/default/ellipsis-default.example.html');
const defaultTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/default/ellipsis-default.example.ts');

const linesHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/lines/ellipsis-lines.example.html');
const linesTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/lines/ellipsis-lines.example.ts');

const maxCharsHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/max-chars/ellipsis-max-chars.example.html');
const maxCharsTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/max-chars/ellipsis-max-chars.example.ts');

const underlineHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/underline/ellipsis-underline.example.html');
const underlineTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/underline/ellipsis-underline.example.ts');

const placementHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/placement/ellipsis-placement.example.html');
const placementTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/placement/ellipsis-placement.example.ts');

const shortHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/short/ellipsis-short.example.html');
const shortTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/short/ellipsis-short.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    EllipsisDefaultExample,
    EllipsisLinesExample,
    EllipsisMaxCharsExample,
    EllipsisUnderlineExample,
    EllipsisPlacementExample,
    EllipsisShortExample,
  ],
  templateUrl: './ellipsis.page.html',
  selector: 'app-ellipsis-page',
  standalone: true,
})
export class EllipsisDocPage {
  protected defaultHtml = defaultHtml;
  protected defaultTs = defaultTs;

  protected linesHtml = linesHtml;
  protected linesTs = linesTs;

  protected maxCharsHtml = maxCharsHtml;
  protected maxCharsTs = maxCharsTs;

  protected underlineHtml = underlineHtml;
  protected underlineTs = underlineTs;

  protected placementHtml = placementHtml;
  protected placementTs = placementTs;

  protected shortHtml = shortHtml;
  protected shortTs = shortTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'text',
      type: 'string',
      defaultValue: '\'\'',
      description: 'Text to display and show in the tooltip when cut',
    },
    {
      name: 'lines',
      type: 'number',
      defaultValue: '1',
      description: 'Maximum number of lines before cutting with an ellipsis',
    },
    {
      name: 'max-chars',
      type: 'number | null',
      defaultValue: 'null',
      description: 'Optional character limit before cutting with an ellipsis',
    },
    {
      name: 'underline',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Draws a dotted underline when cut and turns on tap and keyboard focus for the tooltip',
    },
    {
      name: 'tooltip-placement',
      type: 'DasarTooltipPlacementType',
      defaultValue: '\'top\'',
      description: 'Placement of the tooltip relative to the text',
    },
    {
      name: 'tooltip-disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables the tooltip even when the text is cut',
    },
  ];
}
