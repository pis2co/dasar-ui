import { Component } from '@angular/core';
import { DasarMenuComponent, DasarButtonComponent, DasarMenuItem } from 'dasar-ui';

@Component({
  templateUrl: './menu-labels.example.html',
  selector: 'app-menu-labels-example',
  imports: [DasarMenuComponent, DasarButtonComponent],
  standalone: true,
})
export class MenuLabelsExample {
  protected menuItems: DasarMenuItem[] = [
    { label: 'Profile', value: 'profile', iconName: 'user' },
    { label: 'Settings', value: 'settings', iconName: 'settings' },
    { divider: true, label: '', value: 'divider' },
    { label: 'A label long enough to be cut with an ellipsis in a narrow panel', value: 'long' },
  ];

  onItemClick(item: DasarMenuItem) {
    console.log('Selected item:', item);
  }
}
