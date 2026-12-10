import { getDocsContent } from '../../docs-content.generated';
import { DocsLayoutComponent, DocNavGroup, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { ChipFluidExample } from './examples/fluid/chip-fluid.example';
import { ChipFluidBorderlessExample } from './examples/fluid-borderless/chip-fluid-borderless.example';
import { ChipVariantExample } from './examples/variant/chip-variant.example';
import { ChipAppearanceExample } from './examples/appearance/chip-appearance.example';
import { ChipRadiusExample } from './examples/radius/chip-radius.example';
import { ChipSizesExample } from './examples/sizes/chip-sizes.example';
import { ChipMoreExample } from './examples/more/chip-more.example';
import { ChipSlotsExample } from './examples/slots/chip-slots.example';

const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/fluid-borderless/chip-fluid-borderless.example.html');
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/fluid-borderless/chip-fluid-borderless.example.ts');

// prettier-ignore
const fluidHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/fluid/chip-fluid.example.html');
// prettier-ignore
const fluidTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/fluid/chip-fluid.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const variantHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/variant/chip-variant.example.html');
// prettier-ignore
// @ts-ignore - raw example
const variantTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/variant/chip-variant.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/appearance/chip-appearance.example.html');
// prettier-ignore
// @ts-ignore - raw example
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/appearance/chip-appearance.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const radiusHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/radius/chip-radius.example.html');
// prettier-ignore
// @ts-ignore - raw example
const radiusTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/radius/chip-radius.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const sizesHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/sizes/chip-sizes.example.html');
// prettier-ignore
// @ts-ignore - raw example
const sizesTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/sizes/chip-sizes.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const moreHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/more/chip-more.example.html');
// prettier-ignore
// @ts-ignore - raw example
const moreTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/more/chip-more.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const slotsHtml = getDocsContent('projects/documentation/src/app/pages/chip/examples/slots/chip-slots.example.html');
// prettier-ignore
// @ts-ignore - raw example
const slotsTs = getDocsContent('projects/documentation/src/app/pages/chip/examples/slots/chip-slots.example.ts');

import { DocNoteComponent } from '../../components/doc-note.component';
import { DasarAlertComponent } from 'dasar-ui';

@Component({
  imports: [
    ChipFluidExample,
    ChipFluidBorderlessExample,
    DasarAlertComponent,
    DocNoteComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    ChipVariantExample,
    ChipAppearanceExample,
    ChipRadiusExample,
    ChipSizesExample,
    ChipMoreExample,
    ChipSlotsExample,
  ],
  templateUrl: './chip.page.html',
  selector: 'app-chip-page',
  standalone: true,
})
export class ChipDocPage {
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;

  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;

  protected variantHtml = variantHtml;
  protected variantTs = variantTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected radiusHtml = radiusHtml;
  protected radiusTs = radiusTs;

  protected sizesHtml = sizesHtml;
  protected sizesTs = sizesTs;

  protected moreHtml = moreHtml;
  protected moreTs = moreTs;
  protected slotsHtml = slotsHtml;
  protected slotsTs = slotsTs;
  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'static',
      type: "boolean",
      defaultValue: 'false',
      description:
        'The chip is only a label: no button, no focus and no onClick. A remove button stays',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '-',
      description:
        'The text content to display inside the chip. Can also be provided via the [chip-label] slot.',
    },
    {
      name: 'variant',
      type: "'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'ghost'",
      defaultValue: "'primary'",
      description: 'Defines the semantic color intent of the chip.',
    },
    {
      name: 'appearance',
      type: "'solid' | 'subtle' | 'outline' | 'elevated' | 'pressed' | 'borderless'",
      defaultValue: "'solid'",
      description: 'Defines the fill and border style of the chip.',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      defaultValue: "'sm'",
      description: 'Controls the overall size, padding, and typography of the chip.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'sm'",
      description: 'Sets the border radius curve. Defaults to sm. Use full for a pill shape.',
    },
    {
      name: 'icon-name',
      type: 'string',
      defaultValue: '-',
      description: 'The registry key of an icon to render at the start of the chip.',
    },
    {
      name: 'removable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'If true, displays a trailing close icon and enables the onRemoved event.',
    },
    {
      name: 'close-icon-name',
      type: 'string',
      defaultValue: "'x'",
      description: 'The registry key for the close icon. Only visible when removable is true.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Mutes the visual state and prevents click and remove events.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Forces the chip to fill 100% of its parent container width.',
    },
    {
      name: 'container-class / content-class / label-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Accepts custom CSS classes to inject into specific DOM layers of the chip.',
    },
    {
      name: 'container-style / content-style / label-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Accepts custom inline styles to inject into specific DOM layers of the chip.',
    },
    {
      name: 'content-fluid',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds the fluid class to the inner content, which zeroes its gap, padding and margin. Config key contentFluid',
    },
    {
      name: 'icon-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Class names for dasar-icon.chip-icon. Config key iconClass',
    },
    {
      name: 'icon-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline style for dasar-icon.chip-icon. Config key iconStyle',
    },
    {
      name: 'close-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Class names for the remove button. Config key closeClass',
    },
    {
      name: 'close-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline style for the remove button. Config key closeStyle',
    },
    {
      name: 'aria-label',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description:
        'Accessible name for the main button. Unset keeps the projected text as the name',
    },
    {
      name: 'aria-labelledby',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element that names the main button',
    },
    {
      name: 'aria-describedby',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element that describes the main button',
    },
    {
      name: 'aria-expanded',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Open state the chip controls. Unset renders no attribute',
    },
    {
      name: 'aria-controls',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element the chip controls',
    },
    {
      name: 'aria-haspopup',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Popup type the chip opens. Unset renders no attribute',
    },
    {
      name: 'aria-current',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Current item marker. Unset renders no attribute',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeChip',
      defaultValue: '-',
      description:
        'Set through tokens.light.chip (or tokens.dark.chip) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. New keys: closeFocusRing, closeInsetInlineEnd and closeTargetMin, mapped to --dasar-chip-close-focus-ring, --dasar-chip-close-inset-inline-end and --dasar-chip-close-target-min',
    },
    {
      name: 'component config',
      type: 'DasarChipConfig',
      defaultValue: '-',
      description:
        'Defaults via components.chip in DasarComponentConfig, including the new contentFluid, iconClass, iconStyle, closeClass and closeStyle keys',
    },
    {
      name: '(onClick)',
      type: 'EventEmitter<Event>',
      defaultValue: '-',
      description:
        'Emitted when the main chip body is clicked. Automatically ignores disabled states.',
    },
    {
      name: '(onRemove)',
      type: 'EventEmitter<Event>',
      defaultValue: '-',
      description:
        'Emitted when the trailing close icon is clicked. Automatically prevents event bubbling.',
    },
  ];
}
