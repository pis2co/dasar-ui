import { Component, Input, inject } from '@angular/core';
import {
  DasarButtonComponent,
  DasarThemeProviderComponent,
  DasarToastComponent,
  DasarToastService,
} from 'dasar-ui';

@Component({
  selector: 'app-toast-appearance-fire',
  standalone: true,
  imports: [DasarButtonComponent],
  template: `<dasar-button (click)="show()">{{ appearance }} toast</dasar-button>`,
})
export class ToastAppearanceFire {
  @Input() appearance: 'solid' | 'elevated' = 'solid';
  private toast = inject(DasarToastService);

  protected show(): void {
    this.toast.create({
      label: `${this.appearance} toast`,
      caption: 'Appearance comes from the surrounding theme configuration.',
      closeable: true,
    });
  }
}

@Component({
  templateUrl: './toast-appearance.example.html',
  selector: 'app-toast-appearance-example',
  imports: [DasarThemeProviderComponent, DasarToastComponent, ToastAppearanceFire],
  standalone: true,
})
export class ToastAppearanceExample {
  protected readonly appearances = ['solid', 'elevated'] as const;
}
