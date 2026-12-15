import { DasarTableComponent, DasarTableColumn, DasarTableSortEvent } from 'dasar-ui';
import { Component, signal } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent],
  templateUrl: './table-grouped-columns.example.html',
  selector: 'app-table-grouped-columns',
  standalone: true,
})
export class TableGroupedColumnsExample {
  protected columns: DasarTableColumn[] = [
    { key: 'region', label: 'Region', primary: true },
    {
      key: 'revenue', label: 'Revenue', children: [
        { key: 'q1', label: 'Q1', numeric: true, align: 'right', sortable: true },
        { key: 'q2', label: 'Q2', numeric: true, align: 'right', sortable: true },
      ],
    },
    {
      key: 'orders', label: 'Orders', children: [
        { key: 'count', label: 'Count', numeric: true, align: 'right' },
        { key: 'average', label: 'Average', numeric: true, align: 'right' },
      ],
    },
    { key: 'status', label: 'Status' },
  ];

  protected originalData = [
    { region: 'North', q1: 124000, q2: 138000, count: 524, average: 500, status: 'On target' },
    { region: 'South', q1: 98000, q2: 112000, count: 420, average: 500, status: 'On target' },
    { region: 'East', q1: 156000, q2: 168000, count: 600, average: 540, status: 'Above target' },
    { region: 'West', q1: 87000, q2: 93000, count: 400, average: 450, status: 'Below target' },
    { region: 'Central', q1: 142000, q2: 158000, count: 600, average: 500, status: 'Above target' },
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

    if (event.column !== 'q1' && event.column !== 'q2') return;

    const column = event.column;
    const sorted = [...this.originalData].sort((a, b) => a[column] - b[column]);
    this.data.set(event.direction === 'desc' ? sorted.reverse() : sorted);
  }
}
