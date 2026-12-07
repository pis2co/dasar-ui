import { Component, signal } from '@angular/core';
import { DasarToggleComponent } from 'dasar-ui';

@Component({
  templateUrl: './toggle-fluid-borderless.example.html',
  selector: 'app-toggle-fluid-borderless-example',
  imports: [DasarToggleComponent],
  standalone: true,
})
export class ToggleFluidBorderlessExample {
  protected normalSelected = signal(true);
  protected fluidSelected = signal(true);
}
