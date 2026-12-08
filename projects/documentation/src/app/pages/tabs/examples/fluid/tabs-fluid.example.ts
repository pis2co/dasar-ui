import { Component, signal } from '@angular/core';
import { DasarTabsComponent } from 'dasar-ui';

@Component({
  templateUrl: './tabs-fluid.example.html',
  selector: 'app-tabs-fluid-example',
  imports: [DasarTabsComponent],
  standalone: true,
})
export class TabsFluidExample {
  protected items = ['All', 'Active', 'Archived'];
  protected panels = [
    'Every item is listed here.',
    'Only the items in progress are listed here.',
    'Finished items are kept here.',
  ];
  protected index = signal(0);
}
