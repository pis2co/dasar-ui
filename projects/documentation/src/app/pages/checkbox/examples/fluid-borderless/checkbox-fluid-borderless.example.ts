import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DasarCheckboxComponent } from 'dasar-ui';

@Component({
  templateUrl: './checkbox-fluid-borderless.example.html',
  selector: 'app-checkbox-fluid-borderless-example',
  imports: [DasarCheckboxComponent, FormsModule],
  standalone: true,
})
export class CheckboxFluidBorderlessExample {
  protected defaultUnchecked = signal(false);
  protected defaultChecked = signal(true);
  protected fluidUnchecked = signal(false);
  protected fluidChecked = signal(true);
}
