import { Component } from '@angular/core';
import { DasarPlaceholderComponent } from 'dasar-ui';

@Component({
  templateUrl: './placeholder-error.example.html',
  selector: 'app-placeholder-error-example',
  imports: [DasarPlaceholderComponent],
  standalone: true,
})
export class PlaceholderErrorExample {
  protected status = '';

  protected retry(): void {
    this.status = 'Retry requested';
  }
}
