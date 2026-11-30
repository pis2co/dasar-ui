import { Component, signal } from '@angular/core';
import {
  DasarButtonComponent,
  DasarCardComponent,
  DasarChipComponent,
  DasarIconComponent,
} from 'dasar-ui';

@Component({
  templateUrl: './card-closable.example.html',
  selector: 'app-card-closable-example',
  imports: [DasarCardComponent, DasarButtonComponent, DasarChipComponent, DasarIconComponent],
  standalone: true,
})
export class CardClosableExample {
  private readonly hidden = signal<ReadonlySet<string>>(new Set());

  protected isHidden(key: string) {
    return this.hidden().has(key);
  }

  protected hide(key: string) {
    this.hidden.update((keys) => new Set(keys).add(key));
    setTimeout(() => {
      this.hidden.update((keys) => new Set([...keys].filter((k) => k !== key)));
    }, 2000);
  }
}
