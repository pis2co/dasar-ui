import { Component } from '@angular/core';
import { DasarPinComponent } from 'dasar-ui';
import { FormsModule } from '@angular/forms';

@Component({
  templateUrl: './pin-error.example.html',
  selector: 'app-pin-error-example',
  imports: [FormsModule, DasarPinComponent],
  standalone: true,
})
export class PinErrorExample {
  protected pinValue = '99';
  protected hasError = true;
}
