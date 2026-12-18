import { Component } from '@angular/core';
import { DasarButtonComponent, DasarThemeProviderComponent, DasarTooltip } from 'dasar-ui';

@Component({
  templateUrl: './tooltip-appearance.example.html',
  styleUrls: ['./tooltip-appearance.example.scss'],
  selector: 'app-tooltip-appearance-example',
  imports: [DasarButtonComponent, DasarThemeProviderComponent, DasarTooltip],
  standalone: true,
})
export class TooltipAppearanceExample {}
