import { DasarChipComponent } from 'dasar-ui';
import { Component } from '@angular/core';

@Component({
  templateUrl: './chip-slots.example.html',
  selector: 'app-chip-slots-example',
  imports: [DasarChipComponent],
  standalone: true,
})
export class ChipSlotsExample {
  removed() {
    console.log('Chip removed');
  }
}
