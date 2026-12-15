import { Component } from '@angular/core';
import { DasarAlertComponent, DasarThemeProviderComponent } from 'dasar-ui';

@Component({
  templateUrl: './theme-provider-mode.example.html',
  selector: 'app-theme-provider-mode-example',
  imports: [DasarAlertComponent, DasarThemeProviderComponent],
  standalone: true,
})
export class ThemeProviderModeExample {}
