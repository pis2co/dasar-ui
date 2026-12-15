import { Component } from '@angular/core';
import { DasarAlertComponent, DasarThemeProviderComponent } from 'dasar-ui';

@Component({
  templateUrl: './theme-provider-nested.example.html',
  selector: 'app-theme-provider-nested-example',
  imports: [DasarAlertComponent, DasarThemeProviderComponent],
  standalone: true,
})
export class ThemeProviderNestedExample {}
