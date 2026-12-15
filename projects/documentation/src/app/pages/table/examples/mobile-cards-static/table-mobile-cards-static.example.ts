import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn, DasarChipComponent } from 'dasar-ui';

@Component({
  imports: [DasarTableComponent, DasarChipComponent],
  templateUrl: './table-mobile-cards-static.example.html',
  selector: 'app-table-mobile-cards-static',
  standalone: true,
  host: { style: 'display: block; min-width: 0' },
})
export class TableMobileCardsStaticExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Name', primary: true },
    { key: 'status', label: 'Status' },
    { key: 'role', label: 'Role' },
    { key: 'email', label: 'Email' },
    { key: 'joined', label: 'Joined' },
  ];
  protected members = [
    { name: 'Demo Admin', email: 'admin@example.com', role: 'Admin', status: 'Active', joined: '12 January 2026' },
    { name: 'Demo Editor', email: 'editor@example.com', role: 'Editor', status: 'Pending', joined: '3 February 2026' },
    { name: 'Demo Viewer', email: 'viewer@example.com', role: 'Viewer', status: 'Inactive', joined: '18 March 2026' },
  ];
}
