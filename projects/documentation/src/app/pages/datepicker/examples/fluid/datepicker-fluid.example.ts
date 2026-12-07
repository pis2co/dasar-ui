import { DasarDatepickerComponent } from 'dasar-ui';
import { Component, signal } from '@angular/core';

@Component({
  templateUrl: './datepicker-fluid.example.html',
  selector: 'app-datepicker-fluid-example',
  imports: [DasarDatepickerComponent],
  standalone: true,
})
export class DatepickerFluidExample {
  protected normalDate = signal<string | null>(null);
  protected fluidDate = signal<string | null>(null);
}
