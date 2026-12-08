import { Component, signal } from '@angular/core';
import { DasarSwitchComponent } from 'dasar-ui';

@Component({
  templateUrl: './switch-fluid-borderless.example.html',
  selector: 'app-switch-fluid-borderless-example',
  imports: [DasarSwitchComponent],
  standalone: true,
})
export class SwitchFluidBorderlessExample {
  protected defaultValue = signal(false);
  protected fluidValue = signal(false);
}
