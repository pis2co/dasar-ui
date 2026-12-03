import { Component } from '@angular/core';
import { DasarBreakpointComponent, DasarButtonComponent } from 'dasar-ui';

@Component({
  templateUrl: './breakpoint-show-at.example.html',
  selector: 'app-breakpoint-show-at-example',
  imports: [DasarButtonComponent, DasarBreakpointComponent],
  standalone: true,
})
export class BreakpointShowAtExample {}
