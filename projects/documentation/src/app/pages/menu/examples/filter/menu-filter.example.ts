import { Component, computed, signal, viewChild } from '@angular/core';
import { NgpMenu, NgpMenuTrigger } from 'ng-primitives/menu';
import {
  DasarButtonComponent,
  DasarCheckboxComponent,
  DasarDatepickerComponent,
  DasarMenuTrigger,
  DasarSelectComponent,
  DasarSelectOption,
} from 'dasar-ui';

@Component({
  selector: 'app-menu-filter-example',
  templateUrl: './menu-filter.example.html',
  standalone: true,
  imports: [
    DasarButtonComponent,
    DasarCheckboxComponent,
    DasarDatepickerComponent,
    DasarMenuTrigger,
    DasarSelectComponent,
    NgpMenu,
  ],
})
export class MenuFilterExample {
  private trigger = viewChild.required(NgpMenuTrigger);
  protected status = signal('All');
  protected onlyMine = signal(false);
  protected priority = signal('Any');
  protected fromDate = signal<string | null>(null);
  protected toDate = signal<string | null>(null);
  protected applied = signal({
    status: 'All',
    onlyMine: false,
    priority: 'Any',
    fromDate: null as string | null,
    toDate: null as string | null,
  });
  protected result = computed(() => {
    const filter = this.applied();
    const labels: string[] = [];
    if (filter.status !== 'All') labels.push(`Status: ${filter.status}`);
    if (filter.priority !== 'Any') labels.push(`Priority: ${filter.priority}`);
    if (filter.fromDate) labels.push(`From: ${filter.fromDate}`);
    if (filter.toDate) labels.push(`To: ${filter.toDate}`);
    if (filter.onlyMine) labels.push('Only mine');
    return labels.length ? `Filters: ${labels.join(', ')}` : 'No active filters';
  });
  protected priorityOptions: DasarSelectOption[] = [
    { label: 'Any', value: 'Any' },
    { label: 'Low', value: 'Low' },
    { label: 'High', value: 'High' },
  ];
  protected options: DasarSelectOption[] = [
    { label: 'All', value: 'All' },
    { label: 'Open', value: 'Open' },
    { label: 'Closed', value: 'Closed' },
  ];

  protected apply(event: Event): void {
    event.preventDefault();
    this.applied.set({
      status: this.status(),
      onlyMine: this.onlyMine(),
      priority: this.priority(),
      fromDate: this.fromDate(),
      toDate: this.toDate(),
    });
    this.trigger().hide();
  }

  protected reset(): void {
    this.status.set('All');
    this.onlyMine.set(false);
    this.priority.set('Any');
    this.fromDate.set(null);
    this.toDate.set(null);
    this.applied.set({
      status: 'All',
      onlyMine: false,
      priority: 'Any',
      fromDate: null,
      toDate: null,
    });
  }
}
