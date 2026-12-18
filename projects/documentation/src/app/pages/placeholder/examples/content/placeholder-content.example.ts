import { Component } from '@angular/core';
import { DasarPlaceholderComponent, DasarButtonComponent } from 'dasar-ui';

@Component({
  templateUrl: './placeholder-content.example.html',
  selector: 'app-placeholder-content-example',
  imports: [DasarPlaceholderComponent, DasarButtonComponent],
  standalone: true,
})
export class PlaceholderContentExample {
  protected status = '';
}
