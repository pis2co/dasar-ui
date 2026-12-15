import { DasarTableComponent, DasarTableColumn, DasarPaginationComponent } from 'dasar-ui';
import { Component, computed, signal } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent, DasarPaginationComponent],
  templateUrl: './table-pagination.example.html',
  selector: 'app-table-pagination',
  standalone: true,
})
export class TablePaginationExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'event', label: 'Event Name' },
  ];

  protected data = Array.from({ length: 97 }, (_, index) => ({
    id: index + 1,
    event: `System Event ${index + 1}`,
  }));
  protected page = signal(1);
  protected pageSize = signal(5);
  protected pageCount = computed(() => Math.ceil(this.data.length / this.pageSize()));
  protected pagedRows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.data.slice(start, start + this.pageSize());
  });
  protected summary = computed(() => {
    const start = (this.page() - 1) * this.pageSize() + 1;
    const end = Math.min(this.page() * this.pageSize(), this.data.length);
    return `Showing ${start} to ${end} of ${this.data.length} results`;
  });

  protected updatePageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }
}
