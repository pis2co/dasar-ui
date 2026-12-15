import { DasarTableComponent, DasarTableColumn, DasarTableSortEvent } from 'dasar-ui';
import { Component, signal } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent],
  templateUrl: './table-sorting.example.html',
  selector: 'app-table-sorting',
  standalone: true,
})
export class TableSortingExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'age', label: 'Age', sortable: true, numeric: true },
    { key: 'joined', label: 'Joined', sortable: true },
    { key: 'status', label: 'Status' },
  ];

  protected originalData = [
    { name: 'Maya Chen', role: 'Designer', age: 32, joined: '2023-06-12', status: 'Active' },
    { name: 'Arif Rahman', role: 'Engineer', age: 27, joined: '2024-02-19', status: 'Active' },
    { name: 'Sofia Garcia', role: 'Manager', age: 41, joined: '2021-09-03', status: 'Away' },
    { name: 'Ben Taylor', role: 'Designer', age: 35, joined: '2022-11-07', status: 'Active' },
  ];
  protected data = signal([...this.originalData]);
  protected sortKey: string | null = null;
  protected sortDirection: DasarTableSortEvent['direction'] = null;

  protected onSort(event: DasarTableSortEvent): void {
    this.sortKey = event.direction === null ? null : event.column;
    this.sortDirection = event.direction;

    if (event.direction === null) {
      this.data.set([...this.originalData]);
      return;
    }

    const column = event.column as keyof (typeof this.originalData)[number];
    const sorted = [...this.originalData].sort((a, b) => {
      const left = a[column];
      const right = b[column];
      if (typeof left === 'number' && typeof right === 'number') {
        return left - right;
      }
      if (column === 'joined') {
        return left < right ? -1 : left > right ? 1 : 0;
      }
      return String(left).localeCompare(String(right));
    });

    this.data.set(event.direction === 'desc' ? sorted.reverse() : sorted);
  }
}
