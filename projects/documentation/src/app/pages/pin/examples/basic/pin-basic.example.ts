import { Component } from '@angular/core';
import { DasarPinComponent } from 'dasar-ui';
import { FormsModule } from '@angular/forms';

@Component({
  templateUrl: './pin-basic.example.html',
  selector: 'app-pin-basic-example',
  imports: [FormsModule, DasarPinComponent],
  standalone: true,
})
export class PinBasicExample {
  protected pinValue = '';
  protected completedValue = '';

  protected onComplete(value: any) {
    this.completedValue = String(value ?? '');
  }
}
