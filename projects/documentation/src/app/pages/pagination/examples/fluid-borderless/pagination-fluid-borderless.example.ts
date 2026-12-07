import { Component, signal } from '@angular/core';
import { DasarPaginationComponent } from 'dasar-ui';

@Component({
  templateUrl: './pagination-fluid-borderless.example.html',
  selector: 'app-pagination-fluid-borderless-example',
  imports: [DasarPaginationComponent],
  standalone: true,
})
export class PaginationFluidBorderlessExample {
  protected page = signal(2);
}
