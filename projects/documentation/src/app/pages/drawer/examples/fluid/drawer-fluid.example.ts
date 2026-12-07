import { Component, signal } from '@angular/core';
import { DasarButtonComponent, DasarDrawerComponent } from 'dasar-ui';

@Component({
  templateUrl: './drawer-fluid.example.html',
  selector: 'app-drawer-fluid-example',
  imports: [DasarDrawerComponent, DasarButtonComponent],
  standalone: true,
})
export class DrawerFluidExample {
  protected show = signal(false);
  protected flush = signal(true);
}
