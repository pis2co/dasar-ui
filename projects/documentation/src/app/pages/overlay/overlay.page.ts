import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';
import { DocNoteComponent } from '../../components/doc-note.component';

import { OverlayBasicExample } from './examples/basic/overlay-basic.example';
import { OverlayAppearanceExample } from './examples/appearance/overlay-appearance.example';

const basicHtml = getDocsContent('projects/documentation/src/app/pages/overlay/examples/basic/overlay-basic.example.html');
const basicTs = getDocsContent('projects/documentation/src/app/pages/overlay/examples/basic/overlay-basic.example.ts');

const appearanceHtml = getDocsContent('projects/documentation/src/app/pages/overlay/examples/appearance/overlay-appearance.example.html');
const appearanceTs = getDocsContent('projects/documentation/src/app/pages/overlay/examples/appearance/overlay-appearance.example.ts');


@Component({
  imports: [CommonModule, DocsLayoutComponent, DocExampleComponent, DocNoteComponent, OverlayBasicExample, OverlayAppearanceExample],
  templateUrl: './overlay.page.html',
  selector: 'app-overlay-page',
  standalone: true,
})
export class OverlayDocPage {
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;

  protected appearanceHtml = appearanceHtml;
  protected appearanceTs = appearanceTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'blur',
      type: 'string | null',
      defaultValue: 'null',
      description: 'Backdrop blur radius, for example 8px. Falls back to the --dasar-overlay-blur theme token, then 4px.',
    },
    {
      name: 'background',
      type: 'string | null',
      defaultValue: 'null',
      description: 'Backdrop color. Falls back to the --dasar-overlay-background theme token, then rgba(0, 0, 0, 0.45).',
    },
    {
      name: 'z-index',
      type: 'number',
      defaultValue: '1000',
      description: 'Stacking order of the backdrop.',
    },
    {
      name: 'close-on-click',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Accepted, but the overlay does not read it yet: onClick fires on every backdrop click. dasar-modal and dasar-drawer decide closing with their own close-on-overlay input.',
    },
    {
      name: 'overlay-class',
      type: 'string | object',
      defaultValue: 'null',
      description: 'Class applied to the backdrop element.',
    },
    {
      name: 'overlay-style',
      type: 'object',
      defaultValue: 'null',
      description: 'Inline style for the backdrop element.',
    },
    {
      name: '(onClick)',
      type: 'EventEmitter<MouseEvent>',
      defaultValue: '-',
      description: 'Fires when the backdrop itself is clicked. Clicks on the content do not count. Hide the overlay in this handler, the component does not hide itself.',
    },
    {
      name: 'content',
      type: 'Projected content',
      defaultValue: '-',
      description: 'Whatever sits inside dasar-overlay is centered over the backdrop.',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeOverlay',
      defaultValue: '-',
      description: 'Set through tokens.light.overlay (or tokens.dark.overlay) in DasarThemeService.setGlobalTheme, or [tokenConfig] on dasar-theme-provider. Full list on the Theme Tokens page.',
    },
    {
      name: 'component config',
      type: 'DasarOverlayConfig',
      defaultValue: '-',
      description: 'Defaults via components.overlay in DasarComponentConfig. Full list on the Component Config page.',
    },
  ];
}
