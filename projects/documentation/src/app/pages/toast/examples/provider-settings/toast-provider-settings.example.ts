import { Component, inject } from '@angular/core';
import { DasarButtonComponent, DasarToastComponent, DasarToastService } from 'dasar-ui';

@Component({
  selector: 'app-toast-settings-content',
  standalone: true,
  imports: [DasarButtonComponent],
  template: `<dasar-button (click)="enqueue()">Create 4 toasts with max 2</dasar-button>`,
})
export class ToastSettingsContent {
  private toast = inject(DasarToastService);

  protected enqueue(): void {
    for (let index = 1; index <= 4; index++) {
      this.toast.create({
        label: `Message ${index}`,
        caption: index > 2 ? 'Waiting for a free slot' : 'In the visible stack',
        duration: 3000,
        closeable: true,
        aliveOnHover: true,
      });
    }
  }
}

@Component({
  selector: 'app-toast-provider-settings-example',
  standalone: true,
  imports: [DasarToastComponent, ToastSettingsContent],
  templateUrl: './toast-provider-settings.example.html',
})
export class ToastProviderSettingsExample {}
