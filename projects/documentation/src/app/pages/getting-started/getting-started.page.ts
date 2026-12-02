import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { DocGuideComponent } from '../../components/doc-guide.component';

const source = getDocsContent('docs/getting-started.md');

@Component({
  imports: [DocsLayoutComponent, DocGuideComponent],
  template: `<docs-layout
    title="Getting Started"
    description="Render a component, add the theme provider, and toggle light and dark mode."
  >
    <doc-guide [source]="source" />
  </docs-layout>`,
  selector: 'app-getting-started-page',
  standalone: true,
})
export class GettingStartedDocPage {
  protected source = source;
}
