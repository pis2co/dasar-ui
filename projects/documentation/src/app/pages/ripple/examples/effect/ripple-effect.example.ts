import { Component } from '@angular/core';
import { DasarRippleDirective } from 'dasar-ui';

@Component({
  templateUrl: './ripple-effect.example.html',
  selector: 'app-ripple-effect-example',
  imports: [DasarRippleDirective],
  standalone: true,
})
export class RippleEffectExample {}
