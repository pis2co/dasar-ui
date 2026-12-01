import { Component } from '@angular/core';
import { DasarPinComponent } from 'dasar-ui';
import { FormsModule } from '@angular/forms';

@Component({
  templateUrl: './pin-disabled.example.html',
  selector: 'app-pin-disabled-example',
  imports: [FormsModule, DasarPinComponent],
  standalone: true,
})
export class PinDisabledExample {
  protected pinValue = '1234';
}
