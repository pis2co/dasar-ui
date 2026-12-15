import { Component, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { DasarTableComponent, DasarTableColumn, DasarChipComponent, DasarButtonComponent, DasarIconComponent } from 'dasar-ui';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [DasarTableComponent, DasarChipComponent, DasarButtonComponent, DasarIconComponent, DecimalPipe],
  templateUrl: './table-status.example.html',
  selector: 'app-table-status',
  standalone: true,
})
export class TableStatusExample {
  protected selectedId = signal(2);
  protected readonly rowSelected = (row: { id: number }) => row.id === this.selectedId();
  protected columns: DasarTableColumn[] = [
    { key: 'asset', label: 'Asset' },
    { key: 'status', label: 'Status' },
    { key: 'price', label: 'Price', numeric: true },
    { key: 'change', label: '24h Change', numeric: true },
    { key: 'amount', label: 'Amount', numeric: true },
    { key: 'actions', label: 'Actions', align: 'right' },
  ];
  protected assets = [
    { id: 1, asset: 'Bitcoin', status: 'Active', price: 67420.5, change: 2.45, amount: 0.25 },
    { id: 2, asset: 'Ethereum', status: 'Active', price: 3520.75, change: -1.2, amount: 4.5 },
    { id: 3, asset: 'Solana', status: 'Pending', price: 145.8, change: 3.6, amount: 24 },
    { id: 4, asset: 'Cardano', status: 'Inactive', price: 0.45, change: -0.8, amount: 1200 },
    { id: 5, asset: 'Chainlink', status: 'Active', price: 14.25, change: 1.75, amount: 80 },
    { id: 6, asset: 'Avalanche', status: 'Pending', price: 32.6, change: -2.15, amount: 35 },
  ];
}
