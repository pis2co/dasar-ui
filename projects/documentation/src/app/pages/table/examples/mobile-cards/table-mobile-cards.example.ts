import { Component } from '@angular/core';
import { DasarTableComponent, DasarTableColumn, DasarChipComponent } from 'dasar-ui';

@Component({
  imports: [DasarTableComponent, DasarChipComponent],
  templateUrl: './table-mobile-cards.example.html',
  selector: 'app-table-mobile-cards',
  standalone: true,
  host: { style: 'display: block; min-width: 0' },
})
export class TableMobileCardsExample {
  protected columns: DasarTableColumn[] = [
    { key: 'name', label: 'Name', primary: true },
    { key: 'status', label: 'Status' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'joined', label: 'Joined' },
  ];
  protected users = [
    { name: 'Demo Admin', email: 'admin@example.com', role: 'Admin', status: 'Active', joined: '12 January 2026', detail: 'Manages team access and billing', permissions: 'Full access', lastActive: 'Today' },
    { name: 'Demo Editor', email: 'editor@example.com', role: 'Editor', status: 'Pending', joined: '3 February 2026', detail: 'Invitation awaiting acceptance', permissions: 'Edit content', lastActive: 'Not yet signed in' },
    { name: 'Demo Viewer', email: 'viewer@example.com', role: 'Viewer', status: 'Inactive', joined: '18 March 2026', detail: 'Account access paused', permissions: 'Read only', lastActive: '2 weeks ago' },
  ];
}
