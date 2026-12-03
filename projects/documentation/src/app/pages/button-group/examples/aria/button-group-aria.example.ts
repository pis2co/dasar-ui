import { Component } from '@angular/core';
import { DasarButtonComponent, DasarButtonGroupComponent, DasarIconComponent } from 'dasar-ui';

@Component({
  templateUrl: './button-group-aria.example.html',
  selector: 'app-button-group-aria-example',
  imports: [DasarButtonGroupComponent, DasarButtonComponent, DasarIconComponent],
  standalone: true,
})
export class ButtonGroupAriaExample {}
