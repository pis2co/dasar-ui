import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { EllipsisDetailsListExample } from './examples/details-list/ellipsis-details-list.example';
import { EllipsisDefaultExample } from './examples/default/ellipsis-default.example';
import { EllipsisLinesExample } from './examples/lines/ellipsis-lines.example';
import { EllipsisMaxCharsExample } from './examples/max-chars/ellipsis-max-chars.example';
import { EllipsisUnderlineExample } from './examples/underline/ellipsis-underline.example';
import { EllipsisPlacementExample } from './examples/placement/ellipsis-placement.example';
import { EllipsisShortExample } from './examples/short/ellipsis-short.example';
import { EllipsisModesExample } from './examples/modes/ellipsis-modes.example';
import { EllipsisExpandCopyExample } from './examples/expand-copy/ellipsis-expand-copy.example';
import { EllipsisArrowExample } from './examples/arrow/ellipsis-arrow.example';
import { EllipsisAutoPlacementExample } from './examples/auto-placement/ellipsis-auto-placement.example';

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

const modesHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/modes/ellipsis-modes.example.html');
const modesTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/modes/ellipsis-modes.example.ts');

const expandCopyHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/expand-copy/ellipsis-expand-copy.example.html');
const expandCopyTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/expand-copy/ellipsis-expand-copy.example.ts');

const arrowHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/arrow/ellipsis-arrow.example.html');
const arrowTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/arrow/ellipsis-arrow.example.ts');

const autoPlacementHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/auto-placement/ellipsis-auto-placement.example.html');
const autoPlacementTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/auto-placement/ellipsis-auto-placement.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    EllipsisDetailsListExample,
    EllipsisDefaultExample,
    EllipsisLinesExample,
    EllipsisMaxCharsExample,
    EllipsisUnderlineExample,
    EllipsisPlacementExample,
    EllipsisShortExample,
    EllipsisModesExample,
    EllipsisExpandCopyExample,
    EllipsisArrowExample,
    EllipsisAutoPlacementExample,
  ],
  templateUrl: './ellipsis.page.html',
  selector: 'app-ellipsis-page',
  styles: [`
    .ellipsis-examples {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--dasar-space-4);
    }
    .ellipsis-examples > doc-example-component { min-width: 0; }
    :host ::ng-deep .ellipsis-examples > doc-example-component > dasar-card {
      display: block;
      height: 100%;
    }
    :host ::ng-deep .ellipsis-examples > doc-example-component > dasar-card > .dasar-card-container {
      height: 100%;
    }
    @media (min-width: 64em) {
      .ellipsis-examples { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `],
  standalone: true,
})
export class EllipsisDocPage {
  protected detailsListHtml = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/details-list/ellipsis-details-list.example.html');
  protected detailsListTs = getDocsContent('projects/documentation/src/app/pages/ellipsis/examples/details-list/ellipsis-details-list.example.ts');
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

  protected modesHtml = modesHtml;
  protected modesTs = modesTs;

  protected expandCopyHtml = expandCopyHtml;
  protected expandCopyTs = expandCopyTs;

  protected arrowHtml = arrowHtml;
  protected arrowTs = arrowTs;

  protected autoPlacementHtml = autoPlacementHtml;
  protected autoPlacementTs = autoPlacementTs;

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
      name: 'mode',
      type: '\'end\' | \'middle\' | \'start\'',
      defaultValue: '\'end\'',
      description: 'Where to cut overflowing text',
    },
    {
      name: 'keep-start',
      type: 'number',
      defaultValue: '14',
      description: 'Number of characters kept at the start in middle mode',
    },
    {
      name: 'keep-end',
      type: 'number',
      defaultValue: '10',
      description: 'Number of characters kept at the end in middle and start modes',
    },
    {
      name: 'symbol',
      type: 'string',
      defaultValue: '\'…\'',
      description: 'Ellipsis symbol used in middle and start modes',
    },
    {
      name: 'underline',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Draws a dotted underline when cut and turns on tap and keyboard focus for the tooltip',
    },
    {
      name: 'tooltip',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the full text in a tooltip when truncated',
    },
    {
      name: 'tooltip-arrow',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the directional arrow on the tooltip',
    },
    {
      name: 'tooltip-placement',
      type: 'DasarTooltipPlacementType',
      defaultValue: '\'top\'',
      description: 'Preferred side for the tooltip relative to the text, flips automatically when there is no room',
    },
    {
      name: 'tooltip-appearance',
      type: 'DasarTooltipAppearanceType | undefined',
      defaultValue: 'undefined',
      description: 'Tooltip appearance, elevated or borderless, follows the tooltip theme default when unset',
    },
    {
      name: 'tooltip-background',
      type: 'string',
      defaultValue: '\'\'',
      description: 'CSS colour or variable for the tooltip background in either appearance, follows the theme when empty',
    },
    {
      name: 'tooltip-color',
      type: 'string',
      defaultValue: '\'\'',
      description: 'CSS colour or variable for the tooltip text in either appearance, follows the theme when empty',
    },
    {
      name: 'tooltip-disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables the tooltip even when the text is cut',
    },
    {
      name: 'expandable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a Show more or Show less button when truncated or expanded',
    },
    {
      name: 'copyable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a copy button that copies the full text to the clipboard',
    },
    {
      name: 'truncationChange',
      type: 'EventEmitter<boolean>',
      defaultValue: '-',
      description: 'Emits when the effective truncated state changes',
    },
  ];
}
