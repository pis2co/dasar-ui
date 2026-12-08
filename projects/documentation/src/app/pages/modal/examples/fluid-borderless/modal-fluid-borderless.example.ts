import { Component, signal } from '@angular/core';
import { DasarButtonComponent, DasarModalComponent } from 'dasar-ui';

@Component({
  templateUrl: './modal-fluid-borderless.example.html',
  selector: 'app-modal-fluid-borderless-example',
  imports: [DasarModalComponent, DasarButtonComponent],
  standalone: true,
})
export class ModalFluidBorderlessExample {
  protected borderless = signal(true);
}
