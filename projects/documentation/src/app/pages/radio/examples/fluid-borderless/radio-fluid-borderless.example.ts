import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DasarRadioComponent } from 'dasar-ui';

@Component({
  templateUrl: './radio-fluid-borderless.example.html',
  selector: 'app-radio-fluid-borderless-example',
  imports: [DasarRadioComponent, FormsModule],
  standalone: true,
})
export class RadioFluidBorderlessExample {
  protected defaultValue = signal('monthly');
  protected fluidValue = signal('monthly');
}
