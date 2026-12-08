import { Component, signal } from '@angular/core';
import { DasarSwitchComponent } from 'dasar-ui';

@Component({
  templateUrl: './switch-fluid.example.html',
  selector: 'app-switch-fluid-example',
  imports: [DasarSwitchComponent],
  standalone: true,
})
export class SwitchFluidExample {
  protected defaultValue = signal(false);
  protected fluidValue = signal(false);
}
