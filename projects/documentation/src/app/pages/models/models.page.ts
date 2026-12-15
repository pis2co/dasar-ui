import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, Injector, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DasarChipComponent, DasarInputComponent, DasarTableColumn, DasarTableComponent, DasarTabsComponent } from 'dasar-ui';
import { DocCodeComponent } from '../../components/doc-code.component';
import { DOC_MODELS, DOC_MODEL_GROUPS, getDocModel } from '../../docs-models.generated';
import { DocsLayoutComponent } from '../../layouts/doc.layout';

@Component({
  selector: 'app-models-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsLayoutComponent, RouterLink, DasarChipComponent, DasarInputComponent, DasarTableComponent, DasarTabsComponent, DocCodeComponent],
  templateUrl: './models.page.html',
  styles: [`
    :host { display: block; min-width: 0; }
    .models, .model-sections, .model-section, .code-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--dasar-space-base); min-width: 0; }
    .models { gap: var(--dasar-space-4); }
    .model-sections { gap: var(--dasar-space-6); }
    .model-heading, .model-title, .used-in, .members { display: flex; flex-wrap: wrap; align-items: center; gap: var(--dasar-space-3); min-width: 0; }
    .model-group { font-size: var(--dasar-font-size-sm); color: var(--dasar-theme-text-secondary-color); }
    .model-heading { justify-content: space-between; padding-bottom: var(--dasar-space-4); border-bottom: calc(var(--dasar-space-1) / 4) solid var(--dasar-theme-border-subtle-color); }
    .model-heading dasar-tabs { min-width: 0; max-width: 100%; }
    .model-section { scroll-margin-block-start: var(--dasar-space-6); }
    h2, h3, p { margin: 0; }
    h2 { font-size: var(--dasar-font-size-lg); overflow-wrap: anywhere; }
    h3 { font-size: var(--dasar-font-size-base); }
    p { color: var(--dasar-theme-text-secondary-color); }
    a { color: var(--dasar-theme-text-primary-color); text-decoration: underline; overflow-wrap: anywhere; }
    a:focus-visible, .table-wrap:focus-visible { outline: var(--dasar-space-0-5) solid var(--dasar-theme-primary-color); outline-offset: var(--dasar-space-1); }
    .table-wrap { min-width: 0; width: 100%; max-width: 100%; }
    dasar-table { display: block; min-width: 0; width: 100%; max-width: 100%; }
    .members { list-style: none; padding: 0; margin: 0; }
    .members code { overflow-wrap: anywhere; white-space: normal; }
  `],
})
export class ModelsDocPage {
  protected readonly groups = DOC_MODEL_GROUPS;
  protected readonly selectedGroup = signal('Data models');
  protected readonly itemTabs = signal<Record<string, number>>({});
  protected readonly interfaceTabs = ['Fields', 'Definition', 'Example'];
  protected readonly unionTabs = ['Members', 'Definition', 'Example'];
  protected readonly filterText = signal('');
  protected readonly activeType = signal<string | null>(null);
  protected readonly filterQuery = computed(() => this.filterText().trim().toLowerCase());
  protected readonly matchingModels = computed(() => {
    const query = this.filterQuery();
    return DOC_MODELS.filter(model => model.name.toLowerCase().includes(query)
      || model.fields.some(field => field.name.toLowerCase().includes(query))
      || model.members.some(member => member.toLowerCase().includes(query)));
  });
  protected readonly models = computed(() => this.filterQuery()
    ? this.matchingModels()
    : DOC_MODELS.filter(model => model.group === this.selectedGroup()));
  protected readonly groupLabels = computed(() => this.groups.map(group => this.filterQuery()
    ? `${group} (${this.matchingModels().filter(model => model.group === group).length})`
    : group));
  protected readonly columns: DasarTableColumn[] = [
    { key: 'name', label: 'Field' },
    { key: 'type', label: 'Type' },
    { key: 'optional', label: 'Required' },
    { key: 'description', label: 'Description' },
  ];

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      this.route.fragment.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(fragment => {
        const model = fragment ? getDocModel(fragment) : undefined;
        if (!model) return;
        this.selectedGroup.set(model.group);
        this.filterText.set('');
        this.activeType.set(model.name);
        afterNextRender(() => {
          const section = this.host.nativeElement.querySelector<HTMLElement>(`[id="${model.name}"]`);
          section?.scrollIntoView({ block: 'start' });
          section?.focus({ preventScroll: true });
        }, { injector: this.injector });
      });
    });
  }

  protected selectGroup(group: string): void {
    this.selectedGroup.set(group);
    this.activeType.set(null);
  }

  protected selectItemTab(name: string, index: number): void {
    this.itemTabs.update(tabs => ({ ...tabs, [name]: index }));
  }
}
