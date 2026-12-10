import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';

import { DrawerFluidExample } from './examples/fluid/drawer-fluid.example';
import { DrawerFluidBorderlessExample } from './examples/fluid-borderless/drawer-fluid-borderless.example';
import { DrawerBasicExample } from './examples/basic/drawer-basic.example';
import { DrawerAppearanceExample } from './examples/appearance/drawer-appearance.example';
import { DrawerPlacementExample } from './examples/placement/drawer-placement.example';
import { DrawerResizableExample } from './examples/resizable/drawer-resizable.example';
import { DrawerSlotsExample } from './examples/slots/drawer-slots.example';
import { DrawerNgModelExample } from './examples/ng-model/drawer-ng-model.example';
import { DrawerCallbacksExample } from './examples/callbacks/drawer-callbacks.example';
import { DrawerFormInputsExample } from './examples/form-inputs/drawer-form-inputs.example';
import { DrawerFilterExample } from './examples/filter/drawer-filter.example';

import { DrawerActionsExample } from './examples/actions/drawer-actions.example';
import { DrawerRadiusSpacingExample } from './examples/radius-spacing/drawer-radius-spacing.example';

// prettier-ignore
const fluidHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/fluid/drawer-fluid.example.html');
// prettier-ignore
const fluidTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/fluid/drawer-fluid.example.ts');
// prettier-ignore
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/fluid-borderless/drawer-fluid-borderless.example.html');
// prettier-ignore
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/fluid-borderless/drawer-fluid-borderless.example.ts');

const basicHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/basic/drawer-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/basic/drawer-basic.example.ts');
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/appearance/drawer-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/appearance/drawer-appearance.example.ts');
const placementHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/placement/drawer-placement.example.html');
const placementTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/placement/drawer-placement.example.ts');
const resizableHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/resizable/drawer-resizable.example.html');
const resizableTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/resizable/drawer-resizable.example.ts');
const slotsHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/slots/drawer-slots.example.html');
const slotsTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/slots/drawer-slots.example.ts');
const ngModelHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/ng-model/drawer-ng-model.example.html');
const ngModelTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/ng-model/drawer-ng-model.example.ts');
const callbacksHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/callbacks/drawer-callbacks.example.html');
const callbacksTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/callbacks/drawer-callbacks.example.ts');
const formInputsHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/form-inputs/drawer-form-inputs.example.html');
const formInputsTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/form-inputs/drawer-form-inputs.example.ts');
// prettier-ignore
const filterHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/filter/drawer-filter.example.html');
// prettier-ignore
const filterTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/filter/drawer-filter.example.ts');
const actionsHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/actions/drawer-actions.example.html');
const actionsTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/actions/drawer-actions.example.ts');
const radiusSpacingHtml = getDocsContent('projects/documentation/src/app/pages/drawer/examples/radius-spacing/drawer-radius-spacing.example.html');
const radiusSpacingTs = getDocsContent('projects/documentation/src/app/pages/drawer/examples/radius-spacing/drawer-radius-spacing.example.ts');

import { DocNoteComponent } from '../../components/doc-note.component';
import { DasarAlertComponent } from 'dasar-ui';

@Component({
  imports: [
    DrawerFluidExample,
    DrawerFluidBorderlessExample,
    DasarAlertComponent,
    DocNoteComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DrawerBasicExample,
    DrawerAppearanceExample,
    DrawerPlacementExample,
    DrawerResizableExample,
    DrawerSlotsExample,
    DrawerNgModelExample,
    DrawerCallbacksExample,
    DrawerFormInputsExample,
    DrawerFilterExample,
    DrawerActionsExample,
    DrawerRadiusSpacingExample,
  ],
  templateUrl: './drawer.page.html',
  selector: 'app-drawer-page',
  standalone: true,
})
export class DrawerDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;

  protected filterHtml = filterHtml;
  protected filterTs = filterTs;

  protected actionsHtml = actionsHtml;
  protected actionsTs = actionsTs;

  protected radiusSpacingHtml = radiusSpacingHtml;
  protected radiusSpacingTs = radiusSpacingTs;

  protected basicHtml = basicHtml;
  protected basicTs = basicTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected placementHtml = placementHtml;
  protected placementTs = placementTs;

  protected resizableHtml = resizableHtml;
  protected resizableTs = resizableTs;

  protected slotsHtml = slotsHtml;
  protected slotsTs = slotsTs;

  protected ngModelHtml = ngModelHtml;
  protected ngModelTs = ngModelTs;

  protected callbacksHtml = callbacksHtml;
  protected callbacksTs = callbacksTs;

  public formInputsHtml = formInputsHtml;
  public formInputsTs = formInputsTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'show',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows the drawer. Supports [(show)] and ngModel. Closing from inside the drawer writes false back.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Header title. Replaced by the [header-slot].',
    },
    {
      name: 'placement',
      type: "'top' | 'right' | 'bottom' | 'left'",
      defaultValue: "'right'",
      description: 'Edge the drawer slides in from.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'elevated' | 'borderless'",
      defaultValue: "'outline'",
      description:
        'Visual appearance style of the drawer container. Elevated mode provides deeper shadow styling.',
    },
    {
      name: 'spacing',
      type: "'relaxed' | 'normal' | 'compact'",
      defaultValue: "'normal' / 'relaxed' with the new design on",
      description:
        'Controls the inner padding scale of the header, body and actions. with the new design on, relaxed gives the header 8px above, below and at the end and 16px at the start, the footer and the body 16px on every side. compact gives the header, body and footer 8px on every side. With the new design on the default is relaxed. normal still works and means the same as relaxed.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: 'unset',
      description:
        'Corner size name for the page facing corners, the same scale as a card. With the new design on, components inside take it unless they set their own. Unset keeps the --dasar-drawer-radius value.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: 'unset',
      description:
        'Size name for the close button and, with the new design on, for components inside unless they set their own.',
    },
    {
      name: 'closable',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the close button in the header. Replaced by the [closeable-slot].',
    },
    {
      name: 'resizable',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds a drag handle on the inner edge. Arrow keys resize it when the handle is focused.',
    },
    {
      name: 'width',
      type: 'string | number',
      defaultValue: "'378px'",
      description: 'Width for left and right placements. A number is read as px.',
    },
    {
      name: 'height',
      type: 'string | number',
      defaultValue: "'378px'",
      description: 'Height for top and bottom placements. A number is read as px.',
    },
    {
      name: 'min-width / max-width',
      type: 'string | number',
      defaultValue: "200 / '100vw'",
      description: 'Resize limits for left and right placements.',
    },
    {
      name: 'min-height / max-height',
      type: 'string | number',
      defaultValue: "200 / '100vh'",
      description: 'Resize limits for top and bottom placements.',
    },
    {
      name: 'z-index',
      type: 'number',
      defaultValue: '1010',
      description: 'Stacking order of the backdrop and drawer.',
    },
    {
      name: 'close-on-overlay',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Closes the drawer when the backdrop is clicked.',
    },
    {
      name: 'close-on-escape',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Closes the drawer on Escape.',
    },
    {
      name: 'overlay-blur / overlay-background',
      type: 'string',
      defaultValue: 'null',
      description: 'Forwarded to dasar-overlay.',
    },
    {
      name: 'header-fluid / body-fluid / action-fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Removes the padding of that section.',
    },
    {
      name: 'container-class / header-class / body-class / action-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Extra classes for the drawer parts.',
    },
    {
      name: 'container-style / header-style / body-style / action-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline styles for the drawer parts.',
    },
    {
      name: '(showChange)',
      type: 'EventEmitter<boolean>',
      defaultValue: '-',
      description: 'Emits the new value, for two-way binding.',
    },
    {
      name: '(onUpdateValue)',
      type: 'EventEmitter<boolean>',
      defaultValue: '-',
      description:
        'Emits when the user opens or closes the drawer from inside (close button, backdrop, Escape).',
    },
    {
      name: '(onWidthUpdate)',
      type: 'EventEmitter<number>',
      defaultValue: '-',
      description: 'Emits the width in px when a horizontal resize ends.',
    },
    {
      name: '(onHeightUpdate)',
      type: 'EventEmitter<number>',
      defaultValue: '-',
      description: 'Emits the height in px when a vertical resize ends.',
    },
    {
      name: '(onAfterEnter)',
      type: 'EventEmitter<void>',
      defaultValue: '-',
      description: 'Emits once the open animation has finished.',
    },
    {
      name: '(onAfterLeave)',
      type: 'EventEmitter<void>',
      defaultValue: '-',
      description: 'Emits once the close animation has finished and the drawer is removed.',
    },
    {
      name: '[header-slot]',
      type: 'ng-content',
      defaultValue: '-',
      description: 'Replaces the label in the header.',
    },
    {
      name: '[closeable-slot]',
      type: 'ng-content',
      defaultValue: '-',
      description: 'Replaces the default close button.',
    },
    {
      name: '[action-slot]',
      type: 'ng-content',
      defaultValue: '-',
      description: 'Footer actions.',
    },
    {
      name: 'action-align',
      type: "'start' | 'center' | 'end' | 'between'",
      defaultValue: 'undefined',
      description:
        'Aligns the footer actions. Unset keeps them at the end at their own width. Config key actionAlign.',
    },
    {
      name: '[extra-header-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'A badge or secondary action in the header, before the close button.',
    },
    {
      name: 'extra-header-class / extra-header-style',
      type: 'string | object',
      defaultValue: 'null',
      description:
        'Class and style for the extra header row. Config keys extraHeaderClass and extraHeaderStyle.',
    },
  ];
}
