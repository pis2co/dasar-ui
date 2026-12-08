import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';

import { CardFluidExample } from './examples/fluid/card-fluid.example';
import { CardFluidBorderlessExample } from './examples/fluid-borderless/card-fluid-borderless.example';
import { CardAppearanceExample } from './examples/appearance/card-appearance.example';
import { CardSpacingExample } from './examples/spacing/card-spacing.example';
import { CardSlotsExample } from './examples/slots/card-slots.example';
import { CardClosableExample } from './examples/closable/card-closable.example';
import { CardMediaExample } from './examples/media/card-media.example';
import { DocNoteComponent } from '../../components/doc-note.component';
import { CardRadiusExample } from './examples/radius/card-radius.example';
import { CardCustomStyleExample } from './examples/custom-style/card-custom-style.example';

import { CardFormInputsExample } from './examples/form-inputs/card-form-inputs.example';
import { DasarAlertComponent } from 'dasar-ui';
// prettier-ignore
const fluidHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/fluid/card-fluid.example.html');
// prettier-ignore
const fluidTs = getDocsContent('projects/documentation/src/app/pages/card/examples/fluid/card-fluid.example.ts');
// prettier-ignore
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/fluid-borderless/card-fluid-borderless.example.html');
// prettier-ignore
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/card/examples/fluid-borderless/card-fluid-borderless.example.ts');

const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/appearance/card-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/card/examples/appearance/card-appearance.example.ts');
const spacingHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/spacing/card-spacing.example.html');
const spacingTs = getDocsContent('projects/documentation/src/app/pages/card/examples/spacing/card-spacing.example.ts');
const slotsHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/slots/card-slots.example.html');
const slotsTs = getDocsContent('projects/documentation/src/app/pages/card/examples/slots/card-slots.example.ts');
const closableHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/closable/card-closable.example.html');
const closableTs = getDocsContent('projects/documentation/src/app/pages/card/examples/closable/card-closable.example.ts');
const mediaHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/media/card-media.example.html');
const mediaTs = getDocsContent('projects/documentation/src/app/pages/card/examples/media/card-media.example.ts');
const radiusHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/radius/card-radius.example.html');
const radiusTs = getDocsContent('projects/documentation/src/app/pages/card/examples/radius/card-radius.example.ts');
const customStyleHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/custom-style/card-custom-style.example.html');
const customStyleTs = getDocsContent('projects/documentation/src/app/pages/card/examples/custom-style/card-custom-style.example.ts');

const formInputsHtml = getDocsContent('projects/documentation/src/app/pages/card/examples/form-inputs/card-form-inputs.example.html');
const formInputsTs = getDocsContent('projects/documentation/src/app/pages/card/examples/form-inputs/card-form-inputs.example.ts');
@Component({
  imports: [
    CardFluidExample,
    CardFluidBorderlessExample,
    DasarAlertComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    CardAppearanceExample,
    CardSpacingExample,
    CardSlotsExample,
    CardClosableExample,
    CardMediaExample,
    CardRadiusExample,
    DocNoteComponent,
    CardFormInputsExample,
    CardCustomStyleExample,
  ],
  templateUrl: './card.page.html',
  selector: 'app-card-page',
  standalone: true,
})
export class CardDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected spacingHtml = spacingHtml;
  protected spacingTs = spacingTs;

  protected slotsHtml = slotsHtml;
  protected slotsTs = slotsTs;

  protected closableHtml = closableHtml;
  protected closableTs = closableTs;

  protected mediaHtml = mediaHtml;
  protected mediaTs = mediaTs;

  protected radiusHtml = radiusHtml;
  protected radiusTs = radiusTs;

  protected formInputsHtml = formInputsHtml;
  protected formInputsTs = formInputsTs;

  protected customStyleHtml = customStyleHtml;
  protected customStyleTs = customStyleTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'appearance',
      type: "'outline' | 'borderless' | 'elevated'",
      defaultValue: "'elevated'",
      description: 'Defines the structural shadow and border style of the card.',
    },
    {
      name: 'spacing',
      type: "'relaxed' | 'normal' | 'compact'",
      defaultValue: "'normal' / 'relaxed' with the new design on",
      description:
        'Controls the inner padding scale of the card. with the new design on, relaxed gives the header 8px above, below and at the end and 16px at the start, the footer and the body 16px on every side. compact gives the header, body and footer 8px on every side. With the new design on the default is relaxed. normal still works and means the same as relaxed.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description:
        'Sets the border radius of the card. With the new design on, components inside take it unless they set their own.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Controls the typographic scale inside the card.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Sets a simple string title for the header section.',
    },
    {
      name: 'closable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Displays a dismiss icon in the header. Emits (onClose) when clicked.',
    },
    {
      name: 'hide-overflow',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Applies overflow hidden. Great for embedding edge-to-edge images. Open dropdowns (menu, select, datepicker, pagination) are not clipped.',
    },
    {
      name: 'action-align',
      type: "'start' | 'center' | 'end' | 'between'",
      defaultValue: 'undefined',
      description:
        'Aligns the footer actions, which then keep their natural width. When unset, direct actions stretch to fill the row.',
    },
    {
      name: 'full-width',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Forces the host element to width 100% using flex display.',
    },
    {
      name: 'fluid / ...-fluid',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Removes padding from the entire card (fluid) or specific sections (header-fluid, body-fluid, etc.).',
    },
    {
      name: '...-class / ...-style',
      type: 'string | object',
      defaultValue: 'null',
      description:
        'Custom class or style injection for sections like container, header, body, extra-header, action.',
    },
    {
      name: '(onClose)',
      type: 'EventEmitter<void>',
      defaultValue: '-',
      description: 'Emitted when the close icon is clicked (requires closable=true).',
    },
    {
      name: '[header-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Replaces the default label with custom HTML content.',
    },
    {
      name: '[caption-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Injects small descriptive text below the title.',
    },
    {
      name: '[extra-header-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Injects elements to the far right of the header (like badges or menus).',
    },
    {
      name: '[action-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Injects footer action elements (like buttons) into a flex container. A wrapping div is also laid out as a flex row with the same gap (--dasar-card-actions-gap).',
    },
  ];
}
