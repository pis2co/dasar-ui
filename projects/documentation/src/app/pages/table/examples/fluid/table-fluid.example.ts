import { Component, signal } from '@angular/core';
import { DasarTableColumn, DasarTableComponent } from 'dasar-ui';

@Component({
  templateUrl: './table-fluid.example.html',
  selector: 'app-table-fluid-example',
  imports: [DasarTableComponent],
  standalone: true,
})
export class TableFluidExample {
  protected columns: DasarTableColumn[] = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
  ];
  protected data = signal([
    { firstName: 'Alice', lastName: 'Wonder' },
    { firstName: 'Bob', lastName: 'Builder' },
  ]);
}
