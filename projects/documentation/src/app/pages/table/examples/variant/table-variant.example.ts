import { Component } from '@angular/core';
import { DasarTableColumn, DasarTableComponent } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  templateUrl: './table-variant.example.html',
  selector: 'app-table-variant',
  imports: [DasarTableComponent],
  standalone: true,
})
export class TableVariantExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
  ];
  protected data = [
    { name: 'Alice Chen', role: 'Designer', status: 'Active' },
    { name: 'Bob Singh', role: 'Developer', status: 'Active' },
    { name: 'Carol Smith', role: 'Editor', status: 'Invited' },
  ];
}
