import { getDocsContent } from '../../docs-content.generated';
import { Component } from '@angular/core';
import { DocsLayoutComponent } from '../../layouts/doc.layout';
import { DocChangelogComponent } from '../../components/doc-changelog.component';

const source = getDocsContent('CHANGELOG.md');

@Component({
  imports: [DocsLayoutComponent, DocChangelogComponent],
  template: `<docs-layout title="Changelog" description="What changed in each dasar-ui release.">
    <doc-changelog [source]="source" />
  </docs-layout>`,
  selector: 'app-changelog-page',
  standalone: true,
})
export class ChangelogDocPage {
  protected source = source;
}
