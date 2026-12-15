import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn, DasarChipComponent } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent, DasarChipComponent],
  templateUrl: './table-stack.example.html',
  selector: 'app-table-stack',
  standalone: true,
})
export class TableStackExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'Order' },
    { key: 'customer', label: 'Customer' },
    { key: 'status', label: 'Status' },
    { key: 'total', label: 'Total', numeric: true },
  ];
  protected orders = [
    { id: 'ORD-101', customer: 'Maya Chen', status: 'Active', total: 240, address: '18 River Road', delivery: '14 December' },
    { id: 'ORD-102', customer: 'Alex Morgan', status: 'Pending', total: 125, address: '7 Garden Lane', delivery: '16 December' },
    { id: 'ORD-103', customer: 'Sam Patel', status: 'Inactive', total: 85, address: '42 Lake Street', delivery: 'Cancelled' },
    { id: 'ORD-104', customer: 'Jo Rivera', status: 'Active', total: 360, address: '9 Park Avenue', delivery: '15 December' },
  ];
}
