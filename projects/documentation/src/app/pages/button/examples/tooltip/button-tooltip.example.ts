import { Component } from '@angular/core';
import { DasarButtonComponent, DasarIconComponent } from 'dasar-ui';

@Component({
  templateUrl: './button-tooltip.example.html',
  selector: 'app-button-tooltip-example',
  imports: [DasarButtonComponent, DasarIconComponent],
  standalone: true,
})
export class ButtonTooltipExample {}
