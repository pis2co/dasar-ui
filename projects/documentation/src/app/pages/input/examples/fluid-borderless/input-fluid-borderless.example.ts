import { Component, signal } from '@angular/core';
import { DasarInputComponent } from 'dasar-ui';

@Component({
  templateUrl: './input-fluid-borderless.example.html',
  selector: 'app-input-fluid-borderless-example',
  imports: [DasarInputComponent],
  standalone: true,
})
export class InputFluidBorderlessExample {
  protected normalValue = signal('');
  protected fluidValue = signal('');
}
