import { Component, signal } from '@angular/core';
import { DasarTableColumn, DasarTableComponent } from 'dasar-ui';

@Component({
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
