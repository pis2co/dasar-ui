import { DasarTableComponent, DasarTableColumn, DasarEllipsisComponent } from 'dasar-ui';
import { Component } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent, DasarEllipsisComponent],
  templateUrl: './table-ellipsis.example.html',
  selector: 'app-table-ellipsis',
  standalone: true,
})
export class TableEllipsisExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'ID', width: '140px' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
  ];
  protected rows = [
    {
      id: 'ord_01HZX9K2M7P4Q8R5T6V3W1Y9Z0',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    },
    {
      id: 'ord_01HZX9K2M7P4Q8R5T6V3W1Y9Z1',
      name: 'Grace Hopper',
      email: 'grace@example.com',
    },
    {
      id: 'ord_01HZX9K2M7P4Q8R5T6V3W1Y9Z2',
      name: 'Margaret Hamilton',
      email: 'margaret@example.com',
    },
  ];
}
