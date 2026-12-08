import { Component, signal } from '@angular/core';
import { DasarTextareaComponent } from 'dasar-ui';

@Component({
  templateUrl: './textarea-fluid.example.html',
  selector: 'app-textarea-fluid-example',
  imports: [DasarTextareaComponent],
  standalone: true,
})
export class TextareaFluidExample {
  protected value = signal('Notes for the next meeting');
}
