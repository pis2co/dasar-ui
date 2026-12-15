import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { CheckboxBasicExample } from './examples/basic/checkbox-basic.example';
import { CheckboxAppearanceExample } from './examples/appearance/checkbox-appearance.example';
import { CheckboxSizeExample } from './examples/size/checkbox-size.example';
import { CheckboxCustomValuesExample } from './examples/custom-values/checkbox-custom-values.example';
import { CheckboxLabelHintExample } from './examples/label-hint/checkbox-label-hint.example';
import { CheckboxErrorExample } from './examples/error/checkbox-error.example';
import { CheckboxDisabledExample } from './examples/disabled/checkbox-disabled.example';
import { CheckboxReactiveExample } from './examples/reactive/checkbox-reactive.example';
import { CheckboxGroupExample } from './examples/group/checkbox-group.example';
import { CheckboxGroupAppearanceExample } from './examples/group-appearance/checkbox-group-appearance.example';
import { CheckboxGroupLayoutExample } from './examples/group-layout/checkbox-group-layout.example';
import { CheckboxGroupValueFieldExample } from './examples/group-value-field/checkbox-group-value-field.example';
import { CheckboxAdvancedThemeExample } from './examples/advanced-theme/checkbox-advanced-theme.example';

import { CheckboxFluidExample } from './examples/fluid/checkbox-fluid.example';
import { CheckboxFluidBorderlessExample } from './examples/fluid-borderless/checkbox-fluid-borderless.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/basic/checkbox-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/basic/checkbox-basic.example.ts');

const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/appearance/checkbox-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/appearance/checkbox-appearance.example.ts');

const sizeHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/size/checkbox-size.example.html');
const sizeTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/size/checkbox-size.example.ts');

const customValuesHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/custom-values/checkbox-custom-values.example.html');
const customValuesTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/custom-values/checkbox-custom-values.example.ts');

const labelHintHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/label-hint/checkbox-label-hint.example.html');
const labelHintTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/label-hint/checkbox-label-hint.example.ts');

const errorHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/error/checkbox-error.example.html');
const errorTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/error/checkbox-error.example.ts');

const disabledHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/disabled/checkbox-disabled.example.html');
const disabledTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/disabled/checkbox-disabled.example.ts');

const reactiveHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/reactive/checkbox-reactive.example.html');
const reactiveTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/reactive/checkbox-reactive.example.ts');

const groupHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group/checkbox-group.example.html');
const groupTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group/checkbox-group.example.ts');

const groupAppearanceHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-appearance/checkbox-group-appearance.example.html');
const groupAppearanceTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-appearance/checkbox-group-appearance.example.ts');

const groupLayoutHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-layout/checkbox-group-layout.example.html');
const groupLayoutTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-layout/checkbox-group-layout.example.ts');

const groupValueFieldHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-value-field/checkbox-group-value-field.example.html');
const groupValueFieldTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/group-value-field/checkbox-group-value-field.example.ts');

const advancedThemeHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/advanced-theme/checkbox-advanced-theme.example.html');
const advancedThemeTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/advanced-theme/checkbox-advanced-theme.example.ts');

const fluidHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/fluid/checkbox-fluid.example.html');
const fluidTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/fluid/checkbox-fluid.example.ts');
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/fluid-borderless/checkbox-fluid-borderless.example.html');
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/checkbox/examples/fluid-borderless/checkbox-fluid-borderless.example.ts');

@Component({
  imports: [
    DocNoteComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    CheckboxFluidExample,
    CheckboxFluidBorderlessExample,
    CheckboxBasicExample,
    CheckboxAppearanceExample,
    CheckboxSizeExample,
    CheckboxCustomValuesExample,
    CheckboxLabelHintExample,
    CheckboxErrorExample,
    CheckboxDisabledExample,
    CheckboxReactiveExample,
    CheckboxGroupExample,
    CheckboxGroupAppearanceExample,
    CheckboxGroupLayoutExample,
    CheckboxGroupValueFieldExample,
    CheckboxAdvancedThemeExample,
  ],
  templateUrl: './checkbox.page.html',
  selector: 'app-checkbox-page',
  standalone: true,
})
export class CheckboxDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;

  protected basicHtml = basicHtml;
  protected basicTs = basicTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected sizeHtml = sizeHtml;
  protected sizeTs = sizeTs;

  protected customValuesHtml = customValuesHtml;
  protected customValuesTs = customValuesTs;

  protected labelHintHtml = labelHintHtml;
  protected labelHintTs = labelHintTs;

  protected errorHtml = errorHtml;
  protected errorTs = errorTs;

  protected disabledHtml = disabledHtml;
  protected disabledTs = disabledTs;

  protected reactiveHtml = reactiveHtml;
  protected reactiveTs = reactiveTs;

  protected groupHtml = groupHtml;
  protected groupTs = groupTs;

  protected groupAppearanceHtml = groupAppearanceHtml;
  protected groupAppearanceTs = groupAppearanceTs;

  protected groupLayoutHtml = groupLayoutHtml;
  protected groupLayoutTs = groupLayoutTs;

  protected groupValueFieldHtml = groupValueFieldHtml;
  protected groupValueFieldTs = groupValueFieldTs;

  protected advancedThemeHtml = advancedThemeHtml;
  protected advancedThemeTs = advancedThemeTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'presentational',
      type: "boolean",
      defaultValue: 'false',
      description:
        'Only draws the box and the label, hidden from screen readers, for a row that is itself the control',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Size of the checkbox.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'filled' | 'elevated'",
      defaultValue: "'outline'",
      description: 'Visual appearance style of the checkbox.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "''",
      description: 'Label text next to the box.',
    },
    {
      name: 'error',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Error styling for the box and hint.',
    },
    {
      name: 'indeterminate',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows the mixed state (a dash) and sets aria-checked to mixed. Use it for a parent whose children are partly checked. Clicking still toggles the value from its current state.',
    },
    {
      name: 'dasar-checkbox: hint',
      type: 'string',
      defaultValue: "''",
      description: 'Helper text under the checkbox.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables the checkbox.',
    },
    {
      name: 'checked-value',
      type: 'any',
      defaultValue: 'true',
      description:
        'Value emitted when checked. Ignored inside a group for display, but sent in the group array.',
    },
    {
      name: 'unchecked-value',
      type: 'any',
      defaultValue: 'false',
      description: 'Value emitted when unchecked. Not used inside a group.',
    },
    {
      name: 'value / [(value)]',
      type: 'any',
      defaultValue: 'false',
      description: 'Checked state. Compared against checked-value. Overridden by the group.',
    },
    {
      name: 'container-class / box-class / label-class / hint-class',
      type: 'string | object',
      defaultValue: "''",
      description: 'Classes for the checkbox parts.',
    },
    {
      name: 'container-style / box-style / label-style / hint-style',
      type: 'object',
      defaultValue: 'null',
      description: 'Inline styles for the checkbox parts.',
    },
    {
      name: '(onUpdate)',
      type: 'EventEmitter<any>',
      defaultValue: '-',
      description:
        'Fires with the new value when toggled. Does not fire for children inside a group.',
    },
    {
      name: '(valueChange)',
      type: 'EventEmitter<any>',
      defaultValue: '-',
      description: 'Fires with the new value. Used by [(value)] and forms.',
    },
    {
      name: 'default slot',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Extra content after the label.',
    },
    {
      name: 'dasar-checkbox-group: value / [(value)]',
      type: 'any[]',
      defaultValue: '[]',
      description: 'Array of checked child checked-values. Overrides every child state.',
    },
    {
      name: 'dasar-checkbox-group: value-field',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Object key used to compare group values with child checked values. Example: value-field="id".',
    },
    {
      name: 'dasar-checkbox-group: size',
      type: "'sm' | 'md' | 'lg' | null",
      defaultValue: 'null',
      description: 'Overrides the size of every child. Null keeps each child size.',
    },
    {
      name: 'dasar-checkbox-group: appearance',
      type: "'outline' | 'filled' | 'elevated' | null",
      defaultValue: 'null',
      description:
        'Overrides the appearance of every child checkbox. Null keeps each child appearance.',
    },
    {
      name: 'dasar-checkbox-group: direction',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'vertical'",
      description: 'Layout direction of the checkboxes.',
    },
    {
      name: 'dasar-checkbox-group: disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables every child checkbox.',
    },
    {
      name: 'dasar-checkbox-group: error',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Error styling, passed down to every child.',
    },
    {
      name: 'dasar-checkbox-group: hint',
      type: 'string',
      defaultValue: "''",
      description: 'Helper text under the group.',
    },
    {
      name: 'dasar-checkbox-group: container-class / hint-class',
      type: 'string | object',
      defaultValue: "''",
      description: 'Classes for the group parts.',
    },
    {
      name: 'dasar-checkbox-group: container-style / hint-style',
      type: 'object',
      defaultValue: 'null',
      description: 'Inline styles for the group parts.',
    },
    {
      name: 'dasar-checkbox-group: (onUpdate)',
      type: 'EventEmitter<any[]>',
      defaultValue: '-',
      description: 'Fires with the new array whenever a child is toggled.',
    },
    {
      name: 'dasar-checkbox-group: (valueChange)',
      type: 'EventEmitter<any[]>',
      defaultValue: '-',
      description: 'Fires with the new array. Used by [(value)] and forms.',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeCheckbox',
      defaultValue: '-',
      description:
        'Set through tokens.light.checkbox (or tokens.dark.checkbox) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. Example: checkedBg -> --dasar-checkbox-checked-bg. Full list on the Theme Tokens page.',
    },
    {
      name: 'component config',
      type: 'DasarCheckboxConfig / DasarCheckboxGroupConfig',
      defaultValue: '-',
      description:
        'Defaults via components.checkbox and components.checkboxGroup in DasarComponentConfig. Full list on the Component Config page.',
    },
  ];
}
