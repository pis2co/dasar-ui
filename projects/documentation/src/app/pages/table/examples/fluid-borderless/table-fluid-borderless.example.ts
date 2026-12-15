import { Component, signal } from '@angular/core';
import { DasarTableColumn, DasarTableComponent } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  templateUrl: './table-fluid-borderless.example.html',
  selector: 'app-table-fluid-borderless-example',
  imports: [DasarTableComponent],
  standalone: true,
})
export class TableFluidBorderlessExample {
  protected columns: DasarTableColumn[] = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
  ];
  protected data = signal([
    { firstName: 'Alice', lastName: 'Wonder' },
    { firstName: 'Bob', lastName: 'Builder' },
  ]);
}
