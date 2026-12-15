import {
  DasarTableComponent,
  DasarTableColumn,
  DasarButtonComponent,
  DasarIconComponent,
  DasarChipComponent,
} from 'dasar-ui';
import { Component } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent, DasarButtonComponent, DasarIconComponent, DasarChipComponent],
  templateUrl: './table-custom-body.example.html',
  selector: 'app-table-custom-body',
  standalone: true,
})
export class TableCustomBodyExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'File' },
    { key: 'date', label: 'Modified' },
    { key: 'status', label: 'Status' },
    { key: 'action', label: '' },
  ];
  protected data = [
    { id: 1, name: 'Annual_Report_2026.pdf', date: 'Oct 1, 2026', size: '2.4 MB', status: 'Ready' },
    { id: 2, name: 'Q3_Financials.xlsx', date: 'Sep 28, 2026', size: '840 KB', status: 'Pending' },
    { id: 3, name: 'Design_Tokens.fig', date: 'Sep 24, 2026', size: '1.8 MB', status: 'Archived' },
  ];
}
