import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent],
  templateUrl: './table-sticky-last.example.html',
  selector: 'app-table-sticky-last',
  standalone: true,
})
export class TableStickyLastExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'Id', sticky: true },
    { key: 'name', label: 'Name' },
    { key: 'region', label: 'Region' },
    { key: 'owner', label: 'Owner' },
    { key: 'status', label: 'Status' },
    { key: 'budget', label: 'Budget', numeric: true },
    { key: 'updated', label: 'Updated' },
    { key: 'notes', label: 'Notes' },
    { key: 'actions', label: 'Actions', sticky: 'right' },
  ];
  protected rows = Array.from({ length: 14 }, (_, index) => ({
    id: index + 1,
    name: 'Project ' + (index + 1),
    region: ['North', 'South', 'East', 'West'][index % 4],
    owner: ['Avery', 'Morgan', 'Sam'][index % 3],
    status: index % 2 ? 'In review' : 'Active',
    budget: 12000 + index * 1500,
    updated: '2026-12-21',
    notes: 'Quarterly planning and delivery',
    actions: 'Open',
  }));
}
