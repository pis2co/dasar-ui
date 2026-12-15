import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { CheckboxGroupExample } from '../checkbox/examples/group/checkbox-group.example';
import { CheckboxGroupAppearanceExample } from '../checkbox/examples/group-appearance/checkbox-group-appearance.example';
import { CheckboxGroupLayoutExample } from '../checkbox/examples/group-layout/checkbox-group-layout.example';
import { CheckboxGroupValueFieldExample } from '../checkbox/examples/group-value-field/checkbox-group-value-field.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group/checkbox-group.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group/checkbox-group.example.ts');

const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-appearance/checkbox-group-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-appearance/checkbox-group-appearance.example.ts');

const layoutHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-layout/checkbox-group-layout.example.html');
const layoutTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-layout/checkbox-group-layout.example.ts');

const valueFieldHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-value-field/checkbox-group-value-field.example.html');
const valueFieldTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-value-field/checkbox-group-value-field.example.ts');

@Component({
  imports: [DocNoteComponent, CommonModule, DocsLayoutComponent, DocExampleComponent, CheckboxGroupExample, CheckboxGroupAppearanceExample, CheckboxGroupLayoutExample, CheckboxGroupValueFieldExample],
  templateUrl: './checkbox-group.page.html',
  selector: 'app-checkbox-group-page',
  standalone: true,
})
export class CheckboxGroupDocPage {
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
      type: 'any[]',
      defaultValue: '[]',
      description: 'Array of checked child checked-values. Overrides every child state.',
    },
    {
      name: 'value-field',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Object key used to compare group values with child checked values. Example: value-field="id".',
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
        'Overrides the appearance of every child checkbox. Null keeps each child appearance.',
    },
    {
      name: 'direction',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'vertical'",
      description: 'Layout direction of the checkboxes.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables every child checkbox.',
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
      type: 'EventEmitter<any[]>',
      defaultValue: '-',
      description: 'Fires with the new array whenever a child is toggled.',
    },
    {
      name: '(valueChange)',
      type: 'EventEmitter<any[]>',
      defaultValue: '-',
      description: 'Fires with the new array. Used by [(value)] and forms.',
    },
    {
      name: 'component config',
      type: 'DasarCheckboxGroupConfig',
      defaultValue: '-',
      description:
        'Defaults via components.checkboxGroup in DasarComponentConfig. Full list on the Component Config page.',
    },
  ];
}
