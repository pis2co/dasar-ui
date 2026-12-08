import { Component, signal } from '@angular/core';
import { DasarDatepickerComponent } from 'dasar-ui';

@Component({
  templateUrl: './datepicker-fluid-borderless.example.html',
  selector: 'app-datepicker-fluid-borderless-example',
  imports: [DasarDatepickerComponent],
  standalone: true,
})
export class DatepickerFluidBorderlessExample {
  protected normalDate = signal<string | null>(null);
  protected fluidDate = signal<string | null>(null);
}
