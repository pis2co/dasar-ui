import { Component, signal } from '@angular/core';
import { DasarOverlayComponent, DasarButtonComponent, DasarCardComponent } from 'dasar-ui';

@Component({
  templateUrl: './overlay-basic.example.html',
  selector: 'app-overlay-basic-example',
  imports: [DasarOverlayComponent, DasarButtonComponent, DasarCardComponent],
  standalone: true,
})
export class OverlayBasicExample {
  protected open = signal(false);
}
