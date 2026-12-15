import { Component, signal } from '@angular/core';
import { DasarOverlayComponent, DasarButtonComponent, DasarCardComponent } from 'dasar-ui';

@Component({
  templateUrl: './overlay-appearance.example.html',
  selector: 'app-overlay-appearance-example',
  imports: [DasarOverlayComponent, DasarButtonComponent, DasarCardComponent],
  standalone: true,
})
export class OverlayAppearanceExample {
  protected open = signal(false);
  protected blur = signal('4px');
  protected background = signal('rgba(0, 0, 0, 0.45)');

  show(blur: string, background: string) {
    this.blur.set(blur);
    this.background.set(background);
    this.open.set(true);
  }
}
