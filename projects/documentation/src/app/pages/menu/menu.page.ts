import { getDocsContent } from '../../docs-content.generated';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DasarCardComponent, DasarIconComponent } from 'dasar-ui';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { MenuCustomTemplateExample } from './examples/custom-template/menu-custom-template.example';
import { MenuFilterExample } from './examples/filter/menu-filter.example';
import { MenuPlacementExample } from './examples/placement/menu-placement.example';
import { MenuAppearanceExample } from './examples/appearance/menu-appearance.example';
import { MenuBasicExample } from './examples/basic/menu-basic.example';
import { MenuLabelsExample } from './examples/labels/menu-labels.example';
import { MenuFluidExample } from './examples/fluid/menu-fluid.example';
import { MenuFluidBorderlessExample } from './examples/fluid-borderless/menu-fluid-borderless.example';

// prettier-ignore
// @ts-ignore - raw example
const basicHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/basic/menu-basic.example.html');
// prettier-ignore
// @ts-ignore - raw example
const basicTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/basic/menu-basic.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/appearance/menu-appearance.example.html');
// prettier-ignore
// @ts-ignore - raw example
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/appearance/menu-appearance.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const placementHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/placement/menu-placement.example.html');
// prettier-ignore
// @ts-ignore - raw example
const placementTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/placement/menu-placement.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const templateHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/custom-template/menu-custom-template.example.html');
// prettier-ignore
// @ts-ignore - raw example
const templateTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/custom-template/menu-custom-template.example.ts');
// prettier-ignore
const filterHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/filter/menu-filter.example.html');
// prettier-ignore
const filterTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/filter/menu-filter.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const labelsHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/labels/menu-labels.example.html');
// prettier-ignore
// @ts-ignore - raw example
const labelsTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/labels/menu-labels.example.ts');

// prettier-ignore
// @ts-ignore - raw example
const fluidHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/fluid/menu-fluid.example.html');
// prettier-ignore
// @ts-ignore - raw example
const fluidTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/fluid/menu-fluid.example.ts');
// prettier-ignore
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/menu/examples/fluid-borderless/menu-fluid-borderless.example.html');
// prettier-ignore
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/menu/examples/fluid-borderless/menu-fluid-borderless.example.ts');
import { DocNoteComponent } from '../../components/doc-note.component';
import { DasarAlertComponent } from 'dasar-ui';

@Component({
  imports: [
    DasarAlertComponent,
    DocNoteComponent,
    MenuCustomTemplateExample,
    MenuFilterExample,
    MenuPlacementExample,
    MenuAppearanceExample,
    DocExampleComponent,
    MenuFluidExample,
    MenuFluidBorderlessExample,
    DocsLayoutComponent,
    MenuBasicExample,
    MenuLabelsExample,
    CommonModule,
  ],
  templateUrl: './menu.page.html',
  selector: 'app-menu-page',
  standalone: true,
})
export class MenuDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;
  protected filterHtml = filterHtml;
  protected filterTs = filterTs;
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;
  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;
  protected placementHtml = placementHtml;
  protected placementTs = placementTs;
  protected templateHtml = templateHtml;
  protected templateTs = templateTs;
  protected labelsHtml = labelsHtml;
  protected labelsTs = labelsTs;
  protected readonly apiProps: DocApiProperty[] = [
    {
      name: '[dasarMenuTrigger]',
      type: 'TemplateRef<any>',
      defaultValue: 'undefined',
      description:
        'Directive applied to the launcher element pointing to an <ng-template> that contains <dasar-menu>.',
    },
    {
      name: '[dasarMenuTriggerPlacement]',
      type: 'NgpMenuPlacement',
      defaultValue: "'bottom-start'",
      description:
        'Position of the menu panel relative to the trigger button (e.g. "bottom-start", "bottom-end", "top-start", "top-end").',
    },
    {
      name: '[dasarMenuTriggerDisabled]',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables the trigger, preventing the menu from opening.',
    },
    {
      name: '[dasarMenuTriggerOffset]',
      type: 'number | [number, number]',
      defaultValue: '0',
      description: 'Pixel offset of the menu panel from the trigger element.',
    },
    {
      name: '[dasarMenuTriggerContainer]',
      type: 'HTMLElement | string',
      defaultValue: 'document.body',
      description:
        'Container where the menu panel portal is appended. When unset, defaults to the nearest ancestor dasar-theme-provider (so theme tokens like font/color cascade correctly), falling back to document.body when no theme provider is present.',
    },
    {
      name: 'items',
      type: 'DasarMenuItem[]',
      defaultValue: '[]',
      description:
        'Array of objects representing the menu items. Each item can have a label, value, iconName, disabled, or divider property.',
    },
    {
      name: 'appearance',
      type: "'none' | 'outline' | 'filled' | 'elevated' | 'borderless'",
      defaultValue: "'outline'",
      description: 'Defines the visual appearance style of the menu panel.',
    },
    {
      name: 'placement',
      type: 'DasarMenuPlacementType',
      defaultValue: "'bottom-start'",
      description: 'Fallback/default placement configured on the menu panel component.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Sets the sizing of the menu panel and the items inside it.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description: 'Controls the border radius of the dropdown menu panel.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables user interactions on all menu items.',
    },
    {
      name: 'fluid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Allows the menu panel to expand to 100% width of its container.',
    },
    {
      name: 'containerClass / panelClass / itemClass',
      type: 'ClassType',
      defaultValue: 'null',
      description:
        'Injects custom CSS classes into the host element, the panel, or the individual menu items',
    },
    {
      name: 'containerStyle / panelStyle / itemStyle',
      type: 'StyleType',
      defaultValue: 'null',
      description:
        'Injects custom inline styles into the host element, the panel, or the individual menu items. The host carries the primitive placement attributes and inline left and top, so a container style must not set position, left or top',
    },
    {
      name: 'divider-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Class names for the divider element. Config key dividerClass',
    },
    {
      name: 'divider-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline style for the divider element. Config key dividerStyle',
    },
    {
      name: 'label-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Class names for the item label. Config key labelClass',
    },
    {
      name: 'label-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline style for the item label. Config key labelStyle',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeMenu',
      defaultValue: '-',
      description:
        'Set through tokens.light.menu (or tokens.dark.menu) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. New keys: itemFocusRing and itemActiveBackground, mapped to --dasar-menu-item-focus-ring and --dasar-menu-item-active-background',
    },
    {
      name: 'component config',
      type: 'DasarMenuConfig',
      defaultValue: '-',
      description:
        'Defaults via components.menu in DasarComponentConfig, including the new dividerClass, dividerStyle, labelClass and labelStyle keys',
    },
    {
      name: '(onItemClick)',
      type: 'EventEmitter<DasarMenuItem>',
      defaultValue: '-',
      description: 'Emitted when a user clicks on an active menu item. Returns the item object.',
    },
    {
      name: '[menu-item-template]',
      type: 'TemplateRef<any>',
      defaultValue: '-',
      description:
        'Allows custom rendering of menu items using `<ng-template menu-item-template let-item let-i="index">`.',
    },
  ];
}
