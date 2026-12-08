import { Component, signal } from '@angular/core';
import { DasarMenuComponent, DasarButtonComponent, DasarMenuItem } from 'dasar-ui';

@Component({
  templateUrl: './menu-fluid-borderless.example.html',
  selector: 'app-menu-fluid-borderless-example',
  imports: [DasarMenuComponent, DasarButtonComponent],
  standalone: true,
})
export class MenuFluidBorderlessExample {
  protected menuItems = signal<DasarMenuItem[]>([
    { label: 'Profile', value: 'profile', iconName: 'user' },
    { label: 'Settings', value: 'settings', iconName: 'settings' },
  ]);
}
