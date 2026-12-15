import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { InputBasicExample } from './examples/basic/input-basic.example';
import { InputAppearanceExample } from './examples/appearance/input-appearance.example';
import { InputMaskExample } from './examples/mask/input-mask.example';
import { InputStatesExample } from './examples/states/input-states.example';
import { InputSlotsExample } from './examples/slots/input-slots.example';
import { InputMoreExample } from './examples/more/input-more.example';
import { InputDecimalExample } from './examples/decimal/input-decimal.example';
import { InputDecimalCursorExample } from './examples/decimal-cursor/input-decimal-cursor.example';
import { InputFluidBorderlessExample } from './examples/fluid-borderless/input-fluid-borderless.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/basic/input-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/input/examples/basic/input-basic.example.ts');
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/appearance/input-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/input/examples/appearance/input-appearance.example.ts');
const maskHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/mask/input-mask.example.html');
const maskTs = getDocsContent('projects/documentation/src/app/pages/input/examples/mask/input-mask.example.ts');
const statesHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/states/input-states.example.html');
const statesTs = getDocsContent('projects/documentation/src/app/pages/input/examples/states/input-states.example.ts');
const slotsHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/slots/input-slots.example.html');
const slotsTs = getDocsContent('projects/documentation/src/app/pages/input/examples/slots/input-slots.example.ts');
const searchHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/more/input-more.example.html');
const searchTs = getDocsContent('projects/documentation/src/app/pages/input/examples/more/input-more.example.ts');
const decimalHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/decimal/input-decimal.example.html');
const decimalTs = getDocsContent('projects/documentation/src/app/pages/input/examples/decimal/input-decimal.example.ts');
const decimalCursorHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/decimal-cursor/input-decimal-cursor.example.html');
const decimalCursorTs = getDocsContent('projects/documentation/src/app/pages/input/examples/decimal-cursor/input-decimal-cursor.example.ts');
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/input/examples/fluid-borderless/input-fluid-borderless.example.html');
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/input/examples/fluid-borderless/input-fluid-borderless.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    InputBasicExample,
    InputAppearanceExample,
    InputMaskExample,
    InputStatesExample,
    InputSlotsExample,
    InputMoreExample,
    InputDecimalExample,
    InputDecimalCursorExample,
    InputFluidBorderlessExample,
  ],
  templateUrl: './input.page.html',
  selector: 'app-input-page',
  standalone: true,
})
export class InputDocPage {
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;
  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;
  protected maskHtml = maskHtml;
  protected maskTs = maskTs;
  protected statesHtml = statesHtml;
  protected statesTs = statesTs;
  protected slotsHtml = slotsHtml;
  protected slotsTs = slotsTs;
  protected searchHtml = searchHtml;
  protected searchTs = searchTs;
  protected decimalHtml = decimalHtml;
  protected decimalTs = decimalTs;
  protected decimalCursorHtml = decimalCursorHtml;
  protected decimalCursorTs = decimalCursorTs;
  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'aria-label / aria-controls / aria-activedescendant',
      type: "string",
      defaultValue: 'unset',
      description:
        'Passed to the native field. Unset adds no attribute',
    },
    {
      name: 'aria-expanded',
      type: "boolean",
      defaultValue: 'unset',
      description:
        'Passed to the native field as true or false',
    },
    {
      name: 'role',
      type: "string",
      defaultValue: 'unset',
      description:
        'Role of the native field, such as combobox. The host element keeps none',
    },
    {
      name: 'autocomplete',
      type: "string",
      defaultValue: 'unset',
      description:
        'The autocomplete attribute of the native field',
    },
    {
      name: 'value',
      type: 'any',
      defaultValue: "''",
      description: 'The input value. Supports two-way binding [(ngModel)] and Reactive Forms.',
    },
    {
      name: 'type',
      type: 'DasarInputType',
      defaultValue: "'text'",
      description: 'Native HTML input type (text, password, email, number, search, url, tel).',
    },
    {
      name: 'mask',
      type: 'DasarInputMaskType',
      defaultValue: 'undefined',
      description:
        'Built-in masks ("thousand", "decimal", "date") or a custom formatting function.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'filled' | 'elevated' | 'borderless'",
      defaultValue: "'outline'",
      description: 'Visual style of the input container.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Controls height, padding, and font size.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description: 'Border radius.',
    },
    {
      name: 'label / label-right',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Text labels rendered above the input.',
    },
    {
      name: 'hint',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Helper text rendered below the input. Turns red when error is set.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "''",
      description: 'Native placeholder attribute.',
    },
    {
      name: 'full-width',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Expands the component to 100% width.',
    },
    {
      name: 'disabled / readonly',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Standard HTML disabled and readonly states.',
    },
    {
      name: 'error',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies red validation styling.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Removes all padding from the input container.',
    },
    {
      name: '(valueChange)',
      type: 'EventEmitter<any>',
      defaultValue: '-',
      description: 'Emits whenever the input value changes.',
    },
    {
      name: '[prefix] / [suffix]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Directives to project content inside the left or right of the input container.',
    },
    {
      name: '[extra-label-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Replaces the label-right text with custom HTML content.',
    },
  ];
}
