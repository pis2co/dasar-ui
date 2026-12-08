import { Component, computed, signal } from '@angular/core';
import {
  DasarButtonComponent,
  DasarCheckboxComponent,
  DasarCheckboxGroupComponent,
  DasarChipComponent,
  DasarDatepickerComponent,
  DasarDrawerComponent,
  DasarInputComponent,
  DasarNumberInputComponent,
  DasarSelectComponent,
  DasarSelectOption,
  DasarSwitchComponent,
} from 'dasar-ui';

interface Filters {
  search: string;
  status: string;
  tags: string[];
  createdAfter: string | null;
  priority: string;
  minAmount: number | null;
  maxAmount: number | null;
  attachments: boolean;
  sort: string;
}

const emptyFilters: Filters = {
  search: '',
  status: 'All',
  tags: [],
  createdAfter: null,
  priority: 'Any',
  minAmount: null,
  maxAmount: null,
  attachments: false,
  sort: 'Newest',
};

@Component({
  selector: 'app-drawer-filter-example',
  templateUrl: './drawer-filter.example.html',
  standalone: true,
  imports: [
    DasarButtonComponent,
    DasarCheckboxComponent,
    DasarCheckboxGroupComponent,
    DasarChipComponent,
    DasarDatepickerComponent,
    DasarDrawerComponent,
    DasarInputComponent,
    DasarNumberInputComponent,
    DasarSwitchComponent,
    DasarSelectComponent,
  ],
})
export class DrawerFilterExample {
  protected show = signal(false);
  protected search = signal('');
  protected status = signal('All');
  protected tags = signal<string[]>([]);
  protected createdAfter = signal<string | null>(null);
  protected priority = signal('Any');
  protected minAmount = signal<number | null>(null);
  protected maxAmount = signal<number | null>(null);
  protected attachments = signal(false);
  protected sort = signal('Newest');
  protected applied = signal<Filters>({ ...emptyFilters });
  protected priorityOptions: DasarSelectOption[] = [
    { label: 'Any', value: 'Any' },
    { label: 'Low', value: 'Low' },
    { label: 'High', value: 'High' },
  ];
  protected sortOptions: DasarSelectOption[] = [
    { label: 'Newest', value: 'Newest' },
    { label: 'Oldest', value: 'Oldest' },
    { label: 'Name', value: 'Name' },
  ];
  protected options: DasarSelectOption[] = [
    { label: 'All', value: 'All' },
    { label: 'Open', value: 'Open' },
    { label: 'Closed', value: 'Closed' },
  ];
  protected rows = [
    {
      name: 'Update navigation',
      status: 'Open',
      tag: 'Design',
      created: '2026-11-02',
      priority: 'High',
      amount: 240,
      attachment: true,
    },
    {
      name: 'Review icons',
      status: 'Closed',
      tag: 'Design',
      created: '2026-11-05',
      priority: 'Low',
      amount: 80,
      attachment: false,
    },
    {
      name: 'Write release notes',
      status: 'Open',
      tag: 'Docs',
      created: '2026-11-09',
      priority: 'High',
      amount: 120,
      attachment: true,
    },
    {
      name: 'Check links',
      status: 'Closed',
      tag: 'Docs',
      created: '2026-11-12',
      priority: 'Low',
      amount: 40,
      attachment: false,
    },
    {
      name: 'Fix search',
      status: 'Open',
      tag: 'Code',
      created: '2026-11-18',
      priority: 'High',
      amount: 320,
      attachment: false,
    },
    {
      name: 'Review forms',
      status: 'Closed',
      tag: 'Code',
      created: '2026-11-24',
      priority: 'Low',
      amount: 160,
      attachment: true,
    },
  ];
  protected filtered = computed(() => {
    const filters = this.applied();
    const search = filters.search.trim().toLowerCase();
    return this.rows
      .filter(
        (row) =>
          row.name.toLowerCase().includes(search) &&
          (filters.status === 'All' || row.status === filters.status) &&
          (filters.tags.length === 0 || filters.tags.includes(row.tag)) &&
          (!filters.createdAfter || row.created > filters.createdAfter) &&
          (filters.priority === 'Any' || row.priority === filters.priority) &&
          (filters.minAmount === null || row.amount >= filters.minAmount) &&
          (filters.maxAmount === null || row.amount <= filters.maxAmount) &&
          (!filters.attachments || row.attachment),
      )
      .sort((a, b) =>
        filters.sort === 'Name'
          ? a.name.localeCompare(b.name)
          : filters.sort === 'Oldest'
            ? a.created.localeCompare(b.created)
            : b.created.localeCompare(a.created),
      );
  });

  protected chips = computed(() => {
    const filters = this.applied();
    const chips: { key: keyof Filters; label: string; tag?: string }[] = [];
    if (filters.search.trim())
      chips.push({ key: 'search', label: `Search: ${filters.search.trim()}` });
    if (filters.status !== 'All') chips.push({ key: 'status', label: `Status: ${filters.status}` });
    for (const tag of filters.tags) chips.push({ key: 'tags', label: `Tag: ${tag}`, tag });
    if (filters.createdAfter)
      chips.push({ key: 'createdAfter', label: `After: ${filters.createdAfter}` });
    if (filters.priority !== 'Any')
      chips.push({ key: 'priority', label: `Priority: ${filters.priority}` });
    if (filters.minAmount !== null)
      chips.push({ key: 'minAmount', label: `Min amount: ${filters.minAmount}` });
    if (filters.maxAmount !== null)
      chips.push({ key: 'maxAmount', label: `Max amount: ${filters.maxAmount}` });
    if (filters.attachments) chips.push({ key: 'attachments', label: 'Only with attachments' });
    if (filters.sort !== 'Newest') chips.push({ key: 'sort', label: `Sort: ${filters.sort}` });
    return chips;
  });

  protected removeFilter(key: keyof Filters, tag?: string): void {
    const value =
      key === 'tags' ? this.applied().tags.filter((item) => item !== tag) : emptyFilters[key];
    this.applied.update((filters) => ({ ...filters, [key]: value }));
    switch (key) {
      case 'search':
        this.search.set('');
        break;
      case 'status':
        this.status.set('All');
        break;
      case 'tags':
        this.tags.set(this.tags().filter((item) => item !== tag));
        break;
      case 'createdAfter':
        this.createdAfter.set(null);
        break;
      case 'priority':
        this.priority.set('Any');
        break;
      case 'minAmount':
        this.minAmount.set(null);
        break;
      case 'maxAmount':
        this.maxAmount.set(null);
        break;
      case 'attachments':
        this.attachments.set(false);
        break;
      case 'sort':
        this.sort.set('Newest');
        break;
    }
  }

  protected apply(): void {
    this.applied.set({
      search: this.search(),
      status: this.status(),
      tags: [...this.tags()],
      createdAfter: this.createdAfter(),
      priority: this.priority(),
      minAmount: this.minAmount(),
      maxAmount: this.maxAmount(),
      attachments: this.attachments(),
      sort: this.sort(),
    });
    this.show.set(false);
  }

  protected reset(): void {
    this.search.set('');
    this.status.set('All');
    this.tags.set([]);
    this.createdAfter.set(null);
    this.priority.set('Any');
    this.minAmount.set(null);
    this.maxAmount.set(null);
    this.attachments.set(false);
    this.sort.set('Newest');
    this.applied.set({ ...emptyFilters });
  }
}
