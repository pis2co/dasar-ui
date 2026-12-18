import { getDocsContent } from '../../docs-content.generated';
import { DocsLayoutComponent, DocNavGroup, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { ButtonAppearanceExample } from './examples/appearance/button-appearance.example';
import { ButtonFluidBorderlessExample } from './examples/fluid-borderless/button-fluid-borderless.example';
import { ButtonVariantExample } from './examples/variant/button-variant.example';
import { ButtonRadiusExample } from './examples/radius/button-radius.example';
import { ButtonSizesExample } from './examples/sizes/button-sizes.example';
import { ButtonStateExample } from './examples/state/button-state.example';
import { ButtonIconExample } from './examples/icon/button-icon.example';
import { ButtonPressedExample } from './examples/pressed/button-pressed.example';
import { ButtonAriaExample } from './examples/aria/button-aria.example';
import { ButtonTooltipExample } from './examples/tooltip/button-tooltip.example';

const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/fluid-borderless/button-fluid-borderless.example.html');
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/button/examples/fluid-borderless/button-fluid-borderless.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const variantHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/variant/button-variant.example.html');
// prettier-ignore
// @ts-ignore - raw example
const variantTs = getDocsContent('projects/documentation/src/app/pages/button/examples/variant/button-variant.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/appearance/button-appearance.example.html');
// prettier-ignore
// @ts-ignore - raw example
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/button/examples/appearance/button-appearance.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const sizesHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/sizes/button-sizes.example.html');
// prettier-ignore
// @ts-ignore - raw example
const sizesTs = getDocsContent('projects/documentation/src/app/pages/button/examples/sizes/button-sizes.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const radiusHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/radius/button-radius.example.html');
// prettier-ignore
// @ts-ignore - raw example
const radiusTs = getDocsContent('projects/documentation/src/app/pages/button/examples/radius/button-radius.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const iconHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/icon/button-icon.example.html');
// prettier-ignore
// @ts-ignore - raw example
const iconTs = getDocsContent('projects/documentation/src/app/pages/button/examples/icon/button-icon.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const stateHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/state/button-state.example.html');
// prettier-ignore
// @ts-ignore - raw example
const stateTs = getDocsContent('projects/documentation/src/app/pages/button/examples/state/button-state.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const ariaHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/aria/button-aria.example.html');
// prettier-ignore
// @ts-ignore - raw example
const ariaTs = getDocsContent('projects/documentation/src/app/pages/button/examples/aria/button-aria.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const pressedHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/pressed/button-pressed.example.html');
// prettier-ignore
// @ts-ignore - raw example
const pressedTs = getDocsContent('projects/documentation/src/app/pages/button/examples/pressed/button-pressed.example.ts');
const tooltipHtml = getDocsContent('projects/documentation/src/app/pages/button/examples/tooltip/button-tooltip.example.html');
const tooltipTs = getDocsContent('projects/documentation/src/app/pages/button/examples/tooltip/button-tooltip.example.ts');

import { DocNoteComponent } from '../../components/doc-note.component';
import { DasarAlertComponent } from 'dasar-ui';

@Component({
  imports: [
    DasarAlertComponent,
    DocNoteComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    ButtonVariantExample,
    ButtonAppearanceExample,
    ButtonFluidBorderlessExample,
    ButtonSizesExample,
    ButtonRadiusExample,
    ButtonIconExample,
    ButtonStateExample,
    ButtonPressedExample,
    ButtonAriaExample,
    ButtonTooltipExample,
  ],
  templateUrl: './button.page.html',
  selector: 'app-button-page',
  standalone: true,
})
export class ButtonDocPage {
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;

  protected variantHtml = variantHtml;
  protected variantTs = variantTs;
  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;
  protected sizesHtml = sizesHtml;
  protected sizesTs = sizesTs;
  protected radiusHtml = radiusHtml;
  protected radiusTs = radiusTs;
  protected iconHtml = iconHtml;
  protected iconTs = iconTs;
  protected stateHtml = stateHtml;
  protected stateTs = stateTs;
  protected pressedHtml = pressedHtml;
  protected pressedTs = pressedTs;
  protected ariaHtml = ariaHtml;
  protected ariaTs = ariaTs;
  protected tooltipHtml = tooltipHtml;
  protected tooltipTs = tooltipTs;
  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'aria-pressed',
      type: "boolean",
      defaultValue: 'unset',
      description:
        'Says whether a toggle style button is on. Unset adds no attribute',
    },
    {
      name: 'static',
      type: "boolean",
      defaultValue: 'false',
      description:
        'Draws the button as a label: a span with the same classes, with nothing to focus or press',
    },
    {
      name: 'variant',
      type: "'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'ghost'",
      defaultValue: "'primary'",
      description: 'Defines the semantic color intent of the button.',
    },
    {
      name: 'appearance',
      type: "'solid' | 'subtle' | 'outline' | 'elevated' | 'pressed' | 'borderless'",
      defaultValue: "'solid'",
      description: 'Defines the fill, border, elevation, or animated pressed interaction style.',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      defaultValue: "'md'",
      description: 'Controls the button size, scaling padding and typography proportionally.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description: 'Sets the border radius curve of the button.',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      defaultValue: "'button'",
      description: 'Standard native HTML button type attribute.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Expands the button to fill the full width of its container.',
    },
    {
      name: 'full-width',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Applies full-width layout constraints to the button host element.',
    },
    {
      name: 'icon-only',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Optimizes padding and layout for buttons containing only an icon.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables user interaction and applies a muted visual state.',
    },
    {
      name: 'button-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Allows passing custom inline styles directly to the button element.',
    },
    {
      name: 'button-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Allows passing custom CSS classes to override or extend styles.',
    },
    {
      name: 'aria-label',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Accessible name, forwarded to the native button',
    },
    {
      name: 'aria-labelledby',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element that names the button, forwarded to the native button',
    },
    {
      name: 'aria-describedby',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element that describes the button, forwarded to the native button',
    },
    {
      name: 'aria-expanded',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Open state the button controls. Unset renders no attribute',
    },
    {
      name: 'aria-controls',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element the button controls, forwarded to the native button',
    },
    {
      name: 'aria-haspopup',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Popup type the button opens. Unset renders no attribute',
    },
    {
      name: 'aria-current',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Current item marker. Unset renders no attribute',
    },
    {
      name: 'tooltip',
      type: 'string | TemplateRef<any>',
      defaultValue: '\'\'',
      description: 'Shorthand for the tooltip directive, also used as aria-label on icon-only buttons when aria-label is unset',
    },
    {
      name: 'tooltip-placement',
      type: 'DasarTooltipPlacementType',
      defaultValue: '\'top\'',
      description: 'Placement of the tooltip relative to the button',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeButton',
      defaultValue: '-',
      description:
        'Set through tokens.light.button (or tokens.dark.button) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. New keys: focusRing -> --dasar-btn-focus-ring and targetMin -> --dasar-btn-target-min',
    },
    {
      name: 'component config',
      type: 'DasarButtonConfig',
      defaultValue: '-',
      description:
        'Defaults via components.button in DasarComponentConfig. The aria attributes are content and have no config key',
    },
  ];
}
