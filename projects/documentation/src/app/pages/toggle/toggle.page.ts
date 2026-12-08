import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';

import { ToggleBasicExample } from './examples/basic/toggle-basic.example';
import { ToggleAppearanceExample } from './examples/appearance/toggle-appearance.example';
import { ToggleVariantsExample } from './examples/variants/toggle-variants.example';
import { ToggleSizesExample } from './examples/sizes/toggle-sizes.example';
import { ToggleDisabledExample } from './examples/disabled/toggle-disabled.example';
import { ToggleHostExample } from './examples/host/toggle-host.example';
import { ToggleFluidBorderlessExample } from './examples/fluid-borderless/toggle-fluid-borderless.example';

// prettier-ignore
const basicHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/basic/toggle-basic.example.html');
// prettier-ignore
const basicTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/basic/toggle-basic.example.ts');
// prettier-ignore
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/appearance/toggle-appearance.example.html');
// prettier-ignore
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/appearance/toggle-appearance.example.ts');
// prettier-ignore
const variantsHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/variants/toggle-variants.example.html');
// prettier-ignore
const variantsTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/variants/toggle-variants.example.ts');
// prettier-ignore
const sizesHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/sizes/toggle-sizes.example.html');
// prettier-ignore
const sizesTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/sizes/toggle-sizes.example.ts');
// prettier-ignore
const disabledHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/disabled/toggle-disabled.example.html');
// prettier-ignore
const disabledTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/disabled/toggle-disabled.example.ts');
// prettier-ignore
const hostHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/host/toggle-host.example.html');
// prettier-ignore
const hostTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/host/toggle-host.example.ts');
// prettier-ignore
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/toggle/examples/fluid-borderless/toggle-fluid-borderless.example.html');
// prettier-ignore
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/toggle/examples/fluid-borderless/toggle-fluid-borderless.example.ts');

import { DocNoteComponent } from '../../components/doc-note.component';
import { DasarAlertComponent } from 'dasar-ui';

@Component({
  imports: [
    DasarAlertComponent,
    DocNoteComponent,
    CommonModule,
    DocsLayoutComponent,
    DocExampleComponent,
    ToggleBasicExample,
    ToggleAppearanceExample,
    ToggleVariantsExample,
    ToggleSizesExample,
    ToggleDisabledExample,
    ToggleHostExample,
    ToggleFluidBorderlessExample,
  ],
  templateUrl: './toggle.page.html',
  selector: 'app-toggle-page',
  standalone: true,
})
export class ToggleDocPage {
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;
  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;
  protected variantsHtml = variantsHtml;
  protected variantsTs = variantsTs;
  protected sizesHtml = sizesHtml;
  protected sizesTs = sizesTs;
  protected disabledHtml = disabledHtml;
  protected disabledTs = disabledTs;
  protected hostHtml = hostHtml;
  protected hostTs = hostTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'selected',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Whether the toggle button is in the selected/pressed state. Supports two-way binding [(selected)] and Reactive Forms (ControlValueAccessor).',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables user interaction with the toggle button.',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      defaultValue: "'button'",
      description: 'The native HTML button type attribute.',
    },
    {
      name: 'appearance',
      type: "'solid' | 'subtle' | 'outline' | 'elevated' | 'borderless'",
      defaultValue: "'solid'",
      description: 'Visual appearance style of the toggle button.',
    },
    {
      name: 'variant',
      type: "'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'ghost'",
      defaultValue: "'primary'",
      description: 'Color theme variant applied to the toggle button.',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      defaultValue: "'md'",
      description: 'Controls the sizing scale of padding, typography, and dimensions.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description: 'Controls the border radius scale.',
    },
    {
      name: 'fullWidth',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Expands the toggle button to 100% width of its container.',
    },
    {
      name: 'selectedChange',
      type: 'EventEmitter<boolean>',
      defaultValue: '-',
      description: 'Emitted when the selected state changes.',
    },
    {
      name: 'toggleClass / toggleStyle',
      type: 'any / Record<string, any>',
      defaultValue: '-',
      description: 'Class and inline style bindings for the inner toggle element.',
    },
    {
      name: 'host-class',
      type: 'ClassType',
      defaultValue: 'null',
      description:
        'Class names added to the dasar-toggle element beside the existing host classes. Config key hostClass',
    },
    {
      name: 'host-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline style written on the dasar-toggle element. Config key hostStyle',
    },
    {
      name: 'toggle-fluid',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds the fluid class to the native button, which removes its inline padding. Config key toggleFluid',
    },
    {
      name: 'aria-labelledby',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element that names the toggle, forwarded to the native button',
    },
    {
      name: 'aria-describedby',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element that describes the toggle, forwarded to the native button',
    },
    {
      name: 'aria-expanded',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Open state the toggle controls. Unset renders no attribute',
    },
    {
      name: 'aria-controls',
      type: 'string | undefined',
      defaultValue: 'undefined',
      description: 'Id of the element the toggle controls, forwarded to the native button',
    },
    {
      name: 'aria-haspopup',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Popup type the toggle opens. Unset renders no attribute',
    },
    {
      name: 'aria-current',
      type: 'boolean | string | undefined',
      defaultValue: 'undefined',
      description: 'Current item marker. Unset renders no attribute',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeToggle',
      defaultValue: '-',
      description:
        'Set through tokens.light.toggle (or tokens.dark.toggle) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. New keys: focusRing, targetMin, successHoverBg, successHoverBorder, warningHoverBg, warningHoverBorder, dangerHoverBg, dangerHoverBorder and secondaryHoverBorder, mapped to the --dasar-toggle- variables of the same kebab name',
    },
    {
      name: 'component config',
      type: 'DasarToggleConfig',
      defaultValue: '-',
      description:
        'Defaults via components.toggle in DasarComponentConfig, including the new hostClass, hostStyle and toggleFluid keys. The aria attributes are content and have no config key',
    },
  ];
}
