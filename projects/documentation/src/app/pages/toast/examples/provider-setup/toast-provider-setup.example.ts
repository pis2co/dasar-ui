import { Component, inject } from '@angular/core';
import { DasarButtonComponent, DasarToastComponent, DasarToastService } from 'dasar-ui';

@Component({
  selector: 'app-toast-setup-content',
  standalone: true,
  imports: [DasarButtonComponent],
  template: `<dasar-button (click)="save()">Save</dasar-button>`,
})
export class ToastSetupContent {
  private toast = inject(DasarToastService);

  protected save(): void {
    const ref = this.toast.create({ label: 'Saved', variant: 'success', closeable: true });
    // Keep ref.id to update or destroy this toast later
  }
}

@Component({
  selector: 'app-toast-provider-setup-example',
  standalone: true,
  imports: [DasarToastComponent, ToastSetupContent],
  templateUrl: './toast-provider-setup.example.html',
})
export class ToastProviderSetupExample {}
