import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { RadioGroupExample } from '../radio/examples/group/radio-group.example';
import { RadioGroupAppearanceExample } from '../radio/examples/group-appearance/radio-group-appearance.example';
import { RadioGroupLayoutExample } from '../radio/examples/group-layout/radio-group-layout.example';
import { RadioGroupValueFieldExample } from '../radio/examples/group-value-field/radio-group-value-field.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/radio/examples/group/radio-group.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/radio/examples/group/radio-group.example.ts');

const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/radio/examples/group-appearance/radio-group-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/radio/examples/group-appearance/radio-group-appearance.example.ts');

const layoutHtml = getDocsContent('projects/documentation/src/app/pages/radio/examples/group-layout/radio-group-layout.example.html');
const layoutTs = getDocsContent('projects/documentation/src/app/pages/radio/examples/group-layout/radio-group-layout.example.ts');

const valueFieldHtml = getDocsContent('projects/documentation/src/app/pages/radio/examples/group-value-field/radio-group-value-field.example.html');
const valueFieldTs = getDocsContent('projects/documentation/src/app/pages/radio/examples/group-value-field/radio-group-value-field.example.ts');

@Component({
  imports: [CommonModule, DocsLayoutComponent, DocExampleComponent, DocNoteComponent, RadioGroupExample, RadioGroupAppearanceExample, RadioGroupLayoutExample, RadioGroupValueFieldExample],
  templateUrl: './radio-group.page.html',
  selector: 'app-radio-group-page',
  standalone: true,
})
export class RadioGroupDocPage {
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected layoutHtml = layoutHtml;
  protected layoutTs = layoutTs;

  protected valueFieldHtml = valueFieldHtml;
  protected valueFieldTs = valueFieldTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'value / [(value)]',
      type: 'any',
      defaultValue: 'null',
      description: 'The checked-value of the selected child. Overrides every child state.',
    },
    {
      name: 'value-field',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Object key used to compare the group value with child checked values. Example: value-field="id".',
    },
    {
      name: 'name',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Shared native name for the children. Generated automatically when empty, so arrow keys work out of the box.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg' | null",
      defaultValue: 'null',
      description: 'Overrides the size of every child. Null keeps each child size.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'filled' | 'elevated' | null",
      defaultValue: 'null',
      description:
        'Overrides the appearance of every child radio. Null keeps each child appearance.',
    },
    {
      name: 'direction',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'vertical'",
      description: 'Layout direction of the radios.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables every child radio.',
    },
    {
      name: 'error',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Error styling, passed down to every child.',
    },
    {
      name: 'hint',
      type: 'string',
      defaultValue: "''",
      description: 'Helper text under the group.',
    },
    {
      name: 'container-class / hint-class',
      type: 'string | object',
      defaultValue: "''",
      description: 'Classes for the group parts.',
    },
    {
      name: 'container-style / hint-style',
      type: 'object',
      defaultValue: 'null',
      description: 'Inline styles for the group parts.',
    },
    {
      name: '(onUpdate)',
      type: 'EventEmitter<any>',
      defaultValue: '-',
      description: 'Fires with the new value whenever the selection changes.',
    },
    {
      name: '(valueChange)',
      type: 'EventEmitter<any>',
      defaultValue: '-',
      description: 'Fires with the new value. Used by [(value)] and forms.',
    },
    {
      name: 'component config',
      type: 'DasarRadioGroupConfig',
      defaultValue: '-',
      description:
        'Defaults via components.radioGroup in DasarComponentConfig. Full list on the Component Config page.',
    },
  ];
}
