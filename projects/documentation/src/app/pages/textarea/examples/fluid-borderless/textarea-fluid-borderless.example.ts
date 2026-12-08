import { Component, signal } from '@angular/core';
import { DasarTextareaComponent } from 'dasar-ui';

@Component({
  templateUrl: './textarea-fluid-borderless.example.html',
  selector: 'app-textarea-fluid-borderless-example',
  imports: [DasarTextareaComponent],
  standalone: true,
})
export class TextareaFluidBorderlessExample {
  protected value = signal('Notes for the next meeting');
}
