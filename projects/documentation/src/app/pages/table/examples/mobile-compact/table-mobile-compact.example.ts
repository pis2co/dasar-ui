import { Component, signal } from '@angular/core';
import { DasarTableComponent, DasarTableColumn, DasarChipComponent, DasarSwitchComponent } from 'dasar-ui';

@Component({
  imports: [DasarTableComponent, DasarChipComponent, DasarSwitchComponent],
  templateUrl: './table-mobile-compact.example.html',
  selector: 'app-table-mobile-compact',
  standalone: true,
  host: { style: 'display: block; min-width: 0' },
})
export class TableMobileCompactExample {
  protected loading = signal(false);
  protected empty = signal(false);
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'Order', primary: true },
    { key: 'customer', label: 'Customer' },
    { key: 'status', label: 'Status' },
    { key: 'total', label: 'Total', numeric: true },
    { key: 'placed', label: 'Placed' },
  ];
  protected orders = [
    { id: 'ORD-001', customer: 'Demo Studio', status: 'Active', total: 240, placed: '12 December 2026', address: '18 River Road', delivery: '15 December 2026', carrier: 'Standard shipping', detail: 'Shipment booked for delivery' },
    { id: 'ORD-002', customer: 'Sample Shop', status: 'Pending', total: 125, placed: '13 December 2026', address: '7 Garden Lane', delivery: '16 December 2026', carrier: 'Express shipping', detail: 'Awaiting carrier collection' },
    { id: 'ORD-003', customer: 'Example Team', status: 'Inactive', total: 85, placed: '14 December 2026', address: '42 Lake Street', delivery: 'Cancelled', carrier: 'Not assigned', detail: 'Shipment cancelled' },
  ];
}
