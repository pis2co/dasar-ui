import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DasarRadioComponent } from 'dasar-ui';

@Component({
  templateUrl: './radio-fluid.example.html',
  selector: 'app-radio-fluid-example',
  imports: [DasarRadioComponent, FormsModule],
  standalone: true,
})
export class RadioFluidExample {
  protected defaultValue = signal('monthly');
  protected fluidValue = signal('monthly');
}
