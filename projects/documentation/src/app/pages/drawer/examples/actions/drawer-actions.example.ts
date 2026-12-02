import { Component, signal } from '@angular/core';
import {
  DasarButtonComponent,
  DasarChipComponent,
  DasarDrawerActionAlign,
  DasarDrawerComponent,
} from 'dasar-ui';

@Component({
  templateUrl: './drawer-actions.example.html',
  selector: 'app-drawer-actions-example',
  imports: [DasarDrawerComponent, DasarButtonComponent, DasarChipComponent],
  standalone: true,
})
export class DrawerActionsExample {
  protected readonly alignments: DasarDrawerActionAlign[] = ['start', 'center', 'end', 'between'];
  protected readonly selected = signal<DasarDrawerActionAlign>('end');
  protected readonly open = signal(false);

  protected openWith(align: DasarDrawerActionAlign): void {
    this.selected.set(align);
    this.open.set(true);
  }
}
