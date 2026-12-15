import { Component, signal } from '@angular/core';
import { DasarTableComponent, DasarTableColumn, DasarChipComponent, DasarSwitchComponent } from 'dasar-ui';

@Component({
  imports: [DasarTableComponent, DasarChipComponent, DasarSwitchComponent],
  templateUrl: './table-mobile-compact-static.example.html',
  selector: 'app-table-mobile-compact-static',
  standalone: true,
  host: { style: 'display: block; min-width: 0' },
})
export class TableMobileCompactStaticExample {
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
    { id: 'ORD-001', customer: 'Demo Studio', status: 'Active', total: 240, placed: '12 December 2026' },
    { id: 'ORD-002', customer: 'Sample Shop', status: 'Pending', total: 125, placed: '13 December 2026' },
    { id: 'ORD-003', customer: 'Example Team', status: 'Inactive', total: 85, placed: '14 December 2026' },
  ];
}
