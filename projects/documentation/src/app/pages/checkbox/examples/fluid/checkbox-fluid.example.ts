import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DasarCheckboxComponent } from 'dasar-ui';

@Component({
  templateUrl: './checkbox-fluid.example.html',
  selector: 'app-checkbox-fluid-example',
  imports: [DasarCheckboxComponent, FormsModule],
  standalone: true,
})
export class CheckboxFluidExample {
  protected defaultValue = signal(false);
  protected fluidValue = signal(false);
}
