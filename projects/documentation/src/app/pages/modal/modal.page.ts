import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DasarAlertComponent } from 'dasar-ui';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';

import { ModalFluidExample } from './examples/fluid/modal-fluid.example';
import { ModalFluidBorderlessExample } from './examples/fluid-borderless/modal-fluid-borderless.example';
import { ModalBasicExample } from './examples/basic/modal-basic.example';
import { ModalSizeExample } from './examples/size/modal-size.example';
import { ModalAppearanceExample } from './examples/appearance/modal-appearance.example';
import { ModalRadiusSpacingExample } from './examples/radius-spacing/modal-radius-spacing.example';
import { ModalWidthExample } from './examples/width/modal-width.example';
import { ModalSlotsExample } from './examples/slots/modal-slots.example';
import { ModalScrollExample } from './examples/scroll/modal-scroll.example';
import { ModalCloseBehaviorExample } from './examples/close-behavior/modal-close-behavior.example';
import { ModalOverlayExample } from './examples/overlay/modal-overlay.example';
import { ModalCustomStyleExample } from './examples/custom-style/modal-custom-style.example';
import { ModalFormInputsExample } from './examples/form-inputs/modal-form-inputs.example';

import { ModalActionsExample } from './examples/actions/modal-actions.example';

// prettier-ignore
const fluidHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/fluid/modal-fluid.example.html');
// prettier-ignore
const fluidTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/fluid/modal-fluid.example.ts');
// prettier-ignore
const fluidBorderlessHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/fluid-borderless/modal-fluid-borderless.example.html');
// prettier-ignore
const fluidBorderlessTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/fluid-borderless/modal-fluid-borderless.example.ts');

const basicHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/basic/modal-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/basic/modal-basic.example.ts');
const sizeHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/size/modal-size.example.html');
const sizeTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/size/modal-size.example.ts');
const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/appearance/modal-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/appearance/modal-appearance.example.ts');
const radiusSpacingHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/radius-spacing/modal-radius-spacing.example.html');
const radiusSpacingTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/radius-spacing/modal-radius-spacing.example.ts');
const widthHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/width/modal-width.example.html');
const widthTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/width/modal-width.example.ts');
const slotsHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/slots/modal-slots.example.html');
const slotsTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/slots/modal-slots.example.ts');
const scrollHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/scroll/modal-scroll.example.html');
const scrollTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/scroll/modal-scroll.example.ts');
const closeBehaviorHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/close-behavior/modal-close-behavior.example.html');
const closeBehaviorTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/close-behavior/modal-close-behavior.example.ts');
const overlayHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/overlay/modal-overlay.example.html');
const overlayTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/overlay/modal-overlay.example.ts');
const customStyleHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/custom-style/modal-custom-style.example.html');
const customStyleTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/custom-style/modal-custom-style.example.ts');
const formInputsHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/form-inputs/modal-form-inputs.example.html');
const formInputsTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/form-inputs/modal-form-inputs.example.ts');
const actionsHtml = getDocsContent('projects/documentation/src/app/pages/modal/examples/actions/modal-actions.example.html');
const actionsTs = getDocsContent('projects/documentation/src/app/pages/modal/examples/actions/modal-actions.example.ts');

import { DocNoteComponent } from '../../components/doc-note.component';

@Component({
  imports: [
    ModalFluidExample,
    ModalFluidBorderlessExample,
    DocNoteComponent,
    CommonModule,
    DasarAlertComponent,
    DocsLayoutComponent,
    DocExampleComponent,
    ModalBasicExample,
    ModalSizeExample,
    ModalAppearanceExample,
    ModalRadiusSpacingExample,
    ModalWidthExample,
    ModalSlotsExample,
    ModalScrollExample,
    ModalCloseBehaviorExample,
    ModalOverlayExample,
    ModalCustomStyleExample,
    ModalFormInputsExample,
    ModalActionsExample,
  ],
  templateUrl: './modal.page.html',
  selector: 'app-modal-page',
  standalone: true,
})
export class ModalDocPage {
  protected fluidHtml = fluidHtml;
  protected fluidTs = fluidTs;
  protected fluidBorderlessHtml = fluidBorderlessHtml;
  protected fluidBorderlessTs = fluidBorderlessTs;

  protected actionsHtml = actionsHtml;
  protected actionsTs = actionsTs;

  protected basicHtml = basicHtml;
  protected basicTs = basicTs;

  protected sizeHtml = sizeHtml;
  protected sizeTs = sizeTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected radiusSpacingHtml = radiusSpacingHtml;
  protected radiusSpacingTs = radiusSpacingTs;

  protected widthHtml = widthHtml;
  protected widthTs = widthTs;

  protected slotsHtml = slotsHtml;
  protected slotsTs = slotsTs;

  protected scrollHtml = scrollHtml;
  protected scrollTs = scrollTs;

  protected closeBehaviorHtml = closeBehaviorHtml;
  protected closeBehaviorTs = closeBehaviorTs;

  protected overlayHtml = overlayHtml;
  protected overlayTs = overlayTs;

  protected customStyleHtml = customStyleHtml;
  protected customStyleTs = customStyleTs;

  public formInputsHtml = formInputsHtml;
  public formInputsTs = formInputsTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: '[dasarModalTrigger]',
      type: 'TemplateRef<any>',
      defaultValue: 'undefined',
      description:
        'Directive placed on the launcher element pointing to an <ng-template let-close="close"> that renders the dialog content.',
    },
    {
      name: '[dasarModalTriggerCloseOnEscape]',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Trigger-level option to enable or disable closing the dialog with the Escape key.',
    },
    {
      name: '[dasarModalTriggerCloseOnOutsideClick]',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Trigger-level option to enable or disable closing the dialog when clicking outside.',
    },
    {
      name: '[dasarModalTriggerContainer]',
      type: 'HTMLElement | string',
      defaultValue: 'document.body',
      description:
        'Trigger-level container where the dialog portal will be appended. When unset, defaults to the nearest ancestor dasar-theme-provider (so theme tokens like font/color cascade correctly), falling back to document.body when no theme provider is present.',
    },
    {
      name: '(dasarModalTriggerClosed)',
      type: 'EventEmitter<void>',
      defaultValue: '-',
      description: 'Trigger-level event emitted when the dialog is closed.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Sets a simple string title for the header. Replaced by the [header-slot].',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Width preset and typographic scale: sm 400px, md 560px, lg 800px. With the new design on, components inside take the size name unless they set their own.',
    },
    {
      name: 'appearance',
      type: "'outline' | 'borderless' | 'elevated'",
      defaultValue: "'elevated'",
      description: 'Defines the structural border and shadow style of the modal.',
    },
    {
      name: 'radius',
      type: 'ScaleAttributeType',
      defaultValue: "'md'",
      description:
        'Sets the border radius of the modal. With the new design on, components inside take it unless they set their own.',
    },
    {
      name: 'spacing',
      type: "'relaxed' | 'normal' | 'compact'",
      defaultValue: "'normal' / 'relaxed' with the new design on",
      description:
        'Controls the inner padding scale of the header, body and actions. with the new design on, relaxed gives the header 8px above, below and at the end and 16px at the start, the footer and the body 16px on every side. compact gives the header, body and footer 8px on every side. With the new design on the default is relaxed. normal still works and means the same as relaxed.',
    },
    {
      name: 'width',
      type: 'string',
      defaultValue: 'undefined',
      description: 'Sets an explicit width and overrides the preset coming from size.',
    },
    {
      name: 'full-width',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Stretches the modal to the viewport minus the overlay padding. Wins over width.',
    },
    {
      name: 'closable',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Displays the default dismiss button in the header.',
    },
    {
      name: 'close-on-overlay',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enables closing when clicking on the modal backdrop/overlay.',
    },
    {
      name: 'overlay-blur',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Backdrop blur radius. Falls back to the --dasar-modal-overlay-blur / --dasar-overlay-blur theme token, then 4px.',
    },
    {
      name: 'overlay-background',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Backdrop color. Falls back to the --dasar-modal-overlay-background / --dasar-overlay-background theme token, then rgba(0, 0, 0, 0.45).',
    },
    {
      name: 'fluid / ...-fluid',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Removes padding from a single section using header-fluid, body-fluid or action-fluid.',
    },
    {
      name: '...-style',
      type: 'object',
      defaultValue: 'null',
      description: 'Inline style injection for container, header, close, body and actions.',
    },
    {
      name: '...-class',
      type: 'string | object',
      defaultValue: 'null',
      description: 'Class injection for container, header, close, body and actions.',
    },
    {
      name: '[header-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Replaces the default label with custom HTML content.',
    },
    {
      name: '[close-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'Replaces the default dismiss button with a custom element.',
    },
    {
      name: '[action-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description:
        'Injects footer action elements. The actions stay visible while the body scrolls.',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeModal',
      defaultValue: '-',
      description:
        'Set through tokens.light.modal (or tokens.dark.modal) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. Each key writes one CSS variable, for example widthMd -> --dasar-modal-width-md.',
    },
    {
      name: 'default slot',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'The modal body. Scrolls on its own when the content exceeds the viewport.',
    },
    {
      name: 'action-align',
      type: "'start' | 'center' | 'end' | 'between'",
      defaultValue: 'undefined',
      description:
        'Aligns the footer actions. Unset keeps them at the end at their own width. Config key actionAlign.',
    },
    {
      name: '[extra-header-slot]',
      type: 'Content Slot',
      defaultValue: '-',
      description: 'A badge or secondary action in the header, before the close button.',
    },
    {
      name: 'extra-header-class / extra-header-style',
      type: 'string | object',
      defaultValue: 'null',
      description:
        'Class and style for the extra header row. Config keys extraHeaderClass and extraHeaderStyle.',
    },
  ];
}
