import { Component, signal } from '@angular/core';
import { DasarModalComponent, DasarButtonComponent, DasarModalRadius } from 'dasar-ui';

@Component({
  templateUrl: './modal-radius-spacing.example.html',
  selector: 'app-modal-radius-spacing-example',
  imports: [DasarModalComponent, DasarButtonComponent],
  standalone: true,
})
export class ModalRadiusSpacingExample {
  protected radius = signal<DasarModalRadius>('lg');
  protected spacing = signal<'relaxed' | 'compact'>('relaxed');

  protected radii: DasarModalRadius[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'full'];
  protected spacings: Array<'relaxed' | 'compact'> = ['relaxed', 'compact'];

  setRadius(radius: DasarModalRadius) {
    this.radius.set(radius);
  }

  setSpacing(spacing: 'relaxed' | 'compact') {
    this.spacing.set(spacing);
  }
}
