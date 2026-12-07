import { Component, signal } from '@angular/core';
import { DasarButtonComponent, DasarModalComponent } from 'dasar-ui';

@Component({
  templateUrl: './modal-fluid.example.html',
  selector: 'app-modal-fluid-example',
  imports: [DasarModalComponent, DasarButtonComponent],
  standalone: true,
})
export class ModalFluidExample {
  protected flush = signal(true);
}
