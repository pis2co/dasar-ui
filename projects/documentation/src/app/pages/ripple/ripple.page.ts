import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { DocsLayoutComponent, DocApiProperty } from '../../layouts/doc.layout';
import { DocExampleComponent } from '../../components/doc-example.component';

import { RippleBasicExample } from './examples/basic/ripple-basic.example';
import { RippleEffectExample } from './examples/effect/ripple-effect.example';

// prettier-ignore
// @ts-ignore - raw example
const basicHtml = getDocsContent('projects/documentation/src/app/pages/ripple/examples/basic/ripple-basic.example.html');
// prettier-ignore
// @ts-ignore - raw example
const basicTs = getDocsContent('projects/documentation/src/app/pages/ripple/examples/basic/ripple-basic.example.ts');
// prettier-ignore
// @ts-ignore - raw example
const effectHtml = getDocsContent('projects/documentation/src/app/pages/ripple/examples/effect/ripple-effect.example.html');
// prettier-ignore
// @ts-ignore - raw example
const effectTs = getDocsContent('projects/documentation/src/app/pages/ripple/examples/effect/ripple-effect.example.ts');

import { DocNoteComponent } from '../../components/doc-note.component';

@Component({
  imports: [
    DocNoteComponent,DocsLayoutComponent, DocExampleComponent, RippleBasicExample, RippleEffectExample],
  templateUrl: './ripple.page.html',
  selector: 'app-ripple-page',
  standalone: true,
})
export class RippleDocPage {
  protected basicHtml = basicHtml;
  protected basicTs = basicTs;
  protected effectHtml = effectHtml;
  protected effectTs = effectTs;

  protected readonly apiProps: DocApiProperty[] = [
    {
      name: 'effect-class',
      type: 'ClassType',
      defaultValue: 'null',
      description: 'Class names added to every generated effect span. Config key effectClass',
    },
    {
      name: 'effect-style',
      type: 'StyleType',
      defaultValue: 'null',
      description: 'Inline style applied to every generated effect span. Config key effectStyle',
    },
    {
      name: 'host attributes',
      type: 'CSS and DOM',
      defaultValue: '-',
      description:
        'The host gains the dasar-ripple-host class, a data-dasar-ripple-hover attribute while hovered, and position relative plus overflow hidden when neither is already set, both without important',
    },
    {
      name: 'theme tokens',
      type: 'DasarThemeRipple',
      defaultValue: '-',
      description:
        'Set through tokens.light.ripple (or tokens.dark.ripple). The colour key maps to --dasar-ripple-color and is unchanged by the new design',
    },
    {
      name: 'component config',
      type: 'DasarRippleConfig',
      defaultValue: '-',
      description:
        'Defaults via components.ripple in DasarComponentConfig. The group is new and holds effectClass and effectStyle',
    },
  ];
}
