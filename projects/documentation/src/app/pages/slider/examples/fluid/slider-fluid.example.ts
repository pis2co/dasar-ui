import { Component, signal } from '@angular/core';
import { DasarSliderComponent } from 'dasar-ui';

@Component({
  templateUrl: './slider-fluid.example.html',
  selector: 'app-slider-fluid-example',
  imports: [DasarSliderComponent],
  standalone: true,
})
export class SliderFluidExample {
  protected value = signal(50);
}
