import { afterNextRender, Component, Injectable, inject } from '@angular/core';
import { DasarToastComponent, DasarToastService } from 'dasar-ui';

@Injectable()
export class LoadNoticeService {
  private toast = inject(DasarToastService);

  async load(): Promise<void> {
    // Stand in for an asynchronous request
    await Promise.resolve();
    this.toast.create({ label: 'Data loaded', variant: 'success', closeable: true });
  }
}

@Component({
  selector: 'app-toast-loaded-content',
  standalone: true,
  providers: [LoadNoticeService],
  template: `<p style="margin: 0">This component loads data and notifies through a scoped service.</p>`,
})
export class ToastLoadedContent {
  private notices = inject(LoadNoticeService);

  constructor() {
    // Runs in the browser after rendering, with no toast trigger button
    afterNextRender(() => { void this.notices.load(); });
  }
}

@Component({
  selector: 'app-toast-service-notification-example',
  standalone: true,
  imports: [DasarToastComponent, ToastLoadedContent],
  templateUrl: './toast-service-notification.example.html',
})
export class ToastServiceNotificationExample {}
