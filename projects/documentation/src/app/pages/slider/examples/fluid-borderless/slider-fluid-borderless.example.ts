import { Component, signal } from '@angular/core';
import { DasarSliderComponent } from 'dasar-ui';

@Component({
  templateUrl: './slider-fluid-borderless.example.html',
  selector: 'app-slider-fluid-borderless-example',
  imports: [DasarSliderComponent],
  standalone: true,
})
export class SliderFluidBorderlessExample {
  protected value = signal(50);
}
