import { DasarButtonComponent } from 'dasar-ui';
import { Component, signal } from '@angular/core';

@Component({
  templateUrl: './button-aria.example.html',
  selector: 'app-button-aria-example',
  imports: [DasarButtonComponent],
  standalone: true,
})
export class ButtonAriaExample {
  protected readonly expanded = signal(false);
}
