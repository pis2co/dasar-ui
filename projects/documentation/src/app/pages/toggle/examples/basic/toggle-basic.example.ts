import { Component } from '@angular/core';
import { DasarToggleComponent } from 'dasar-ui';

@Component({
  templateUrl: './toggle-basic.example.html',
  selector: 'app-toggle-basic-example',
  imports: [DasarToggleComponent],
  standalone: true,
})
export class ToggleBasicExample {
  protected isSelected = false;
}
