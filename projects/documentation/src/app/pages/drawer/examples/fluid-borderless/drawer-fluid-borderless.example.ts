import { Component, signal } from '@angular/core';
import { DasarButtonComponent, DasarDrawerComponent } from 'dasar-ui';

@Component({
  templateUrl: './drawer-fluid-borderless.example.html',
  selector: 'app-drawer-fluid-borderless-example',
  imports: [DasarDrawerComponent, DasarButtonComponent],
  standalone: true,
})
export class DrawerFluidBorderlessExample {
  protected show = signal(false);
  protected borderless = signal(true);
}
