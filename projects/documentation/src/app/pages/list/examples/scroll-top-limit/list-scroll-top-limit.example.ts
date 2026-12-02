import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DasarListComponent } from 'dasar-ui';

@Component({
  templateUrl: './list-scroll-top-limit.example.html',
  selector: 'app-list-scroll-top-limit-example',
  imports: [FormsModule, DasarListComponent],
  standalone: true,
})
export class ListScrollTopLimitExample {
  protected pages = [
    'Button',
    'Button Group',
    'Icon',
    'Chip',
    'Divider',
    'Alert',
    'Card',
    'Modal',
    'Drawer',
    'Tree',
    'Split',
    'Menu',
    'Tabs',
    'List',
    'Pagination',
    'Calendar',
    'Datepicker',
    'Input',
    'Select',
    'Table',
  ];
  protected selected = signal('Card');
}
