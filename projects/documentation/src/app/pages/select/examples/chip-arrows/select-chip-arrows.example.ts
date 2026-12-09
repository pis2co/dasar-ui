import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DasarSelectComponent, DasarSelectOption } from 'dasar-ui';

@Component({
  selector: 'app-select-chip-arrows-example',
  standalone: true,
  imports: [DasarSelectComponent, FormsModule],
  templateUrl: './select-chip-arrows.example.html',
})
export class SelectChipArrowsExample {
  options: DasarSelectOption[] = [
    { label: 'Frontend', value: 'frontend' },
    { label: 'Backend', value: 'backend' },
    { label: 'Design', value: 'design' },
    { label: 'Product', value: 'product' },
    { label: 'Security', value: 'security' },
    { label: 'Analytics', value: 'analytics' },
  ];

  selected = ['frontend', 'backend', 'design', 'product', 'security'];
}
