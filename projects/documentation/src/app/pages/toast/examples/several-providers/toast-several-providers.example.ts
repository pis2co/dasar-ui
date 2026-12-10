import { Component, Input, inject } from '@angular/core';
import { DasarButtonComponent, DasarToastComponent, DasarToastService } from 'dasar-ui';

@Component({
  selector: 'app-toast-scope-content',
  standalone: true,
  imports: [DasarButtonComponent],
  template: `<dasar-button (click)="notify()">Notify {{ area }}</dasar-button>`,
})
export class ToastScopeContent {
  @Input() area = '';
  private toast = inject(DasarToastService);

  protected notify(): void {
    this.toast.create({ label: `${this.area} notification`, closeable: true });
  }
}

@Component({
  selector: 'app-toast-several-providers-example',
  standalone: true,
  imports: [DasarToastComponent, ToastScopeContent],
  templateUrl: './toast-several-providers.example.html',
})
export class ToastSeveralProvidersExample {}
