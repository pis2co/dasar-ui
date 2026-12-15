import {
  DasarTableComponent,
  DasarTableColumn,
  DasarButtonComponent,
  DasarIconComponent,
} from 'dasar-ui';
import { Component } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent, DasarButtonComponent, DasarIconComponent],
  templateUrl: './table-empty.example.html',
  selector: 'app-table-empty',
  standalone: true,
})
export class TableEmptyExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Document Name' },
    { key: 'size', label: 'Size' },
    { key: 'modified', label: 'Last Modified' },
  ];
}
