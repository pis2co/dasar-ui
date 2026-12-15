import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { SliderBasicExample } from './examples/basic/slider-basic.example';
import { SliderSizesExample } from './examples/sizes/slider-sizes.example';
import { SliderAppearanceExample } from './examples/appearance/slider-appearance.example';
import { SliderDisabledExample } from './examples/disabled/slider-disabled.example';
import { SliderErrorExample } from './examples/error/slider-error.example';

import { SliderFluidExample } from './examples/fluid/slider-fluid.example';
import { SliderFluidBorderlessExample } from './examples/fluid-borderless/slider-fluid-borderless.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/basic/slider-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/basic/slider-basic.example.ts');
const sizesHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/sizes/slider-sizes.example.html');
const sizesTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/sizes/slider-sizes.example.ts');
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/appearance/slider-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/appearance/slider-appearance.example.ts');
const disabledHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/disabled/slider-disabled.example.html');
const disabledTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/disabled/slider-disabled.example.ts');
const errorHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/error/slider-error.example.html');
const errorTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/error/slider-error.example.ts');

const fluidHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/fluid/slider-fluid.example.html');
const fluidTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/fluid/slider-fluid.example.ts');
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/slider/examples/fluid-borderless/slider-fluid-borderless.example.html');
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/slider/examples/fluid-borderless/slider-fluid-borderless.example.ts');

@Component({
  imports: [
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    DocNoteComponent,
    SliderBasicExample,
    SliderSizesExample,
    SliderAppearanceExample,
    SliderDisabledExample,
    SliderErrorExample,
    SliderFluidExample,
    SliderFluidBorderlessExample,
  ],
  templateUrl: './slider.page.html',
  selector: 'app-slider-page',
  standalone: true,
})
export class SliderDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;
  protected sizesHtml = sizesHtml;
  protected sizesTs = sizesTs;
  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;
  protected disabledHtml = disabledHtml;
  protected disabledTs = disabledTs;
  protected errorHtml = errorHtml;
  protected errorTs = errorTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'value',
      type: 'number',
      defaultValue: '0',
      description:
        'The current numeric value of the slider. Supports two-way binding [(value)] and Reactive Forms (ControlValueAccessor).',
    },
    {
      name: 'min',
      type: 'number',
      defaultValue: '0',
      description: 'The minimum allowable value.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '100',
      description: 'The maximum allowable value.',
    },
    {
      name: 'step',
      type: 'number',
      defaultValue: '1',
      description: 'The granularity that the value must adhere to.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Controls the sizing scale of the slider track and thumb.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'filled' | 'elevated'",
      defaultValue: "'outline'",
      description: 'Visual style of the slider track and thumb.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Label rendered above the slider track.',
    },
    {
      name: 'hint',
      type: 'string',
      defaultValue: "''",
      description: 'Helper text rendered below the slider. Turns red when error is set.',
    },
    {
      name: 'error',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies red error validation styling to the slider and hint text.',
    },
    {
      name: 'fullWidth',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Expands the slider component to 100% width of its container.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables user interaction with the slider.',
    },
    {
      name: 'valueChange',
      type: 'EventEmitter<number>',
      defaultValue: '-',
      description: 'Emitted when the slider value changes.',
    },
    {
      name: 'containerClass / containerStyle',
      type: 'any / Record<string, any>',
      defaultValue: '-',
      description: 'Class and inline style bindings for the container element.',
    },
    {
      name: 'trackClass / trackStyle',
      type: 'any / Record<string, any>',
      defaultValue: '-',
      description: 'Class and inline style bindings for the slider track element.',
    },
    {
      name: 'thumbClass / thumbStyle',
      type: 'any / Record<string, any>',
      defaultValue: '-',
      description: 'Class and inline style bindings for the slider thumb element.',
    },
  ];
}
