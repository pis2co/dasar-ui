import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { DocGuideComponent } from '../../components/doc-guide.component';

const source = getDocsContent('docs/installation.md');

@Component({
  imports: [DocsLayoutComponent, DocGuideComponent],
  template: `<docs-layout title="Installation" description="Add dasar-ui to an Angular project.">
    <doc-guide [source]="source" />
  </docs-layout>`,
  selector: 'app-installation-page',
  standalone: true,
})
export class InstallationDocPage {
  protected source = source;
}
