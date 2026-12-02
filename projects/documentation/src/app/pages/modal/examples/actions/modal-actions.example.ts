import { Component, signal } from '@angular/core';
import {
  DasarButtonComponent,
  DasarChipComponent,
  DasarModalActionAlign,
  DasarModalComponent,
} from 'dasar-ui';

@Component({
  templateUrl: './modal-actions.example.html',
  selector: 'app-modal-actions-example',
  imports: [DasarModalComponent, DasarButtonComponent, DasarChipComponent],
  standalone: true,
})
export class ModalActionsExample {
  protected readonly alignments: DasarModalActionAlign[] = ['start', 'center', 'end', 'between'];
  protected readonly selected = signal<DasarModalActionAlign>('end');
}
